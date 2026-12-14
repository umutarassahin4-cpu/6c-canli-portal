import {makeToken,STUDENTS,sendError} from "./helpers.js";
export default async function handler(req,res){
  if(req.method!=="POST")return sendError(res,405,"Yalnızca POST desteklenir.");
  try{
    const {mode,identity,password}=req.body||{};
    if(mode==="student"){
      const q=String(identity||"").trim().toLocaleLowerCase("tr");
      const student=STUDENTS.find(([n,name])=>String(n)===q||name.toLocaleLowerCase("tr")===q);
      if(!student)return sendError(res,401,"Öğrenci bulunamadı. Numara veya tam adını kontrol et.");
      return res.status(200).json({token:makeToken({role:"student",studentNumber:student[0]}),role:"student",studentNumber:student[0]});
    }
    let role=null;
    if(password && password===process.env.MANAGER_PASSWORD)role="manager";
    if(password && password===process.env.TEACHER_PASSWORD)role="teacher";
    if(!role)return sendError(res,401,"Yönetim şifresi hatalı.");
    return res.status(200).json({token:makeToken({role}),role});
  }catch(e){return sendError(res,500,e.message||"Giriş sırasında hata oluştu.");}
}
