'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const directive={project:'D-Mobile',priority:'all-hands',ownerExempt:true,phases:['network software','tower engineering'],shifts:['day','night'],quality:'Test and independently verify; correct failures and review repeated failures for replacement',dispatchStatus:'not connected',workersVerified:0};
function handler(req,res){
res.setHeader('X-Content-Type-Options','nosniff');
res.setHeader('Cache-Control','no-store');
const url=new URL(req.url,'http://localhost');
function json(code,data){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
if(req.method!=='GET')return json(405,{error:'Method not allowed'});
if(url.pathname==='/health')return json(200,{server:'running',workforce:'unverified',network:'not provisioned'});
if(url.pathname==='/api/d-mobile/status'){
const token=process.env.COMMAND_TOKEN;
if(!token)return json(503,{error:'Command authentication not configured'});
const a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+token);
if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return json(401,{error:'Unauthorized'});
return json(200,directive);}
if(url.pathname==='/') {res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>Central Command</title><style>body{font:18px system-ui;background:#101827;color:white;padding:24px}h1{color:#75aaff}a{color:#ff7788}</style><h1>SUPERGodMegaBossD</h1><h2>D-Mobile</h2><p>Server online. Workforce and physical network not verified.</p><a href="/health">Health status</a>');}
const files={'/usa/':'index.html','/usa/index.html':'index.html','/usa/states.js':'states.js','/usa/states.json':'states.json'};
if(Object.hasOwn(files,url.pathname)){const file=files[url.pathname];const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};return fs.readFile(path.join(__dirname,'usa',file),(err,data)=>{if(err)return json(404,{error:'Not found'});res.writeHead(200,{'Content-Type':types[path.extname(file)]});res.end(data);});}
return json(404,{error:'Not found'});
}
if(require.main===module)http.createServer(handler).listen(Number(process.env.PORT||3000),'0.0.0.0');
module.exports={handler,directive};
