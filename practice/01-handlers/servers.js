import express from 'express';
import Koa from 'koa';
import Hapi from '@hapi/hapi';
import {once} from 'node:events';
import {result} from './catalog.js';

const host='127.0.0.1';
export async function start(kind,port=0){
  if(kind==='hapi'){
    const server=Hapi.server({host,port});
    server.route({
      method:'GET',path:'/books/{id}',
      handler(request,h){
        const [code,data]=result(request.params.id);
        return h.response(data).code(code).header('X-Stack','hapi');
      }
    });
    await server.start();
    return {url:server.info.uri,close:()=>server.stop()};
  }
  let app;
  if(kind==='express'){
    app=express();
    app.use((req,res,next)=>{res.set('X-Stack','express');next()});
    app.get('/books/:id',(req,res)=>{
      const [code,data]=result(req.params.id);
      res.status(code).json(data);
    });
  }else if(kind==='koa'){
    app=new Koa();
    app.use(async(ctx,next)=>{
      await next();
      ctx.set('X-Stack','koa');
    });
    app.use(ctx=>{
      const match=/^\/books\/([^/]+)$/.exec(ctx.path);
      if(ctx.method!=='GET'||!match)return;
      const [code,data]=result(decodeURIComponent(match[1]));
      ctx.status=code;
      ctx.body=data;
    });
  }else throw Error('select express, koa or hapi');
  const server=app.listen(port,host);
  await once(server,'listening');
  return {url:'http://'+host+':'+server.address().port,
          close:()=>new Promise(resolve=>server.close(resolve))};
}
