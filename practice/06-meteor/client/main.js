import {Meteor} from 'meteor/meteor';
import {Tracker} from 'meteor/tracker';
import {Books} from '../imports/books';

Meteor.startup(()=>{
  const button=document.querySelector('button');
  const note=document.querySelector('output');
  const sub=Meteor.subscribe('book.current');
  Tracker.autorun(()=>{
    const book=Books.findOne('1');
    const ready=sub.ready() && book;
    document.querySelector('#stock').textContent=ready?'可借 '+book.stock+' 本':'正在订阅';
    button.disabled=!ready;
  });
  button.onclick=async()=>{
    try{
      await Meteor.callAsync('book.borrow');
      note.textContent='已借出';
    }catch(error){
      note.textContent=error.error==='empty'?'库存不足':'请核对库存';
    }
  };
});
