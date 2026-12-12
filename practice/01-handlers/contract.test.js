import test from 'node:test';
import assert from 'node:assert/strict';
import {start} from './servers.js';

for(const kind of ['express','koa','hapi']){
  test(kind,async t=>{
    const s=await start(kind);
    t.after(()=>s.close());
    for(const [id,code,data] of [
      ['1',200,{id:'1',stock:2}],
      ['2',200,{id:'2',stock:0}],
      ['9',404,{error:'missing'}]
    ]){
      const r=await fetch(s.url+'/books/'+id);
      assert.equal(r.status,code);
      assert.equal(r.headers.get('x-stack'),kind);
      assert.deepEqual(await r.json(),data);
    }
  });
}
