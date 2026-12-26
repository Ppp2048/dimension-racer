"""Additional street plates. Reuses the original helper definitions, never exports over Folio."""
from pathlib import Path
lib=Path(__file__).with_name('bindery.py')
exec(compile(lib.read_text(encoding='utf-8').split("family('01")[0],str(lib),'exec'))
family('01   •   The lancet house')

# Three separate leaves of card around a recessed opening.
def lancet(x,y,z,r,h):
    for i,(c,k) in enumerate(((.34,1),(.98,.89),(.055,.73))):
        w=r*k
        plate([(x-w,y),(x+w,y),(x+w,y+h),(x+w*.7,y+h+w*.65),
               (x,y+h+w*1.45),(x-w*.7,y+h+w*.65),(x-w,y+h)],z+.061*i,.086,c)
    box(x,y+h*.5,z+.18,.066,h,.046,.87)
    box(x,y+h*.66,z+.18,r*1.54,.06,.052,.94)
    for side in (-1,1):
        slat((x,y+h-.2),(x+side*r*.64,y+h+r*.23),z+.18,.065,.046,.9)
    box(x,y-.04,z+.12,2*r+.15,.12,.42,.95)

def finial(x,y,z,w,h):
    for a in range(4):
        u=a*pi/2+pi/4
        panel([(x+w*cos(u),y,z+w*sin(u)),(x,y+h,z),
               (x+w*cos(u+pi/2),y,z+w*sin(u+pi/2))],.24+.15*(a%3))
    disk(x,y+h,z,.105,.14,.94,8)

def rosette(x,y,z,r):
    for i,c in enumerate((.19,.98,.087)):
        disk(x,y,z+i*.05,r*(1-.12*i),.067,c,16)
    for j in range(8):
        a=j*pi/4
        slat((x,y),(x+.76*r*sin(a),y+.76*r*cos(a)),z+.16,.06,.044,.89)
    disk(x,y,z+.19,.2*r,.066,.98,8)

box(0,6,0,5.4,12.6,4.4,.66)
for side in (-1,1):
    x=side*2.44
    for j in range(4):
        box(x,1.6+j*3,2.35,.55,3,.96-.11*j,.84)
        box(x,3+j*3,2.42,.78,.18,1.05-.11*j,.97)
        for z in (-1,1):
            box(side*2.73,1.52+j*3,z,.12,1.82,.84,.15)
            box(side*2.8,1.53+j*3,z,.06,1.85,.08,.98)
    box(x,12.66,2.3,.51,1.4,.71,.92)
    finial(x,13.31,2.3,.55,2.36)
    seam(side*2.4,3.2,2.93,.52)
for j in range(1,4):
    for x in (-1.27,0,1.27):lancet(x,.46+j*3,2.26,.586,1.65)
    box(0,j*3+.14,2.32,4.48,.14,.41,.96)
for x in (-1.59,1.59):lancet(x,.5,2.27,.41,1.36)
lancet(0,.35,2.38,.94,1.73)
for j in range(3):box(0,.06+.13*j,3.27-.24*j,2.61-.24*j,.16,.32,.96-j*.12)
plate([(-2.7,12),(2.7,12),(0,17.66)],0,4.44,.81)
for side in (-1,1):
    a=(side*2.91,11.85);b=(0,18.17)
    slat(a,b,0,.25,5.2,.24)
    slat(a,b,2.65,.16,.18,.97)
    for j in range(1,13):
        t=j/13
        x=side*2.91*(1-t)
        plate([(x-.15,11.88+6.32*t),(x+.15,11.88+6.32*t),(x,11.43+6.32*t)],2.6,.075,.98)
rosette(0,13.62,2.29,1.05)
finial(0,17.79,2.37,.24,1.78)
finish('Lancet',-9,0)
family('02   •   The conservatory')
box(0,4.44,0,13.82,9.48,4.8,.73)
for i in range(3):
    y=i*3.02
    for z,w in ((2.47,14.08),(2.59,14.29)):
        box(0,y+.36,z,w,.18,.3,.37 if z<2.5 else .96)
    for side in (-1,1):
        x=side*4.33
        # Canted bay. All panes, mullions and their turned returns are layers.
        for cycle in (0,1):
            X=len(verts)
            box(x,y+1.76,3.25,2.7,2.94,.18,.81)
            for q in (-1,0,1):
                box(x+q*.817,y+1.86,3.38,.69,1.95,.09,.11)
                for j in (1.72,2.28):box(x+q*.817,y+j,3.46,.74,.065,.065,.97)
            box(x,y+.64,3.34,2.88,.18,.52,.93)
            box(x,y+3.02,3.34,2.88,.19,.54,.96)
            if cycle:
                # Convert the second copy into a flat side return on each far wall.
                for j in range(X,len(verts)):
                    a,b,h=verts[j]
                    verts[j]=(side*(6.97-b-3.25),a-x,h)
        for sign in (-1,1):
            for j,(w,z,c) in enumerate(((1,0,.81),(.79,.04,.13),(.068,.08,.96))):
                left=1.84-w*.52;right=1.84+w*.52
                def pane(k,h):return (x+sign*k,h,3.35-(k-1.32)*.89+z)
                top,bottom=(y+3.16,y+.29) if not j else (y+2.87,y+.89)
                panel([pane(left,bottom),pane(right,bottom),pane(right,top),pane(left,top)],c)
        for dx in (-1.42,1.42):box(x+dx,y+1.71,3.39,.128,2.87,.2,.96)
    if i:windows(y+1.88,3,4.49,2.53)
for i in range(5):box(0,.09+i*.12,4.07-i*.26,4.84-i*.28,.185,.39,.95 if i%2 else .48)
disk(0,2.2,2.49,1.14,.22,.94)
disk(0,2.2,2.66,.95,.15,.12)
box(0,1.41,2.62,1.93,1.95,.21,.13)
for j in range(9):
    a=j*pi/8
    slat((0,2.21),(.97*cos(a),2.21+.97*sin(a)),2.77,.062,.05,.98)
for side in (-1,1):
    for j in [1.33,1.91]:
        x=j*side
        box(x,1.91,3.37,.32,3.21,.31,.9)
        for y in [.62,3.36]:box(x,y,3.37,.48,.23,.52,.43)
    box(side*.44,1.57,2.78,.63,1.01,.06,.41)
    seam(side*6.31,3.5,2.7,.62)
box(0,3.65,3.18,4.76,.36,1.52,.96)
for j in range(-10,11):box(j*.21,4.19,3.88,.055,.87,.08,.25)
box(0,4.6,3.89,4.63,.097,.144,.31)
trim(9.35,14.25,7.24)
for x,w,h in [(-4.36,2.83,2.15),(4.36,2.83,2.15),(0,2.68,3.36)]:
    for sign in (-1,1):
        a=(x+sign*w,9.45,3.58);b=(x+sign*(w-.83),9.45+h,1.82)
        panel([a,b,(b[0],b[1],-1.82),(a[0],a[1],-3.58)],.28)
    for sign in (-1,1):
        panel([(x-w,9.45,sign*3.58),(x+w,9.45,sign*3.58),
               (x+w-.83,9.45+h,sign*1.82),(x-w+.83,9.45+h,sign*1.82)],.31)
    box(x,9.46+h,0,2*w-1.32,.23,3.82,.91)
    if x:
        for dx in [-1.04,1.04]:
            plate([(x+dx-.56,9.56),(x+dx+.56,9.56),(x+dx+.56,10.61),(x+dx,11.16),(x+dx-.56,10.61)],2.77,1.33,.92)
            box(x+dx,10.15,3.48,.73,.86,.09,.1)
            box(x+dx,10.12,3.54,.05,.89,.072,.97)
        box(x,12.16,-.37,.94,2.62,1.04,.69)
        box(x,13.51,-.37,1.12,.31,1.23,.91)
        for q in [-1,1]:box(x+.26*q,13.98,-.39,.31,.61,.41,.24)
    else:
        plate([(-2.71,9.58),(2.71,9.58),(0,11.93)],2.78,1.75,.9)
        rosette(0,10.36,3.74,.59)
        for side in [-1,1]:slat((0,12.09),(side*2.91,9.5),3.71,.19,.36,.36)
finish('Conservatory',4,0)
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Crescent.blend'))
bpy.ops.export_scene.gltf(filepath=str(here/'crescent.glb'),export_format='GLB',export_yup=True)
