import fs from 'node:fs'
const read=name=>JSON.parse(fs.readFileSync(name))
const projects=read('work/projects.json'),scripts=read('work/scripts.json')
const {assets}=read('public/kits/manifest.json')
const plan={
 Ali:'Gliding birds · +Y forward | Reserve for wildlife animation',
 Argine:'Bank grasses, mica and fallen timber · +X uphill | Cluster ground cover, use all three',
 Cascata:'Waterfall apron, channels and scarps · stream-local datum | Reserve until water trajectories and rock sockets agree',
 Cockpits:'Driver rigs · model-group pivots | Exclude upstream vehicles',
 Cronometro:'Timing stands and flags · +Y down road | Exclude racing graphics',
 Falesia:'Carved cliff and scree · normalized boulders | Place six relief meshes with Frost and erosion shape weights',
 Forte:'Fort and rocky island · shore datum | Reserve, competes with the observatory',
 Funivia:'Gondola supports, cable and cabins · lift alignment | Reserve entire animated assembly',
 Ivy:'Foliage patches and guide boulders · group offsets | Use Naso assembly including host rock',
 Lago:'Shore, island, buildings, sails · lake-level survey | Six shore sectors and associated settlements plus tower island, no boats',
 Lampglass:'Car optical covers · chassis pivots | Exclude upstream vehicles',
 Osservatorio:'Telescope, stone plinth and articulated dome · platform at z=0 | Remove plaque and retain four actions at summit',
 Passo:'Leaf crown and trunk kit, six rocks · planted bases and centered boulders | Five trees at authored dimensions, use relief kit for cliffs',
 Pietra:'Fallen stone and strata · local fragment centers | Four mineral shapes on verges',
 Porto:'Fishing quay and fleet · +Y inland | Reserve as a dock assembly, omit vessels',
 Promontorio:'Headland and settlement · sea level | Reserve for a longer coast',
 Rami:'Small leafy shoots · +Y grows from socket | Reserve until canopy sockets are streamed',
 Segnali:'Reflective blanks · local post frames | Chevron and tunnel panels with posts and local screen printing',
 Sottobosco:'Fern, bramble and willowherb · local roots | Use three forms including the compact bramble variant',
 Stella:'Lighthouse, cottage and terraces · sea datum | Reserve until beacon lighting is supported',
 Stradali:'Road furnishings · +X exterior, +Y road | First delineator assembly only',
 Tunnels:'Surveyed bore kit · per-bore midpoint | Bore 01, remove guide and signed recesses, remap to local graph',
 Verona:'Player cars · body frames | Exclude upstream vehicles',
 Viaducts:'Deck and span families · survey midpoints | Third bridge and Pratt steelwork, exclude plaque and guide',
 Viaggio:'Traffic vehicles · chassis pivots | Exclude all traffic',
 Villages:'Facades, civic buildings and pavement accessories · front at local −Y | Twelve paired near and far modules with replacement sign tiles'
}
const text=['# Human Dimension · Source inventory','',
'Blender 5.2.5, automatic execution off. 26 projects, 42 Python sources in art and two in tools. No linked Blender libraries. Every scene uses metric units, scale 1, Z up. All listed file images were packed. Other surface inputs are runtime data. “None” refers to file images in Blender. Actions count animation datablocks, not procedural shader motion. Each scene opens independently. Selected subsets were exported. Other entries describe feasibility from inspection only. Assemblies need their parent frames and runtime shaders need explicit translation.','',
'## Reuse decisions','',
'| Project | Contents and placement | Decision | Objects | Polygons / triangles | UV meshes | Materials | Images | Actions |',
'|---|---|---|---:|---:|---:|---:|---|---:|']
const sum=(p,k)=>p.objects.reduce((n,o)=>n+o[k],0)
for(const [k,p] of Object.entries(projects)){
 const [what,why]=plan[k].split(' | ')
 text.push('| '+[k+'.blend',what,(assets[k]?'Exported · ':'')+why,p.objects.length,sum(p,'polygons')+' / '+sum(p,'triangles'),p.objects.filter(o=>o.uv.length).length,p.materials.length,p.images.map(i=>i[3]+' '+i[1].join('×')).join(', ')||'None',p.actions.length].join(' | ')+' |')
}
text.push('','## Python dependency and side-effect review','',
'Static AST and literal-path review. Each row lists imported modules, file tokens (including outputs and references in help text) and detected effect indicators. None of the upstream scripts was executed. Several replace adjacent files or rebuild whole scenes. bridges and tunnels use JavaScript surveys via subprocess. wayside builds the Passo habitat library consumed by ivy, falesia and treeline. Villages needs its generated atlas, cockpit helpers require the cockpit namespace. Other independent Blender generators carry their own source geometry. Archive assembly, audio generation, external renders, traffic and vehicle tools are outside the export path.','','| File | Role | Imports | File tokens | Effect indicators |','|---|---|---|---|---|')
for(const [name,s] of Object.entries(scripts))
 text.push('| '+[name,s.summary.replaceAll('|','/'),s.imports.join(', '),s.paths.join(', '),s.effects.join(', ')].join(' | ')+' |')
text.push('','## Scene detail','',
'Object examples and complete collection and material lists below. Re-run inspect_library.py for the machine-readable per-object ledger including exact origin, bounds, UV layers, modifiers, attributes, material slots, collections, parent, counts, actions and source hashes in work/projects.json.')
for(const [k,p] of Object.entries(projects)){
 const key={Viaducts:'bridges',Passo:'wayside',Cockpits:'cockpit',Verona:'coachwork',Segnali:'segni'}[k]||k.toLowerCase()
 const row=(a)=>a.join(' · ')||'none'
 text.push('','### '+k,'','Source `art/'+key+'.py` · SHA-256 of scene `'+p.sha256+'`.','',
 'Collections — '+row(p.collections),'','Objects — '+row(p.objects.slice(0,12).map(o=>o.name))+(p.objects.length>12?' …':''),'',
 'Materials — '+row(p.materials),'','Libraries — '+row(p.libraries))
}
fs.writeFileSync('ASSET-INVENTORY.md',text.map(x=>x.trimEnd()).join('\n')+'\n')
const mapping=Object.fromEntries(Object.keys(assets).map(k=>[k,read('work/adapted/'+k+'.json')]))
fs.writeFileSync('selection.json',JSON.stringify(mapping,null,2)+'\n')
