import {start} from './servers.js';
const s=await start(process.argv[2],8401);
console.log(s.url+'/books/1');
