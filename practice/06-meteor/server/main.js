import {Meteor} from 'meteor/meteor';
import {Books} from '../imports/books';

Meteor.startup(async()=>{
  await Books.upsertAsync({_id:'1'},{$setOnInsert:{stock:2}});
});

Meteor.publish('book.current',function(){
  return Books.find({_id:'1'},{fields:{stock:1}});
});

Meteor.methods({
  async 'book.borrow'(){
    const changed=await Books.updateAsync(
      {_id:'1',stock:{$gt:0}},{$inc:{stock:-1}}
    );
    if(changed===0)throw new Meteor.Error('empty','No copies');
    return changed;
  }
});
