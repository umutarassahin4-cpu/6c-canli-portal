import crypto from "node:crypto";

export const STUDENTS = [
  [12,"SAİD EMİR CİĞERCİ"],[14,"ALİCAN TELİMEN"],[29,"AYŞE MİNA GÖK"],[69,"HİLAL ECE SALK"],[90,"ALMİLA ÜNSAL"],[98,"ALİSA YAVUZALP"],[120,"ADEN DEFNE ORAK"],[139,"JİNEPS KAHREMAN"],[147,"BUSE ÖZTÜRK"],[167,"GÜNEŞ COŞKUN"],[180,"UMUT ARAS ŞAHİN"],[199,"MERVE GÜLEN"],[239,"ŞEVVAL ÇAKIR"],[249,"ENES ALPAS"],[251,"MÜMİNE SARE SÖZEN"],[301,"BAYRAM YAĞIZ KARADAŞ"],[326,"MİRAÇ EGE YILDIRIM"],[329,"GÖKÇE DENİZ ÖZTÜRK"],[347,"MUHAMMED VEYSEL YILDIRIM"],[360,"KADİR EFE ÇALIŞKAN"],[373,"ALİ KARAKAYA"],[417,"GÖKTURK ÇUBUKÇU"],[418,"GÜLSÜM BEREN AKBULUT"],[424,"HÜSEYİN ÜRKER ŞAHİN"],[446,"MİRAY DALGIN"],[465,"ÖMER YİĞİT ERMİN"],[471,"MUHAMMED HAKTAN ÖZALP"],[513,"YUSUF ÇETİN"],[535,"EREN BORAN"],[638,"DERİN YURTLAK"],[674,"YAĞMUR ALKAN"],[730,"DENİZ TOPÇU"]
];

export function defaultState() {
  return {
    students: STUDENTS.map(([number,name]) => ({number,name,score:0})),
    lessons: ["Matematik","Fen Bilimleri","Türkçe","İngilizce","Sosyal Bilgiler","Seçmeli Yabancı Dil","Bilişim Teknolojileri","Din Kültürü","Resim","Müzik","Beden Eğitimi","Teknoloji ve Tasarım"],
    history: [], materials: []
  };
}
function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Veritabanı ayarı eksik. Vercel ortam değişkenlerini kontrol edin.");
  return {url:url.replace(/\/$/,""),token};
}
export async function redis(command) {
  const {url,token}=redisConfig();
  const response=await fetch(url,{method:"POST",headers:{"Authorization":`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(command)});
  if(!response.ok) throw new Error("Veritabanına bağlanılamadı.");
  const result=await response.json();
  if(result.error) throw new Error("Veritabanı işlemi başarısız.");
  return result.result;
}
export async function readState() {
  const raw=await redis(["GET","6c:portal:state"]);
  if(!raw) { const initial=defaultState(); await saveState(initial); return initial; }
  return typeof raw==="string" ? JSON.parse(raw) : raw;
}
export async function saveState(state) { await redis(["SET","6c:portal:state",JSON.stringify(state)]); }
function secret(){const s=process.env.SESSION_SECRET;if(!s||s.length<32)throw new Error("SESSION_SECRET en az 32 karakter olmalı.");return s;}
export function makeToken(payload) {
  const body=Buffer.from(JSON.stringify({...payload,exp:Date.now()+1000*60*60*12})).toString("base64url");
  const sig=crypto.createHmac("sha256",secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function verifyToken(token) {
  try {
    const [body,sig]=String(token||"").split(".");
    const expected=crypto.createHmac("sha256",secret()).update(body).digest();
    const actual=Buffer.from(sig,"base64url");
    if(actual.length!==expected.length||!crypto.timingSafeEqual(actual,expected))return null;
    const data=JSON.parse(Buffer.from(body,"base64url").toString());
    if(data.exp<Date.now())return null;
    return data;
  } catch { return null; }
}
export function auth(req) {
  const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
  return verifyToken(token);
}
export function isAdmin(user){return user&&(user.role==="manager"||user.role==="teacher");}
export function sendError(res,status,message){return res.status(status).json({error:message});}
