import {Controller,Get,Injectable,Module,NotFoundException,Param,ParseIntPipe} from '@nestjs/common';

@Injectable()
export class Inventory {
  private readonly books=new Map([[1,2],[2,0]]);
  read(id:number){
    if(!this.books.has(id))throw new NotFoundException('missing');
    return {id:String(id),stock:this.books.get(id)!};
  }
}

@Controller('books')
export class BooksController {
  constructor(private readonly inventory: Inventory){}
  @Get(':id')
  show(@Param('id', ParseIntPipe) id:number){
    return this.inventory.read(id);
  }
}

@Module({controllers:[BooksController],providers:[Inventory]})
export class AppModule {}
