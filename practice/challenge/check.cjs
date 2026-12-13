'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--answer')) {
  throw new Error('Usage: node check.cjs [--answer]');
}
const solution = require(process.argv[2] === '--answer' ? './answer.cjs' : './work.cjs');

const http = require('node:http');
const {once} = require('node:events');
for (const [path,method,status,body,calls] of [
  ['/books/17','GET',200,{id:'17',stock:0},['17']],
  ['/books/21?detail=1','GET',200,{id:'21',stock:4},['21']],
  ['/books/32','GET',404,{error:'missing'},['32']],
  ['/books/41','GET',503,{error:'unavailable'},['41']],
  ['/books/17','POST',405,{error:'method'},[]],
  ['/other/21','GET',404,{error:'missing'},[]],
  ['/books/0','GET',404,{error:'missing'},[]]
]) {
  test(method+' '+path+' -> '+status,async()=>{
    const seen=[];
    const lookup=async id=>{
      seen.push(id);
      if (id === '41') throw new Error('temporary upstream failure');
      return new Map([['17',0],['21',4]]).get(id) ?? null;
    };
    const server=http.createServer(solution(lookup));
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    try {
      const base='http://127.0.0.1:'+server.address().port;
      const response=await fetch(base+path,{method,signal:AbortSignal.timeout(3000)});
      const content=await response.text();
      assert.equal(response.status,status);
      assert.match(response.headers.get('content-type') || '',/^application\/json\b/i);
      if (status===405) assert.equal(response.headers.get('allow'),'GET');
      assert.deepEqual(JSON.parse(content),body);
      assert.deepEqual(seen,calls);
    } finally {
      const closed=once(server,'close');
      server.close();
      server.closeAllConnections();
      await closed;
    }
  });
}
