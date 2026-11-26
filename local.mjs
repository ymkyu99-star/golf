import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {api} from './service.mjs';
mkdirSync('.local',{recursive:true});
const sql=new DatabaseSync('.local/golf.sqlite');sql.exec('CREATE TABLE IF NOT EXISTS club_state (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL, revision INTEGER NOT NULL)');
function prepare(query){let args=[];return {bind(...a){args=a;return this},async first(){return sql.prepare(query).get(...args)},async run(){const r=sql.prepare(query).run(...args);return {meta:{changes:r.changes}}}}}
createServer(async(req,res)=>{try{let chunks=[];for await(const c of req)chunks.push(c);const url='http://127.0.0.1:4173'+req.url;const request=new Request(url,{method:req.method,headers:req.headers,...(req.method!=='GET'&&req.method!=='HEAD'?{body:Buffer.concat(chunks)}:{})});const r=req.url==='/api/club'?await api(request,{prepare}):req.url==='/'?new Response(readFileSync('club.html'),{headers:{'Content-Type':'text/html; charset=utf-8'}}):new Response('Not found',{status:404});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}catch(e){console.error(e);res.writeHead(500);res.end('Server error')}}).listen(4173,'127.0.0.1',()=>console.log('Golf preview http://127.0.0.1:4173'));
