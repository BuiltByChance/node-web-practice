const {Sails}=require('sails');
const {randomBytes}=require('node:crypto');
const app=new Sails();
app.lift({
  host:'127.0.0.1',
  port:Number(process.env.PORT||8403),
  hooks:{grunt:false,orm:false,sockets:false,pubsub:false},
  session:{secret:randomBytes(32).toString('hex')},
  blueprints:{actions:false,rest:false,shortcuts:false},
  log:{level:'warn'}
},err=>{
  if(err)throw err;
  console.log('Listening on '+app.config.port);
});
