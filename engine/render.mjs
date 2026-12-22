import {createServer} from 'vite';import {chromium} from 'playwright-core';import fs from 'fs';import {spawn} from 'child_process';
const [mode,...a]=process.argv.slice(2);
const srv=await createServer({server:{port:+(process.env.PORT||5199)}});await srv.listen();
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});const p=await b.newPage();
p.on('console',m=>{if(!/vite/.test(m.text()))console.log(m.text().slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.message));
let sink;await p.exposeFunction('__frame',d=>new Promise(r=>{sink.write(Buffer.from(d,'base64'),()=>r())}));
await p.goto(`http://localhost:${srv.config.server.port}/render.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
if(mode==='still'){fs.mkdirSync('stills',{recursive:true});for(const t of a)fs.writeFileSync(`stills/${(+t).toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(await p.evaluate(t=>window.still(t),+t),'base64'));}
else{const [s,e,out]=a;const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','17','-preset','veryfast',out+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});sink=ff.stdin;
 await p.evaluate(([s,e])=>window.go(s,e),[+s,+e]);ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c===0)fs.renameSync(out+'.tmp.mp4',out);}
await b.close();await srv.close();process.exit(0);
