"""python3 plates.py RENDER_FOLDER BEFORE_FOLDER GAME_CAPTURES"""
from pathlib import Path
import sys,json
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
folder,before,game=map(Path,sys.argv[1:])
specs=sum([json.loads(Path(__file__).with_name(f+'.json').read_text()) for f in ['collection','extra']],[])
c=Canvas(str(folder/'Dimension-SP.pdf'),pagesize=(1200,860))
c.setTitle('Dimension SP   /   Vehicle studies')
def label(x,y,s,size=11,color='#31383b',font='Helvetica'):
 c.setFillColor(HexColor(color));c.setFont(font,size);c.drawString(x,y,s)
def start(title,section):
 label(38,820,'DIMENSION    /    SP     +     '+section,12,'#96511e','Helvetica-Bold')
 label(1100,820,'%02d    /    32'%c.getPageNumber(),11)
 label(36,770,title,34,'#171a1d','Helvetica-Bold')
 c.setStrokeColor(HexColor('#d3c5b5'));c.line(38,751,1162,751)
 label(38,18,'Vehicle development     /     Work in progress',10)
 label(570,18,'Zonda R adapted from Govind B Raj   /   CC BY 4.0   /   Sketchfab source',10)
 c.linkURL('https://sketchfab.com/3d-models/pagani-zonda-r-6cf8c75a54794fdf895c2d005cbde426',(570,12,910,32))
 c.linkURL('https://creativecommons.org/licenses/by/4.0/',(922,12,1150,32))
 label(930,18,'License   /   Geometry, finish and rig modified',10)
def img(path,x,y,w,h,s):
 c.drawImage(str(path),x,y,w,h,preserveAspectRatio=True)
 label(x,y-15,s,10,'#444c51','Helvetica-Bold')
for spec in specs:
 k=spec['id']
 if k=='zonda':spec.update(base=2.785,wheel=.668)
 def draw(v,*a):img(folder/(k+'-'+v+'.jpg'),*a)
 start(spec['name'],'EXTERIOR STUDIES')
 draw('hero',38,439,554,290,'01   /   FRONT QUARTER')
 draw('chase',608,439,554,290,'02   /   REAR QUARTER')
 for i,v in enumerate(['left','right','plan','front','rear']):
  draw(v,38+380*(i%3),247-183*(i//3),362,158,'0%d   /   %s'%(i+3,v.upper()))
 label(822,178,'DESIGN TARGETS    /    METRES',12,'#96511e','Helvetica-Bold')
 for j,(key,name) in enumerate([('length','Length'),('base','Wheelbase'),('wheel','Tyre diameter')]):
  label(822,150-j*22,name,13);label(1030,150-j*22,'%.3f'%spec[key],13)
 label(822,68,'Estimated dimensions for modeling. No scan data.',11)
 c.showPage()
 start(spec['name'],'CABIN AND RUNNING GEAR')
 draw('dash',38,329,700,400,'08   /   DRIVER VIEW')
 draw('cabin',752,493,410,236,'09   /   CABIN STUDY')
 draw('detail',752,222,410,236,'10   /   FRONT WHEEL')
 label(38,239,'Inspection notes',21,'#171a1d','Helvetica-Bold')
 notes={'carbon':'Gold edge trim and woven finish follow the supplied angle. The roof, rear and cabin are inferred.',
 'nocturne':'The reference combines custom features. The Supra identification and interior are tentative.',
 'zonda':'The adapted R mesh uses a custom cabin. The supplemental open-top photograph differs.',
 'fastback':'The fastback follows the supplied dark Mach 1. Trim and instrument details are approximate.',
 'amg':'The race body has an original finish. The third-party Red Bull livery is excluded.',
 'hybrid':'This is a fictional vehicle. The source listing did not offer a download.',
 'aventador':'Open roof proportions and the interior are estimates. No source mesh was imported.',
 'daytona':'The side channels and rear slats are modeled interpretations. The cabin is approximate.'}
 label(38,202,notes[k],13)
 label(38,164,'The next page shows landscape touch emulation in each environment. Frames show the approach to each level.',12)
 label(38,117,{'carbon':'Staggered 265 / 325 mm   ·   20 / 21 inch rims   ·   Drilled discs',
 'amg':'Slicks   ·   Slotted steel discs','fastback':'Five lug hubs   ·   Smooth discs   ·   Restomod',
 'hybrid':'Block tread   ·   All-terrain setup','aventador':'Directional tread   ·   Drilled discs',
 'zonda':'Adapted source wheels retained','nocturne':'Street grooves   ·   Drilled discs',
 'daytona':'Staggered grooves   ·   Drilled discs'}[k],14,'#96511e','Helvetica-Bold')
 c.showPage()
 start(spec['name'],'GAMEPLAY    /    DRIVE START')
 for i,(port,name) in enumerate([(5198,'Alpine Pass'),(5197,'Celestial Divide'),(5195,'Glitched Reality'),(5260,'Unfinished World'),(5196,'Lost Ages'),(5250,'Living Wilds')]):
  img(game/f'{k}-{port}.jpg',38+568*(i%2),547-240*(i//2),552,193,name.upper())
 c.showPage()
for spec in specs:
 k=spec['id'];old=k
 start(spec['name'],'WHEEL AND INTERIOR COMPARISON')
 for i,v in enumerate(['detail','dash']):
  y=430-355*i
  img(before/f'{old}-{v}.jpg',38,y,551,295,'BEFORE    /    ARCHIVED PROTOTYPE')
  img(folder/f'{k}-{v}.jpg',610,y,551,295,'AFTER    /    CURRENT STUDY')
 c.showPage()
c.save()
