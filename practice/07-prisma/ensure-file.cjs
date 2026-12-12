const {openSync,closeSync}=require('node:fs');
closeSync(openSync('prisma/reading.db','a'));
