import 'reflect-metadata';
import {NestFactory} from '@nestjs/core';
import {AppModule} from './books';

async function boot(){
  const app=await NestFactory.create(AppModule);
  await app.listen(Number(process.env.PORT || 8402),'127.0.0.1');
}
boot().catch(error=>{console.error(error.message);process.exitCode=1});
