import {synthesize} from './bank';
const clips=synthesize();
self.postMessage(clips,{transfer:Object.values(clips).map(c=>c.buffer)});
