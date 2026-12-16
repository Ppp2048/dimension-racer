// Optional inspection copies. The game builds the very same clips directly in memory.
import fs from 'node:fs';
import {synthesize,rate} from './bank.ts';
const folder=new URL('../test-results/samples/',import.meta.url);
fs.mkdirSync(folder,{recursive:true});
const bank=synthesize();
let frames=0;
for(const [key,x] of Object.entries(bank)){
  frames+=x.length;
  const b=Buffer.alloc(44+2*x.length);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);
  b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
  b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
  b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);
  b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);
  b.write('data',36);b.writeUInt32LE(b.length-44,40);
  for(let i=0;i<x.length;i++)b.writeInt16LE(Math.round(x[i]*32767),44+i*2);
  fs.writeFileSync(new URL(key+'.wav',folder),b);
}
console.log(Object.keys(bank).length,'clips,',frames/rate,'seconds,',frames*4,'bytes as Float32');
