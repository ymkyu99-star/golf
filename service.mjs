import { initial } from './seed.mjs';
export const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export function validate(data){
 if(!data||!Array.isArray(data.members)||data.members.length>10||!Array.isArray(data.rounds)||data.rounds.length>1000)throw Error('멤버는 최대 10명, 경기는 최대 1,000회까지 등록할 수 있습니다.');
 const ids=new Set(),names=new Set(),rids=new Set(),nums=new Set();
 for(const m of data.members){if(typeof m.id!=='string'||!m.id||m.id.length>80||typeof m.name!=='string'||!m.name.trim()||m.name.length>30||ids.has(m.id)||names.has(m.name.trim()))throw Error('멤버 이름과 ID를 확인해주세요. 같은 이름은 중복 등록할 수 없습니다.');ids.add(m.id);names.add(m.name.trim());m.name=m.name.trim();}
 for(const r of data.rounds){if(typeof r.id!=='string'||!r.id||r.id.length>80||rids.has(r.id)||!Number.isInteger(r.number)||r.number<1||r.number>10000||nums.has(r.number)||typeof r.date!=='string'||(r.date&&!/^\d{4}-\d{2}-\d{2}$/.test(r.date))||typeof r.course!=='string'||r.course.length>80||!r.scores||typeof r.scores!=='object'||Array.isArray(r.scores))throw Error('경기 번호, 날짜, 코스 정보를 확인해주세요.');rids.add(r.id);nums.add(r.number);
 for(const [id,s] of Object.entries(r.scores)){if(!ids.has(id)||(s!==null&&(!Number.isInteger(s)||s<18||s>300)))throw Error('점수는 18~300 사이의 정수로 입력해주세요. 불참은 빈칸으로 남겨주세요.');}}
 return data;
}
export function permissions(request,env={}){
 const userId=request.headers.get('oai-authenticated-user-id');
 const email=request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
 const admins=String(env.GOLF_ADMIN_EMAILS||'').split(',').map(v=>v.trim().toLowerCase()).filter(Boolean);
 return {signedIn:!!(userId&&email),canEdit:!!(userId&&email&&admins.includes(email))};
}
export async function api(request,db,env={}){
 const access=permissions(request,env);
 if(request.method==='GET'){
  const row=await db.prepare('SELECT data, revision FROM club_state WHERE id = 1').first();
  return json({... (row?{data:JSON.parse(row.data),revision:row.revision}:{data:initial,revision:0}),access});
 }
 if(request.method!=='PUT')return json({error:'지원하지 않는 요청입니다.'},405);
 if(!access.canEdit)return json({error:access.signedIn?'조회 전용 계정입니다. 김성수·유명규 관리자 계정만 기록을 변경할 수 있습니다.':'관리자 계정으로 로그인해야 기록을 변경할 수 있습니다.'},403);
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'허용되지 않은 요청입니다.'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON 요청이 필요합니다.'},415);
 const raw=await request.text();if(raw.length>500000)return json({error:'입력 데이터가 너무 큽니다.'},413);
 let payload;try{payload=JSON.parse(raw);validate(payload.data);if(!Number.isInteger(payload.revision)||payload.revision<0)throw Error('저장 버전을 확인해주세요.');}catch(e){return json({error:e.message||'입력 내용을 확인해주세요.'},400);}
 const value=JSON.stringify(payload.data),rev=payload.revision;
 const stmt=rev===0?db.prepare('INSERT OR IGNORE INTO club_state (id,data,revision) VALUES (1,?,1)').bind(value):db.prepare('UPDATE club_state SET data = ?, revision = revision + 1 WHERE id = 1 AND revision = ?').bind(value,rev);
 const result=await stmt.run();if(result.meta.changes!==1)return json({error:'다른 사람이 먼저 저장했습니다. 입력한 내용은 화면에 남아 있습니다. 새로고침 후 최신 기록에 다시 입력해주세요.'},409);
 return json({revision:rev+1});
}
