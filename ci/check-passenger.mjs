import assert from 'node:assert/strict';
import {spawn,canTalk,tick,traveller,record} from '../_game/conch.js';
import {enterMemory} from '../_game/return-ticket.js';
const input={x:0,z:0};
for(const memory of [false,true]){
 const book={};let p=spawn(book,1);
 assert.ok(canTalk(p));p.r.radio=true;p.r.marker='radio';
 if(memory){p.r.reel=7;enterMemory(p);}
 else p.r.reel=21;
 assert.equal(canTalk(p),false);
 p.r.thread='held';assert.equal(traveller(p),null);
 p=spawn(record(JSON.parse(JSON.stringify(book))));book.run=p.r;
 assert.equal(p.r.thread,'held');
 for(let i=0;i<2;i++){
  p.grace=p.stun=0;p.shadow.x=p.x;p.shadow.z=p.z;
  tick(p,1/60,input);
  assert.equal(p.r.thread,'spent');
  assert.equal(p.r.caught,i);
  assert.equal(p.status,i?'caught':'play');
  if(!i){assert.equal(p.grace,5);assert.equal(p.fear,0);p=spawn(record(JSON.parse(JSON.stringify(book))));book.run=p.r;}
 }
 console.log('Verified '+(memory?'cinema':'market')+' rescue, reload, and second capture');
}
