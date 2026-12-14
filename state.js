import {auth,isAdmin,readState,saveState,sendError} from "./helpers.js";
export default async function handler(req,res){
  const user=auth(req);
  if(!user)return sendError(res,401,"Oturum süresi doldu. Yeniden giriş yap.");
  try{
    if(req.method==="GET"){
      const state=await readState();
      if(user.role==="student"){
        const own=state.students.find(s=>s.number===user.studentNumber);
        if(!own)return sendError(res,404,"Öğrenci bulunamadı.");
        return res.status(200).json({student:own,lessons:state.lessons,materials:state.materials.filter(m=>m.visible!==false),history:state.history.filter(h=>h.student===own.number).slice(0,50)});
      }
      return res.status(200).json(state);
    }
    if(req.method!=="POST")return sendError(res,405,"Yalnızca GET ve POST desteklenir.");
    if(!isAdmin(user))return sendError(res,403,"Bu işlem için yönetici girişi gerekli.");
    const {action,data={}}=req.body||{};
    const state=await readState();
    const student=n=>state.students.find(s=>s.number===Number(n));
    const record=(s,delta,lesson,label,type="point")=>{
      s.score+=delta;
      state.history.unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2),date:new Date().toISOString(),student:s.number,studentName:s.name,lesson:String(lesson||"Genel / Tüm Dersler"),action:String(label),delta,type});
    };
    switch(action){
      case "point":{
        const s=student(data.studentNumber);const delta=Number(data.delta);
        if(!s||!Number.isInteger(delta)||Math.abs(delta)>10)return sendError(res,400,"Geçersiz puan işlemi.");
        record(s,delta,data.lesson,data.label||(delta>0?"Artı puan":"Eksi puan"));break;
      }
      case "control":{
        const s=student(data.studentNumber);const delta=Number(data.delta);
        if(!s||!Number.isInteger(delta)||Math.abs(delta)>3||!data.label)return sendError(res,400,"Geçersiz kontrol.");
        record(s,delta,data.lesson,data.label,"control");break;
      }
      case "addLesson":{
        if(user.role!=="teacher")return sendError(res,403,"Yeni ders eklemek öğretmene özeldir.");
        const name=String(data.name||"").trim();
        if(!name||name.length>70||state.lessons.includes(name))return sendError(res,400,"Ders adı geçersiz veya zaten var.");
        state.lessons.push(name);break;
      }
      case "addMaterial":{
        if(user.role!=="teacher")return sendError(res,403,"Materyal eklemek öğretmene özeldir.");
        const title=String(data.title||"").trim(),lesson=String(data.lesson||"");
        if(!title||!state.lessons.includes(lesson))return sendError(res,400,"Materyal bilgileri geçersiz.");
        let url=String(data.url||"").trim();if(url&&!/^https?:\/\//i.test(url))return sendError(res,400,"Bağlantı http veya https olmalı.");
        state.materials.unshift({id:Date.now(),title,lesson,url,desc:String(data.desc||"").slice(0,300)});break;
      }
      case "deleteMaterial":{
        if(user.role!=="teacher")return sendError(res,403,"Bu işlem öğretmene özeldir.");
        state.materials=state.materials.filter(m=>String(m.id)!==String(data.id));break;
      }
      case "deleteRecord":{
        if(user.role!=="teacher")return sendError(res,403,"Kayıt silmek öğretmene özeldir.");
        const h=state.history.find(x=>String(x.id)===String(data.id));
        if(h){const s=student(h.student);if(s)s.score-=h.delta;state.history=state.history.filter(x=>String(x.id)!==String(data.id));}break;
      }
      case "resetPoints":{
        if(user.role!=="teacher")return sendError(res,403,"Puan sıfırlamak öğretmene özeldir.");
        state.students.forEach(s=>s.score=0);break;
      }
      case "clearHistory":{
        if(user.role!=="teacher")return sendError(res,403,"Kayıt silmek öğretmene özeldir.");
        state.history=[];break;
      }
      case "restore":{
        if(user.role!=="teacher")return sendError(res,403,"Yedek geri yüklemek öğretmene özeldir.");
        const d=data.state;
        if(!d||!Array.isArray(d.students)||!Array.isArray(d.lessons)||!Array.isArray(d.history)||!Array.isArray(d.materials))return sendError(res,400,"Yedek dosyası geçersiz.");
        await saveState(d);return res.status(200).json({ok:true});
      }
      default:return sendError(res,400,"Bilinmeyen işlem.");
    }
    await saveState(state);
    return res.status(200).json({ok:true});
  }catch(e){return sendError(res,500,e.message||"Sunucu hatası.");}
}
