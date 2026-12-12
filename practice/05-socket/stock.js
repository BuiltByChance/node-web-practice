import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {Server} from 'socket.io';
import {once} from 'node:events';

export async function start(port=0){
  const page=readFileSync(new URL('index.html',import.meta.url));
  const http=createServer((req,res)=>{
    if(req.url!=='/'){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    res.end(page);
  });
  const io=new Server(http);
  let state={left:2,version:0};
  io.on('connection',socket=>{
    socket.on('watch',(id,reply)=>{
      if(typeof reply!=='function')return;
      if(id!=='1')return reply({ok:false,error:'missing'});
      socket.join('book:1');
      reply({ok:true,state});
    });
    socket.on('borrow',reply=>{
      if(typeof reply!=='function')return;
      if(!socket.rooms.has('book:1'))return reply({ok:false,error:'watch first'});
      if(!state.left)return reply({ok:false,error:'empty'});
      state={left:state.left-1,version:state.version+1};
      io.to('book:1').emit('stock',state);
      reply({ok:true,state});
    });
  });
  http.listen(port,'127.0.0.1');
  await once(http,'listening');
  return {url:'http://127.0.0.1:'+http.address().port,
          close:()=>new Promise(resolve=>io.close(resolve))};
}
