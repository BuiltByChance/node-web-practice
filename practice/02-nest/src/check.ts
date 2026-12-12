import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import {NestFactory} from '@nestjs/core';
import {AppModule,Inventory} from './books';

test('provider and HTTP conversion',async t=>{
  const app=await NestFactory.create(AppModule,{logger:false});
  t.after(()=>app.close());
  assert.deepEqual(app.get(Inventory).read(1),{id:'1',stock:2});
  await app.listen(0,'127.0.0.1');
  const url=(await app.getUrl())+'/books/';
  const r=await fetch(url+'2');
  assert.deepEqual(await r.json(),{id:'2',stock:0});
  assert.equal((await fetch(url+'abc')).status,400);
  assert.equal((await fetch(url+'9')).status,404);
});
