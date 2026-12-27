"use strict";
const enc=new TextEncoder(), dec=new TextDecoder();
const STORE="wichtelagentur2027.vault.v1";
const iterations=600000;
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=b=>{const bytes=new Uint8Array(b);let raw="";for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(raw).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")};
const unb64=s=>{if(typeof s!=="string"||!/^[A-Za-z0-9_-]+$/.test(s)||s.length>2000000)throw Error("Ungültiges Datenformat.");return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0))};
const cryptoOK=()=>Boolean(window.isSecureContext&&crypto.subtle);
const available=()=>{try{return localStorage.getItem(STORE)}catch{return null}};
const derive=async(password,salt)=>crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations,hash:"SHA-256"},await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
async function encrypt(key,value){const iv=random(12);const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(value)));return {iv:b64(iv),data:b64(data)}}
async function decrypt(key,packet){return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(packet.iv)},key,unb64(packet.data))))}
function validatePacket(p){if(p?.schema!==1||p.kdf!=="PBKDF2-SHA256"||p.iterations!==iterations||unb64(p.salt).length!==16||unb64(p.iv).length!==12||typeof p.data!=="string")throw Error("Keine gültige Wichtelagentur-Sicherung.");return p}
function randomIndex(max){const buffer=new Uint32Array(1), limit=Math.floor(4294967296/max)*max;do{crypto.getRandomValues(buffer)}while(buffer[0]>=limit);return buffer[0]%max}
const first=["Gold","Silber","Mond","Stern","Winter","Frost","Tannen","Zimt","Honig","Kakao","Wolken","Nebel","Kerzen","Kiesel","Schnee","Glitzer","Eis","Sonnen","Wald","Kristall","Polar","Nord","Mistel","Lebkuchen","Pfeffer","Samt"];
const last=["funke","zapfen","stern","flocke","wichtel","glöckchen","pfote","schimmer","kiesel","traum","mond","feder","blüte","licht","hauch","zauber","kristall","bote","tropfen","gold"];
function makeAlias(used){for(let i=0;i<2000;i++){const name="Wichtel "+first[randomIndex(first.length)]+last[randomIndex(last.length)];if(!used.has(name.toLocaleLowerCase("de")))return name}let n=1;while(used.has(("Wichtel Nordstern "+n).toLowerCase()))n++;return "Wichtel Nordstern "+n}
const uid=()=>b64(random(12));
const secret=()=>b64(random(32));
const importRaw=raw=>crypto.subtle.importKey("raw",unb64(raw),{name:"AES-GCM"},false,["encrypt","decrypt"]);
async function makeToken(value){const raw=secret(),key=await importRaw(raw),p=await encrypt(key,value);return [raw,p.iv,p.data].join(".")}
async function readToken(token){if(typeof token!=="string"||token.length>6000)throw Error("Ungültiger Brief.");const [raw,iv,data,...rest]=token.split(".");if(rest.length||unb64(raw).length!==32||unb64(iv).length!==12)throw Error("Ungültiger Brief.");return decrypt(await importRaw(raw),{iv,data})}
const DEFAULT_HOME=Object.freeze({title:"Die geheime Wichtelagentur",intro:"Willkommen im Hauptquartier! Hier beginnt euer gemeinsames Wichteljahr 2027. Neue Geschichten, geheime Aufträge und kleine Überraschungen warten auf euch.",note:""});
function publicHome(h){return {title:typeof h?.title==="string"&&h.title.trim()?h.title.slice(0,100):DEFAULT_HOME.title,intro:typeof h?.intro==="string"&&h.intro.trim()?h.intro.slice(0,800):DEFAULT_HOME.intro,note:typeof h?.note==="string"?h.note.slice(0,1500):""}}
function normalizeVault(v){
 if(v?.schema!==1||!Array.isArray(v.members)||!v.members.every(m=>typeof m.id==="string"&&typeof m.name==="string"&&typeof m.alias==="string"&&typeof m.token==="string"))throw Error("Ungültige Sicherung.");
 const families=v.families??[],chapters=v.chapters??[],draw=v.draw??null;
 if(!Array.isArray(families)||!families.every(f=>typeof f.id==="string"&&typeof f.label==="string"&&typeof f.caseName==="string"&&typeof f.key==="string"&&unb64(f.key).length===32))throw Error("Ungültige Familienliste.");
 if(!Array.isArray(chapters)||!chapters.every(c=>typeof c.id==="string"&&typeof c.title==="string"&&Array.isArray(c.targets)&&typeof c.body==="string"&&typeof c.date==="string"))throw Error("Ungültige Geschichten.");
 return {...v,schema:1,members:v.members.map(m=>({...m,family:m.family??""})),retired:v.retired??[],families,chapters,draw,finalNote:v.finalNote??"",planImported:v.planImported??false,home:publicHome(v.home)};
}
function drawPairs(members){
 if(members.length<2)throw Error("Mindestens zwei Teilnehmer sind nötig.");
 const ids=members.map(m=>m.id);if(new Set(ids).size!==ids.length)throw Error("Teilnehmer-IDs nicht eindeutig.");
 // Uniformly shuffle and reject fixed points.
 for(let attempt=0;attempt<10000;attempt++){const shuffled=[...ids];for(let i=shuffled.length-1;i>0;i--){const j=randomIndex(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
 if(shuffled.every((id,i)=>id!==ids[i]))return Object.fromEntries(ids.map((id,i)=>[id,shuffled[i]]))}
 throw Error("Auslosung fehlgeschlagen. Bitte erneut versuchen.");
}
const released=(c,date)=>c.status==="ready"&&c.date<=date;
function visibleChapter(c){return {id:c.id,date:c.date,title:c.title,sender:c.sender,body:c.body,clue:c.clue??"",answer:c.answer??""}}
async function makePublication(v,date){
 const active=v.chapters.filter(c=>released(c,date));
 const out={version:1,home:publicHome(v.home),public:active.filter(c=>c.targets.includes("public")).map(visibleChapter),families:{}};
 for(const f of v.families){const stories=active.filter(c=>c.targets.includes(f.id)).map(visibleChapter);
 out.families[f.id]=await encrypt(await importRaw(f.key),{v:1,id:f.id,caseName:f.caseName,chapters:stories});
 }
 return out;
}
async function openFamily(publication,token){
 const [id,key,...rest]=token.split(".");if(rest.length||unb64(id).length!==12||unb64(key).length!==32)throw Error("Ungültiger Familienausweis.");
 const packet=publication.families?.[id];if(!packet)throw Error("Diese Fallakte wurde noch nicht veröffentlicht. Bitte später erneut versuchen.");
 const data=await decrypt(await importRaw(key),packet);
 if(data.v!==1||data.id!==id||typeof data.caseName!=="string"||!Array.isArray(data.chapters))throw Error("Ungültige Fallakte.");return data;
}
