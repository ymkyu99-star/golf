import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
const html=readFileSync('club.html','utf8');
const seed=readFileSync('seed.mjs','utf8').replace('export const initial','const initial');
const service=readFileSync('service.mjs','utf8').replace("import { initial } from './seed.mjs';",'').replaceAll('export ','');
mkdirSync('dist/server',{recursive:true});
mkdirSync('dist/.openai',{recursive:true});
writeFileSync('dist/server/index.js',`${seed}\n${service}\nconst html=${JSON.stringify(html)};\nexport default {async fetch(request,env){try{const path=new URL(request.url).pathname;if(path==='/api/club')return await api(request,env.DB,env);if(path!=='/')return new Response('Not found',{status:404});return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}});}catch(e){console.error(e);return json({error:'기록을 불러오거나 저장하지 못했습니다. 잠시 후 다시 시도해주세요.'},500);}}};`);
writeFileSync('dist/.openai/hosting.json',readFileSync('.openai/hosting.json'));
console.log('Built dependency-free Worker with shared D1 storage.');
