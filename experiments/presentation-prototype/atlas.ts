import {dimensions, type Dimension} from '../route-graph/graph';
import {short} from '../jolt-vehicle-integration/track';
import {graph,dimension,portal,type Run} from './session';
import {theme} from './world';
import {icon} from './icons';

export function atlas(focus:Dimension,run?:Run){
  const nodes=new Map(graph.nodes.map(n=>[n.id,n.position]));
  const player=run?.d.car.pose.p;
  const links=graph.edges.filter(e=>e.kind==='portal').map(e=>{
    const a=nodes.get(e.from)!,b=nodes.get(e.to)!;
    return `<path d="M${a.x} ${a.z} L${b.x} ${b.z}" stroke="#c6dcea" stroke-width="3" stroke-dasharray="7 8"/>
      <path transform="translate(${(a.x+b.x)/2} ${(a.z+b.z)/2}) rotate(${Math.atan2(b.z-a.z,b.x-a.x)*180/Math.PI})" d="M-6-7 9 0-6 7z" fill="#fff"/>`;
  }).join('');
  const regions=dimensions.map(id=>{
    const list=graph.nodes.filter(n=>n.dimension===id);
    const color=theme(id).accent;
    const x=list.reduce((s,n)=>s+n.position.x,0)/list.length,y=Math.min(...list.map(n=>n.position.z))-28;
    const edges=graph.edges.map(e=>{
      if(e.kind!=='road'||dimension(e.from)!==id)return '';
      const p=e.centerline,q=p[10];
      const heading=Math.atan2(p[11].z-q.z,p[11].x-q.x)*180/Math.PI;
      return `<polyline points="${p.map(p=>p.x+','+p.z).join(' ')}" stroke="${e.id===run?.d.next.road.id?'white':color}" stroke-width="6" fill="none"/>
        <path transform="translate(${q.x} ${q.z}) rotate(${heading})" d="M-5-6 6 0-5 6" stroke="#091725" stroke-width="1" fill="white"/>`;
    }).join('');
    const points=list.map(n=>{
      const gate=graph.edges.some(e=>e.kind==='portal'&&(e.from===n.id||e.to===n.id));
      return `<g transform="translate(${n.position.x} ${n.position.z})" stroke-width="3" stroke="${color}" fill="#112029">${gate?'<rect x="-8" y="-8" width="16" height="16" transform="rotate(45)"/>':'<circle r="7"/>'}</g>`;
    }).join('');
    return `<g class="region" data-region="${id}" opacity="${id===focus?1:.72}">
      <rect x="${x-165}" y="${y-22}" width="330" height="258" fill="transparent"/>
      ${edges}${points}<text x="${x}" y="${y}" text-anchor="middle" fill="${color}">${theme(id).name}</text></g>`;
  }).join('');
  const gate=portal(focus);
  return `<svg class="network" viewBox="-570 -316 1140 630" aria-label="Route network">${links}${regions}
    ${player?`<circle cx="${player.x}" cy="${player.z}" r="13" fill="#fff" stroke="#0a1822" stroke-width="4"/>`:''}</svg>
    <div class="regions">${dimensions.map(id=>`<button data-region="${id}" aria-pressed="${id===focus}" style="--tint:${theme(id).accent}">${theme(id).name}</button>`).join('')}</div>
    <div class="detail"><div><small>Outbound portal</small><b>${icon('portal')}${theme(focus).name} · ${short(gate.from)} → ${theme(dimension(gate.to)).name} · ${short(gate.to)}</b></div>
    ${run?'<button class="primary" data-go="back">Resume '+icon('arrow')+'</button>':'<button class="primary" data-start="'+focus+'">Drive here '+icon('arrow')+'</button>'}</div>`;
}
