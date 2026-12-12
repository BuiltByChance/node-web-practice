import test from 'node:test';
import {strict as assert} from 'node:assert';
import {once} from 'node:events';
import {io} from 'socket.io-client';
import {start} from './stock.js';

test('two subscribers and a returning client',{timeout:15000},async t=>{
  const s=await start();
  const a=io(s.url,{forceNew:true});
  const b=io(s.url,{forceNew:true});
  t.after(async()=>{a.close();b.close();await s.close()});
  const send=(c,...args)=>c.timeout(3000).emitWithAck(...args);
  assert.equal((await send(a,'borrow')).error,'watch first');
  assert.equal((await send(a,'watch','1')).state.left,2);
  await send(b,'watch','1');
  const next=once(b,'stock');
  await send(a,'borrow');
  assert.deepEqual((await next)[0],{left:1,version:1});
  b.disconnect();
  assert.equal((await send(a,'borrow')).state.left,0);
  b.connect();
  assert.deepEqual((await send(b,'watch','1')).state,{left:0,version:2});
  assert.equal((await send(b,'borrow')).error,'empty');
});
