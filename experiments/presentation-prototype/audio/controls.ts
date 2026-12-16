import {channels,type Levels} from './mixer';

export function sliders(root:HTMLElement,prefs:Levels,change:()=>void){
  for(const name of channels){
    const label=document.createElement('label');
    label.className='option';
    label.textContent=name[0].toUpperCase()+name.slice(1);
    const output=document.createElement('output');
    const input=document.createElement('input');
    input.type='range';
    input.dataset.volume=name;
    input.setAttribute('aria-label',label.textContent+' volume');
    input.value=String(prefs[name]);
    input.oninput=()=>{
      prefs[name]=input.valueAsNumber;
      output.value=input.value+'%';
      change();
    };
    output.value=input.value+'%';
    label.append(input,output);
    root.append(label);
  }
}
