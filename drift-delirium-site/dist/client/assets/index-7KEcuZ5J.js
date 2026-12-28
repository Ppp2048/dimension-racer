(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const Ud=""+new URL("amg-hero-CFu6jrXS.jpg",import.meta.url).href,Nd=""+new URL("aventador-hero-BcnFA-_K.jpg",import.meta.url).href,Fd=""+new URL("carbon-hero-Bi1-X2eC.jpg",import.meta.url).href,Od=""+new URL("daytona-hero-BVT4j3Uz.jpg",import.meta.url).href,kd=""+new URL("fastback-hero-aG_F0N5H.jpg",import.meta.url).href,Bd=""+new URL("hybrid-hero-DIOsMiBc.jpg",import.meta.url).href,zd=""+new URL("nocturne-hero-Chd_fS6h.jpg",import.meta.url).href,Hd=""+new URL("porsche-hero-CMHJxvzT.jpg",import.meta.url).href,Vd=""+new URL("zonda-hero-CYYd5wo6.jpg",import.meta.url).href;const Wc="180",qs={ROTATE:0,DOLLY:1,PAN:2},Ws={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Pp=0,Lh=1,Dp=2,Gd=1,Ip=2,ri=3,mi=0,en=1,gn=2,zi=0,js=1,Ph=2,Dh=3,Ih=4,Wd=5,hs=100,Up=101,Np=102,Fp=103,Op=104,Xd=200,qd=201,kp=202,Bp=203,na=204,ia=205,zp=206,Hp=207,Vp=208,Gp=209,Wp=210,Xp=211,qp=212,jp=213,Yp=214,Pl=0,Dl=1,Il=2,Zs=3,Ul=4,Nl=5,Fl=6,Ol=7,jd=0,Kp=1,$p=2,Hi=0,Zp=1,Jp=2,Qp=3,Yd=4,em=5,tm=6,nm=7,Uh="attached",im="detached",Kd=300,Js=301,Qs=302,kl=303,Bl=304,Sa=306,Xi=1e3,Ni=1001,sa=1002,Ht=1003,$d=1004,Cr=1005,Ot=1006,jo=1007,Ln=1008,xn=1009,Zd=1010,Jd=1011,Yr=1012,Xc=1013,qi=1014,Pn=1015,Yi=1016,qc=1017,jc=1018,Kr=1020,Qd=35902,ef=35899,tf=1021,nf=1022,Qt=1023,$r=1026,Zr=1027,Ea=1028,Yc=1029,sf=1030,Kc=1031,$c=1033,Yo=33776,Ko=33777,$o=33778,Zo=33779,zl=35840,Hl=35841,Vl=35842,Gl=35843,Wl=36196,Xl=37492,ql=37496,jl=37808,Yl=37809,Kl=37810,$l=37811,Zl=37812,Jl=37813,Ql=37814,ec=37815,tc=37816,nc=37817,ic=37818,sc=37819,rc=37820,oc=37821,ac=36492,lc=36494,cc=36495,hc=36283,uc=36284,dc=36285,fc=36286,Jr=2300,Qr=2301,Oa=2302,Nh=2400,Fh=2401,Oh=2402,sm=2500,rm=0,rf=1,pc=2,om=3200,am=3201,of=0,lm=1,Ri="",Ct="srgb",Kt="srgb-linear",ra="linear",ct="srgb",vs=7680,kh=519,cm=512,hm=513,um=514,Zc=515,dm=516,fm=517,pm=518,mm=519,mc=35044,Bh="300 es",Vn=2e3,oa=2001;class gs{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let zh=1234567;const Or=Math.PI/180,er=180/Math.PI;function Dn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Vt[i&255]+Vt[i>>8&255]+Vt[i>>16&255]+Vt[i>>24&255]+"-"+Vt[e&255]+Vt[e>>8&255]+"-"+Vt[e>>16&15|64]+Vt[e>>24&255]+"-"+Vt[t&63|128]+Vt[t>>8&255]+"-"+Vt[t>>16&255]+Vt[t>>24&255]+Vt[n&255]+Vt[n>>8&255]+Vt[n>>16&255]+Vt[n>>24&255]).toLowerCase()}function Xe(i,e,t){return Math.max(e,Math.min(t,i))}function Jc(i,e){return(i%e+e)%e}function gm(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function _m(i,e,t){return i!==e?(t-i)/(e-i):0}function kr(i,e,t){return(1-t)*i+t*e}function vm(i,e,t,n){return kr(i,e,1-Math.exp(-t*n))}function xm(i,e=1){return e-Math.abs(Jc(i,e*2)-e)}function ym(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Mm(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function bm(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Sm(i,e){return i+Math.random()*(e-i)}function Em(i){return i*(.5-Math.random())}function Tm(i){i!==void 0&&(zh=i);let e=zh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function wm(i){return i*Or}function Am(i){return i*er}function Rm(i){return(i&i-1)===0&&i!==0}function Cm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Lm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Pm(i,e,t,n,s){const r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),u=o((e+n)/2),h=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),g=o((n-e)/2);switch(s){case"XYX":i.set(a*u,l*h,l*d,a*c);break;case"YZY":i.set(l*d,a*u,l*h,a*c);break;case"ZXZ":i.set(l*h,l*d,a*u,a*c);break;case"XZX":i.set(a*u,l*g,l*f,a*c);break;case"YXY":i.set(l*f,a*u,l*g,a*c);break;case"ZYZ":i.set(l*g,l*f,a*u,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function An(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function it(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const eo={DEG2RAD:Or,RAD2DEG:er,generateUUID:Dn,clamp:Xe,euclideanModulo:Jc,mapLinear:gm,inverseLerp:_m,lerp:kr,damp:vm,pingpong:xm,smoothstep:ym,smootherstep:Mm,randInt:bm,randFloat:Sm,randFloatSpread:Em,seededRandom:Tm,degToRad:wm,radToDeg:Am,isPowerOfTwo:Rm,ceilPowerOfTwo:Cm,floorPowerOfTwo:Lm,setQuaternionFromProperEuler:Pm,normalize:it,denormalize:An};class Pe{constructor(e=0,t=0){Pe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Xe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Xe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Bt{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3];const d=r[o+0],f=r[o+1],g=r[o+2],_=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h;return}if(a===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=_;return}if(h!==_||l!==d||c!==f||u!==g){let m=1-a;const p=l*d+c*f+u*g+h*_,y=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){const A=Math.sqrt(M),w=Math.atan2(A,p*y);m=Math.sin(m*w)/A,a=Math.sin(a*w)/A}const v=a*y;if(l=l*m+d*v,c=c*m+f*v,u=u*m+g*v,h=h*m+_*v,m===1-a){const A=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=A,c*=A,u*=A,h*=A}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+u*h+l*f-c*d,e[t+1]=l*g+u*d+c*h-a*f,e[t+2]=c*g+u*f+a*d-l*h,e[t+3]=u*g-a*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),h=a(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=d*u*h+c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h-d*f*g;break;case"YXZ":this._x=d*u*h+c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h+d*f*g;break;case"ZXY":this._x=d*u*h-c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h-d*f*g;break;case"ZYX":this._x=d*u*h-c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h+d*f*g;break;case"YZX":this._x=d*u*h+c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h-d*f*g;break;case"XZY":this._x=d*u*h-c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=n+a+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>h){const f=2*Math.sqrt(1+n-a-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>h){const f=2*Math.sqrt(1+a-n-h);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Xe(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,a),h=Math.sin((1-t)*u)/c,d=Math.sin(t*u)/c;return this._w=o*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(e=0,t=0,n=0){D.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Hh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Hh.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),u=2*(a*t-r*s),h=2*(r*n-o*t);return this.x=t+l*c+o*h-a*u,this.y=n+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this.z=Xe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this.z=Xe(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Xe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ka.copy(this).projectOnVector(e),this.sub(ka)}reflect(e){return this.sub(ka.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Xe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ka=new D,Hh=new Bt;class Ve{constructor(e,t,n,s,r,o,a,l,c){Ve.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){const u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],g=n[8],_=s[0],m=s[3],p=s[6],y=s[1],M=s[4],v=s[7],A=s[2],w=s[5],T=s[8];return r[0]=o*_+a*y+l*A,r[3]=o*m+a*M+l*w,r[6]=o*p+a*v+l*T,r[1]=c*_+u*y+h*A,r[4]=c*m+u*M+h*w,r[7]=c*p+u*v+h*T,r[2]=d*_+f*y+g*A,r[5]=d*m+f*M+g*w,r[8]=d*p+f*v+g*T,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=u*o-a*c,d=a*l-u*r,f=c*r-o*l,g=t*h+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=h*_,e[1]=(s*c-u*n)*_,e[2]=(a*n-s*o)*_,e[3]=d*_,e[4]=(u*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Ba.makeScale(e,t)),this}rotate(e){return this.premultiply(Ba.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ba.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Ba=new Ve;function af(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function to(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Dm(){const i=to("canvas");return i.style.display="block",i}const Vh={};function no(i){i in Vh||(Vh[i]=!0,console.warn(i))}function Im(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Gh=new Ve().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wh=new Ve().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Um(){const i={enabled:!0,workingColorSpace:Kt,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ct&&(s.r=fi(s.r),s.g=fi(s.g),s.b=fi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ct&&(s.r=Ys(s.r),s.g=Ys(s.g),s.b=Ys(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ri?ra:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return no("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return no("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Kt]:{primaries:e,whitePoint:n,transfer:ra,toXYZ:Gh,fromXYZ:Wh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ct},outputColorSpaceConfig:{drawingBufferColorSpace:Ct}},[Ct]:{primaries:e,whitePoint:n,transfer:ct,toXYZ:Gh,fromXYZ:Wh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ct}}}),i}const Ze=Um();function fi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ys(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let xs;class Nm{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{xs===void 0&&(xs=to("canvas")),xs.width=e.width,xs.height=e.height;const s=xs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=xs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=to("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=fi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(fi(t[n]/255)*255):t[n]=fi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Fm=0;class Qc{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Fm++}),this.uuid=Dn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(za(s[o].image)):r.push(za(s[o]))}else r=za(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function za(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Nm.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Om=0;const Ha=new D;class Lt extends gs{constructor(e=Lt.DEFAULT_IMAGE,t=Lt.DEFAULT_MAPPING,n=Ni,s=Ni,r=Ot,o=Ln,a=Qt,l=xn,c=Lt.DEFAULT_ANISOTROPY,u=Ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Om++}),this.uuid=Dn(),this.name="",this.source=new Qc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Pe(0,0),this.repeat=new Pe(1,1),this.center=new Pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ve,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ha).x}get height(){return this.source.getSize(Ha).y}get depth(){return this.source.getSize(Ha).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Kd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Xi:e.x=e.x-Math.floor(e.x);break;case Ni:e.x=e.x<0?0:1;break;case sa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Xi:e.y=e.y-Math.floor(e.y);break;case Ni:e.y=e.y<0?0:1;break;case sa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Lt.DEFAULT_IMAGE=null;Lt.DEFAULT_MAPPING=Kd;Lt.DEFAULT_ANISOTROPY=1;class ze{constructor(e=0,t=0,n=0,s=1){ze.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const M=(c+1)/2,v=(f+1)/2,A=(p+1)/2,w=(u+d)/4,T=(h+_)/4,C=(g+m)/4;return M>v&&M>A?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=w/n,r=T/n):v>A?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=w/s,r=C/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=T/r,s=C/r),this.set(n,s,r,t),this}let y=Math.sqrt((m-g)*(m-g)+(h-_)*(h-_)+(d-u)*(d-u));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(h-_)/y,this.z=(d-u)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this.z=Xe(this.z,e.z,t.z),this.w=Xe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this.z=Xe(this.z,e,t),this.w=Xe(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Xe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class km extends gs{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ot,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ze(0,0,e,t),this.scissorTest=!1,this.viewport=new ze(0,0,e,t);const s={width:e,height:t,depth:n.depth},r=new Lt(s);this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Ot,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Qc(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class qn extends km{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class lf extends Lt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Ht,this.minFilter=Ht,this.wrapR=Ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Bm extends Lt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Ht,this.minFilter=Ht,this.wrapR=Ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class jn{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Mn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Mn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Mn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Mn):Mn.fromBufferAttribute(r,o),Mn.applyMatrix4(e.matrixWorld),this.expandByPoint(Mn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),fo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),fo.copy(n.boundingBox)),fo.applyMatrix4(e.matrixWorld),this.union(fo)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Mn),Mn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(mr),po.subVectors(this.max,mr),ys.subVectors(e.a,mr),Ms.subVectors(e.b,mr),bs.subVectors(e.c,mr),vi.subVectors(Ms,ys),xi.subVectors(bs,Ms),Zi.subVectors(ys,bs);let t=[0,-vi.z,vi.y,0,-xi.z,xi.y,0,-Zi.z,Zi.y,vi.z,0,-vi.x,xi.z,0,-xi.x,Zi.z,0,-Zi.x,-vi.y,vi.x,0,-xi.y,xi.x,0,-Zi.y,Zi.x,0];return!Va(t,ys,Ms,bs,po)||(t=[1,0,0,0,1,0,0,0,1],!Va(t,ys,Ms,bs,po))?!1:(mo.crossVectors(vi,xi),t=[mo.x,mo.y,mo.z],Va(t,ys,Ms,bs,po))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Mn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Mn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Zn=[new D,new D,new D,new D,new D,new D,new D,new D],Mn=new D,fo=new jn,ys=new D,Ms=new D,bs=new D,vi=new D,xi=new D,Zi=new D,mr=new D,po=new D,mo=new D,Ji=new D;function Va(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ji.fromArray(i,r);const a=s.x*Math.abs(Ji.x)+s.y*Math.abs(Ji.y)+s.z*Math.abs(Ji.z),l=e.dot(Ji),c=t.dot(Ji),u=n.dot(Ji);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}const zm=new jn,gr=new D,Ga=new D;class Yn{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):zm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gr.subVectors(e,this.center);const t=gr.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(gr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ga.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gr.copy(e.center).add(Ga)),this.expandByPoint(gr.copy(e.center).sub(Ga))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const Jn=new D,Wa=new D,go=new D,yi=new D,Xa=new D,_o=new D,qa=new D;class ro{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Jn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Jn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Jn.copy(this.origin).addScaledVector(this.direction,t),Jn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Wa.copy(e).add(t).multiplyScalar(.5),go.copy(t).sub(e).normalize(),yi.copy(this.origin).sub(Wa);const r=e.distanceTo(t)*.5,o=-this.direction.dot(go),a=yi.dot(this.direction),l=-yi.dot(go),c=yi.lengthSq(),u=Math.abs(1-o*o);let h,d,f,g;if(u>0)if(h=o*l-a,d=o*a-l,g=r*u,h>=0)if(d>=-g)if(d<=g){const _=1/u;h*=_,d*=_,f=h*(h+o*d+2*a)+d*(o*h+d+2*l)+c}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d<=-g?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=g?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Wa).addScaledVector(go,d),f}intersectSphere(e,t){Jn.subVectors(e.center,this.origin);const n=Jn.dot(this.direction),s=Jn.dot(Jn)-n*n,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,o=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,o=(e.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(a=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Jn)!==null}intersectTriangle(e,t,n,s,r){Xa.subVectors(t,e),_o.subVectors(n,e),qa.crossVectors(Xa,_o);let o=this.direction.dot(qa),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;yi.subVectors(this.origin,e);const l=a*this.direction.dot(_o.crossVectors(yi,_o));if(l<0)return null;const c=a*this.direction.dot(Xa.cross(yi));if(c<0||l+c>o)return null;const u=-a*yi.dot(qa);return u<0?null:this.at(u/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Fe{constructor(e,t,n,s,r,o,a,l,c,u,h,d,f,g,_,m){Fe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,u,h,d,f,g,_,m)}set(e,t,n,s,r,o,a,l,c,u,h,d,f,g,_,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Fe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Ss.setFromMatrixColumn(e,0).length(),r=1/Ss.setFromMatrixColumn(e,1).length(),o=1/Ss.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const d=o*u,f=o*h,g=a*u,_=a*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+g*c,t[5]=d-_*c,t[9]=-a*l,t[2]=_-d*c,t[6]=g+f*c,t[10]=o*l}else if(e.order==="YXZ"){const d=l*u,f=l*h,g=c*u,_=c*h;t[0]=d+_*a,t[4]=g*a-f,t[8]=o*c,t[1]=o*h,t[5]=o*u,t[9]=-a,t[2]=f*a-g,t[6]=_+d*a,t[10]=o*l}else if(e.order==="ZXY"){const d=l*u,f=l*h,g=c*u,_=c*h;t[0]=d-_*a,t[4]=-o*h,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*u,t[9]=_-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){const d=o*u,f=o*h,g=a*u,_=a*h;t[0]=l*u,t[4]=g*c-f,t[8]=d*c+_,t[1]=l*h,t[5]=_*c+d,t[9]=f*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){const d=o*l,f=o*c,g=a*l,_=a*c;t[0]=l*u,t[4]=_-d*h,t[8]=g*h+f,t[1]=h,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=f*h+g,t[10]=d-_*h}else if(e.order==="XZY"){const d=o*l,f=o*c,g=a*l,_=a*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+_,t[5]=o*u,t[9]=f*h-g,t[2]=g*h-f,t[6]=a*u,t[10]=_*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Hm,e,Vm)}lookAt(e,t,n){const s=this.elements;return rn.subVectors(e,t),rn.lengthSq()===0&&(rn.z=1),rn.normalize(),Mi.crossVectors(n,rn),Mi.lengthSq()===0&&(Math.abs(n.z)===1?rn.x+=1e-4:rn.z+=1e-4,rn.normalize(),Mi.crossVectors(n,rn)),Mi.normalize(),vo.crossVectors(rn,Mi),s[0]=Mi.x,s[4]=vo.x,s[8]=rn.x,s[1]=Mi.y,s[5]=vo.y,s[9]=rn.y,s[2]=Mi.z,s[6]=vo.z,s[10]=rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],g=n[2],_=n[6],m=n[10],p=n[14],y=n[3],M=n[7],v=n[11],A=n[15],w=s[0],T=s[4],C=s[8],E=s[12],b=s[1],P=s[5],O=s[9],H=s[13],W=s[2],j=s[6],X=s[10],ie=s[14],V=s[3],oe=s[7],de=s[11],Te=s[15];return r[0]=o*w+a*b+l*W+c*V,r[4]=o*T+a*P+l*j+c*oe,r[8]=o*C+a*O+l*X+c*de,r[12]=o*E+a*H+l*ie+c*Te,r[1]=u*w+h*b+d*W+f*V,r[5]=u*T+h*P+d*j+f*oe,r[9]=u*C+h*O+d*X+f*de,r[13]=u*E+h*H+d*ie+f*Te,r[2]=g*w+_*b+m*W+p*V,r[6]=g*T+_*P+m*j+p*oe,r[10]=g*C+_*O+m*X+p*de,r[14]=g*E+_*H+m*ie+p*Te,r[3]=y*w+M*b+v*W+A*V,r[7]=y*T+M*P+v*j+A*oe,r[11]=y*C+M*O+v*X+A*de,r[15]=y*E+M*H+v*ie+A*Te,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],g=e[3],_=e[7],m=e[11],p=e[15];return g*(+r*l*h-s*c*h-r*a*d+n*c*d+s*a*f-n*l*f)+_*(+t*l*f-t*c*d+r*o*d-s*o*f+s*c*u-r*l*u)+m*(+t*c*h-t*a*f-r*o*h+n*o*f+r*a*u-n*c*u)+p*(-s*a*u-t*l*h+t*a*d+s*o*h-n*o*d+n*l*u)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],g=e[12],_=e[13],m=e[14],p=e[15],y=h*m*c-_*d*c+_*l*f-a*m*f-h*l*p+a*d*p,M=g*d*c-u*m*c-g*l*f+o*m*f+u*l*p-o*d*p,v=u*_*c-g*h*c+g*a*f-o*_*f-u*a*p+o*h*p,A=g*h*l-u*_*l-g*a*d+o*_*d+u*a*m-o*h*m,w=t*y+n*M+s*v+r*A;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/w;return e[0]=y*T,e[1]=(_*d*r-h*m*r-_*s*f+n*m*f+h*s*p-n*d*p)*T,e[2]=(a*m*r-_*l*r+_*s*c-n*m*c-a*s*p+n*l*p)*T,e[3]=(h*l*r-a*d*r-h*s*c+n*d*c+a*s*f-n*l*f)*T,e[4]=M*T,e[5]=(u*m*r-g*d*r+g*s*f-t*m*f-u*s*p+t*d*p)*T,e[6]=(g*l*r-o*m*r-g*s*c+t*m*c+o*s*p-t*l*p)*T,e[7]=(o*d*r-u*l*r+u*s*c-t*d*c-o*s*f+t*l*f)*T,e[8]=v*T,e[9]=(g*h*r-u*_*r-g*n*f+t*_*f+u*n*p-t*h*p)*T,e[10]=(o*_*r-g*a*r+g*n*c-t*_*c-o*n*p+t*a*p)*T,e[11]=(u*a*r-o*h*r-u*n*c+t*h*c+o*n*f-t*a*f)*T,e[12]=A*T,e[13]=(u*_*s-g*h*s+g*n*d-t*_*d-u*n*m+t*h*m)*T,e[14]=(g*a*s-o*_*s-g*n*l+t*_*l+o*n*m-t*a*m)*T,e[15]=(o*h*s-u*a*s+u*n*l-t*h*l-o*n*d+t*a*d)*T,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,u=o+o,h=a+a,d=r*c,f=r*u,g=r*h,_=o*u,m=o*h,p=a*h,y=l*c,M=l*u,v=l*h,A=n.x,w=n.y,T=n.z;return s[0]=(1-(_+p))*A,s[1]=(f+v)*A,s[2]=(g-M)*A,s[3]=0,s[4]=(f-v)*w,s[5]=(1-(d+p))*w,s[6]=(m+y)*w,s[7]=0,s[8]=(g+M)*T,s[9]=(m-y)*T,s[10]=(1-(d+_))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=Ss.set(s[0],s[1],s[2]).length();const o=Ss.set(s[4],s[5],s[6]).length(),a=Ss.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],bn.copy(this);const c=1/r,u=1/o,h=1/a;return bn.elements[0]*=c,bn.elements[1]*=c,bn.elements[2]*=c,bn.elements[4]*=u,bn.elements[5]*=u,bn.elements[6]*=u,bn.elements[8]*=h,bn.elements[9]*=h,bn.elements[10]*=h,t.setFromRotationMatrix(bn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=Vn,l=!1){const c=this.elements,u=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s);let g,_;if(l)g=r/(o-r),_=o*r/(o-r);else if(a===Vn)g=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===oa)g=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Vn,l=!1){const c=this.elements,u=2/(t-e),h=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s);let g,_;if(l)g=1/(o-r),_=o/(o-r);else if(a===Vn)g=-2/(o-r),_=-(o+r)/(o-r);else if(a===oa)g=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Ss=new D,bn=new Fe,Hm=new D(0,0,0),Vm=new D(1,1,1),Mi=new D,vo=new D,rn=new D,Xh=new Fe,qh=new Bt;class Nn{constructor(e=0,t=0,n=0,s=Nn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Xe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Xe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Xe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Xe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Xe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Xh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Xh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return qh.setFromEuler(this),this.setFromQuaternion(qh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Nn.DEFAULT_ORDER="XYZ";class cf{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Gm=0;const jh=new D,Es=new Bt,Qn=new Fe,xo=new D,_r=new D,Wm=new D,Xm=new Bt,Yh=new D(1,0,0),Kh=new D(0,1,0),$h=new D(0,0,1),Zh={type:"added"},qm={type:"removed"},Ts={type:"childadded",child:null},ja={type:"childremoved",child:null};class _t extends gs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gm++}),this.uuid=Dn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=_t.DEFAULT_UP.clone();const e=new D,t=new Nn,n=new Bt,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Fe},normalMatrix:{value:new Ve}}),this.matrix=new Fe,this.matrixWorld=new Fe,this.matrixAutoUpdate=_t.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=_t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new cf,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Es.setFromAxisAngle(e,t),this.quaternion.multiply(Es),this}rotateOnWorldAxis(e,t){return Es.setFromAxisAngle(e,t),this.quaternion.premultiply(Es),this}rotateX(e){return this.rotateOnAxis(Yh,e)}rotateY(e){return this.rotateOnAxis(Kh,e)}rotateZ(e){return this.rotateOnAxis($h,e)}translateOnAxis(e,t){return jh.copy(e).applyQuaternion(this.quaternion),this.position.add(jh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Yh,e)}translateY(e){return this.translateOnAxis(Kh,e)}translateZ(e){return this.translateOnAxis($h,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?xo.copy(e):xo.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),_r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qn.lookAt(_r,xo,this.up):Qn.lookAt(xo,_r,this.up),this.quaternion.setFromRotationMatrix(Qn),s&&(Qn.extractRotation(s.matrixWorld),Es.setFromRotationMatrix(Qn),this.quaternion.premultiply(Es.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Zh),Ts.child=e,this.dispatchEvent(Ts),Ts.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(qm),ja.child=e,this.dispatchEvent(ja),ja.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Zh),Ts.child=e,this.dispatchEvent(Ts),Ts.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_r,e,Wm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_r,Xm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){const a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),h=o(e.shapes),d=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const l=[];for(const c in a){const u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}_t.DEFAULT_UP=new D(0,1,0);_t.DEFAULT_MATRIX_AUTO_UPDATE=!0;_t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Sn=new D,ei=new D,Ya=new D,ti=new D,ws=new D,As=new D,Jh=new D,Ka=new D,$a=new D,Za=new D,Ja=new ze,Qa=new ze,el=new ze;class Rn{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Sn.subVectors(e,t),s.cross(Sn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Sn.subVectors(s,t),ei.subVectors(n,t),Ya.subVectors(e,t);const o=Sn.dot(Sn),a=Sn.dot(ei),l=Sn.dot(Ya),c=ei.dot(ei),u=ei.dot(Ya),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;const d=1/h,f=(c*l-a*u)*d,g=(o*u-a*l)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ti)===null?!1:ti.x>=0&&ti.y>=0&&ti.x+ti.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,ti)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ti.x),l.addScaledVector(o,ti.y),l.addScaledVector(a,ti.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Ja.setScalar(0),Qa.setScalar(0),el.setScalar(0),Ja.fromBufferAttribute(e,t),Qa.fromBufferAttribute(e,n),el.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Ja,r.x),o.addScaledVector(Qa,r.y),o.addScaledVector(el,r.z),o}static isFrontFacing(e,t,n,s){return Sn.subVectors(n,t),ei.subVectors(e,t),Sn.cross(ei).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Sn.subVectors(this.c,this.b),ei.subVectors(this.a,this.b),Sn.cross(ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Rn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Rn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return Rn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return Rn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Rn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let o,a;ws.subVectors(s,n),As.subVectors(r,n),Ka.subVectors(e,n);const l=ws.dot(Ka),c=As.dot(Ka);if(l<=0&&c<=0)return t.copy(n);$a.subVectors(e,s);const u=ws.dot($a),h=As.dot($a);if(u>=0&&h<=u)return t.copy(s);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return o=l/(l-u),t.copy(n).addScaledVector(ws,o);Za.subVectors(e,r);const f=ws.dot(Za),g=As.dot(Za);if(g>=0&&f<=g)return t.copy(r);const _=f*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(n).addScaledVector(As,a);const m=u*g-f*h;if(m<=0&&h-u>=0&&f-g>=0)return Jh.subVectors(r,s),a=(h-u)/(h-u+(f-g)),t.copy(s).addScaledVector(Jh,a);const p=1/(m+_+d);return o=_*p,a=d*p,t.copy(n).addScaledVector(ws,o).addScaledVector(As,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const hf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},bi={h:0,s:0,l:0},yo={h:0,s:0,l:0};function tl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ce{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ct){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ze.workingColorSpace){if(e=Jc(e,1),t=Xe(t,0,1),n=Xe(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=tl(o,r,e+1/3),this.g=tl(o,r,e),this.b=tl(o,r,e-1/3)}return Ze.colorSpaceToWorking(this,s),this}setStyle(e,t=Ct){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ct){const n=hf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=Ys(e.r),this.g=Ys(e.g),this.b=Ys(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ct){return Ze.workingToColorSpace(Gt.copy(this),e),Math.round(Xe(Gt.r*255,0,255))*65536+Math.round(Xe(Gt.g*255,0,255))*256+Math.round(Xe(Gt.b*255,0,255))}getHexString(e=Ct){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(Gt.copy(this),t);const n=Gt.r,s=Gt.g,r=Gt.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const u=(a+o)/2;if(a===o)l=0,c=0;else{const h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(Gt.copy(this),t),e.r=Gt.r,e.g=Gt.g,e.b=Gt.b,e}getStyle(e=Ct){Ze.workingToColorSpace(Gt.copy(this),e);const t=Gt.r,n=Gt.g,s=Gt.b;return e!==Ct?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(bi),this.setHSL(bi.h+e,bi.s+t,bi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(bi),e.getHSL(yo);const n=kr(bi.h,yo.h,t),s=kr(bi.s,yo.s,t),r=kr(bi.l,yo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Gt=new Ce;Ce.NAMES=hf;let jm=0;class Wn extends gs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:jm++}),this.uuid=Dn(),this.name="",this.type="Material",this.blending=js,this.side=mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=na,this.blendDst=ia,this.blendEquation=hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Zs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=kh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vs,this.stencilZFail=vs,this.stencilZPass=vs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==js&&(n.blending=this.blending),this.side!==mi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==na&&(n.blendSrc=this.blendSrc),this.blendDst!==ia&&(n.blendDst=this.blendDst),this.blendEquation!==hs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Zs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==kh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==vs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==vs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==vs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class _n extends Wn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=jd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Tt=new D,Mo=new Pe;let Ym=0;class wt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ym++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=mc,this.updateRanges=[],this.gpuType=Pn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Mo.fromBufferAttribute(this,t),Mo.applyMatrix3(e),this.setXY(t,Mo.x,Mo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix3(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix4(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyNormalMatrix(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.transformDirection(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=An(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=it(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=An(t,this.array)),t}setX(e,t){return this.normalized&&(t=it(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=An(t,this.array)),t}setY(e,t){return this.normalized&&(t=it(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=An(t,this.array)),t}setZ(e,t){return this.normalized&&(t=it(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=An(t,this.array)),t}setW(e,t){return this.normalized&&(t=it(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=it(t,this.array),n=it(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=it(t,this.array),n=it(n,this.array),s=it(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=it(t,this.array),n=it(n,this.array),s=it(s,this.array),r=it(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==mc&&(e.usage=this.usage),e}}class uf extends wt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class df extends wt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Yt extends wt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Km=0;const hn=new Fe,nl=new _t,Rs=new D,on=new jn,vr=new jn,Ut=new D;class tn extends gs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Km++}),this.uuid=Dn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(af(e)?df:uf)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ve().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return hn.makeRotationFromQuaternion(e),this.applyMatrix4(hn),this}rotateX(e){return hn.makeRotationX(e),this.applyMatrix4(hn),this}rotateY(e){return hn.makeRotationY(e),this.applyMatrix4(hn),this}rotateZ(e){return hn.makeRotationZ(e),this.applyMatrix4(hn),this}translate(e,t,n){return hn.makeTranslation(e,t,n),this.applyMatrix4(hn),this}scale(e,t,n){return hn.makeScale(e,t,n),this.applyMatrix4(hn),this}lookAt(e){return nl.lookAt(e),nl.updateMatrix(),this.applyMatrix4(nl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Yt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new jn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];on.setFromBufferAttribute(r),this.morphTargetsRelative?(Ut.addVectors(this.boundingBox.min,on.min),this.boundingBox.expandByPoint(Ut),Ut.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(Ut)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){const n=this.boundingSphere.center;if(on.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const a=t[r];vr.setFromBufferAttribute(a),this.morphTargetsRelative?(Ut.addVectors(on.min,vr.min),on.expandByPoint(Ut),Ut.addVectors(on.max,vr.max),on.expandByPoint(Ut)):(on.expandByPoint(vr.min),on.expandByPoint(vr.max))}on.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Ut.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Ut));if(t)for(let r=0,o=t.length;r<o;r++){const a=t[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)Ut.fromBufferAttribute(a,c),l&&(Rs.fromBufferAttribute(e,c),Ut.add(Rs)),s=Math.max(s,n.distanceToSquared(Ut))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new wt(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<n.count;C++)a[C]=new D,l[C]=new D;const c=new D,u=new D,h=new D,d=new Pe,f=new Pe,g=new Pe,_=new D,m=new D;function p(C,E,b){c.fromBufferAttribute(n,C),u.fromBufferAttribute(n,E),h.fromBufferAttribute(n,b),d.fromBufferAttribute(r,C),f.fromBufferAttribute(r,E),g.fromBufferAttribute(r,b),u.sub(c),h.sub(c),f.sub(d),g.sub(d);const P=1/(f.x*g.y-g.x*f.y);isFinite(P)&&(_.copy(u).multiplyScalar(g.y).addScaledVector(h,-f.y).multiplyScalar(P),m.copy(h).multiplyScalar(f.x).addScaledVector(u,-g.x).multiplyScalar(P),a[C].add(_),a[E].add(_),a[b].add(_),l[C].add(m),l[E].add(m),l[b].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let C=0,E=y.length;C<E;++C){const b=y[C],P=b.start,O=b.count;for(let H=P,W=P+O;H<W;H+=3)p(e.getX(H+0),e.getX(H+1),e.getX(H+2))}const M=new D,v=new D,A=new D,w=new D;function T(C){A.fromBufferAttribute(s,C),w.copy(A);const E=a[C];M.copy(E),M.sub(A.multiplyScalar(A.dot(E))).normalize(),v.crossVectors(w,E);const P=v.dot(l[C])<0?-1:1;o.setXYZW(C,M.x,M.y,M.z,P)}for(let C=0,E=y.length;C<E;++C){const b=y[C],P=b.start,O=b.count;for(let H=P,W=P+O;H<W;H+=3)T(e.getX(H+0)),T(e.getX(H+1)),T(e.getX(H+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new wt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,u=new D,h=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),_=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ut.fromBufferAttribute(e,t),Ut.normalize(),e.setXYZ(t,Ut.x,Ut.y,Ut.z)}toNonIndexed(){function e(a,l){const c=a.array,u=a.itemSize,h=a.normalized,d=new c.constructor(l.length*u);let f=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*u;for(let p=0;p<u;p++)d[g++]=c[f++]}return new wt(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new tn,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=e(l,n);t.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(t))}const r=e.morphAttributes;for(const c in r){const u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let c=0,u=o.length;c<u;c++){const h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Qh=new Fe,Qi=new ro,bo=new Yn,eu=new D,So=new D,Eo=new D,To=new D,il=new D,wo=new D,tu=new D,Ao=new D;class yt extends _t{constructor(e=new tn,t=new _n){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const a=this.morphTargetInfluences;if(r&&a){wo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=a[l],h=r[l];u!==0&&(il.fromBufferAttribute(h,e),o?wo.addScaledVector(il,u):wo.addScaledVector(il.sub(t),u))}t.add(wo)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),bo.copy(n.boundingSphere),bo.applyMatrix4(r),Qi.copy(e.ray).recast(e.near),!(bo.containsPoint(Qi.origin)===!1&&(Qi.intersectSphere(bo,eu)===null||Qi.origin.distanceToSquared(eu)>(e.far-e.near)**2))&&(Qh.copy(r).invert(),Qi.copy(e.ray).applyMatrix4(Qh),!(n.boundingBox!==null&&Qi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Qi)))}_computeIntersections(e,t,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=o[m.materialIndex],y=Math.max(m.start,f.start),M=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,A=M;v<A;v+=3){const w=a.getX(v),T=a.getX(v+1),C=a.getX(v+2);s=Ro(this,p,e,n,c,u,h,w,T,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const y=a.getX(m),M=a.getX(m+1),v=a.getX(m+2);s=Ro(this,o,e,n,c,u,h,y,M,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=o[m.materialIndex],y=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,A=M;v<A;v+=3){const w=v,T=v+1,C=v+2;s=Ro(this,p,e,n,c,u,h,w,T,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const y=m,M=m+1,v=m+2;s=Ro(this,o,e,n,c,u,h,y,M,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function $m(i,e,t,n,s,r,o,a){let l;if(e.side===en?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===mi,a),l===null)return null;Ao.copy(a),Ao.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Ao);return c<t.near||c>t.far?null:{distance:c,point:Ao.clone(),object:i}}function Ro(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,So),i.getVertexPosition(l,Eo),i.getVertexPosition(c,To);const u=$m(i,e,t,n,So,Eo,To,tu);if(u){const h=new D;Rn.getBarycoord(tu,So,Eo,To,h),s&&(u.uv=Rn.getInterpolatedAttribute(s,a,l,c,h,new Pe)),r&&(u.uv1=Rn.getInterpolatedAttribute(r,a,l,c,h,new Pe)),o&&(u.normal=Rn.getInterpolatedAttribute(o,a,l,c,h,new D),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new D,materialIndex:0};Rn.getNormal(So,Eo,To,d.normal),u.face=d,u.barycoord=h}return u}class cr extends tn{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],u=[],h=[];let d=0,f=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Yt(c,3)),this.setAttribute("normal",new Yt(u,3)),this.setAttribute("uv",new Yt(h,2));function g(_,m,p,y,M,v,A,w,T,C,E){const b=v/T,P=A/C,O=v/2,H=A/2,W=w/2,j=T+1,X=C+1;let ie=0,V=0;const oe=new D;for(let de=0;de<X;de++){const Te=de*P-H;for(let ke=0;ke<j;ke++){const nt=ke*b-O;oe[_]=nt*y,oe[m]=Te*M,oe[p]=W,c.push(oe.x,oe.y,oe.z),oe[_]=0,oe[m]=0,oe[p]=w>0?1:-1,u.push(oe.x,oe.y,oe.z),h.push(ke/T),h.push(1-de/C),ie+=1}}for(let de=0;de<C;de++)for(let Te=0;Te<T;Te++){const ke=d+Te+j*de,nt=d+Te+j*(de+1),rt=d+(Te+1)+j*(de+1),$e=d+(Te+1)+j*de;l.push(ke,nt,$e),l.push(nt,rt,$e),V+=6}a.addGroup(f,V,E),f+=V,d+=ie}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new cr(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function tr(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function qt(i){const e={};for(let t=0;t<i.length;t++){const n=tr(i[t]);for(const s in n)e[s]=n[s]}return e}function Zm(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function ff(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const pf={clone:tr,merge:qt};var Jm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Qm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class yn extends Wn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Jm,this.fragmentShader=Qm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=tr(e.uniforms),this.uniformsGroups=Zm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class mf extends _t{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Fe,this.projectionMatrix=new Fe,this.projectionMatrixInverse=new Fe,this.coordinateSystem=Vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Si=new D,nu=new Pe,iu=new Pe;class zt extends mf{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=er*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Or*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return er*2*Math.atan(Math.tan(Or*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Si.x,Si.y).multiplyScalar(-e/Si.z),Si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Si.x,Si.y).multiplyScalar(-e/Si.z)}getViewSize(e,t){return this.getViewBounds(e,nu,iu),t.subVectors(iu,nu)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Or*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Cs=-90,Ls=1;class gf extends _t{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new zt(Cs,Ls,e,t);s.layers=this.layers,this.add(s);const r=new zt(Cs,Ls,e,t);r.layers=this.layers,this.add(r);const o=new zt(Cs,Ls,e,t);o.layers=this.layers,this.add(o);const a=new zt(Cs,Ls,e,t);a.layers=this.layers,this.add(a);const l=new zt(Cs,Ls,e,t);l.layers=this.layers,this.add(l);const c=new zt(Cs,Ls,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(const c of t)this.remove(c);if(e===Vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===oa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class _f extends Lt{constructor(e=[],t=Js,n,s,r,o,a,l,c,u){super(e,t,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class vf extends qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new _f(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new cr(5,5,5),r=new yn({name:"CubemapFromEquirect",uniforms:tr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:en,blending:zi});r.uniforms.tEquirect.value=t;const o=new yt(s,r),a=t.minFilter;return t.minFilter===Ln&&(t.minFilter=Ot),new gf(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}}class ui extends _t{constructor(){super(),this.isGroup=!0,this.type="Group"}}const e0={type:"move"};class sl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(e0)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ui;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class xf extends _t{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Nn,this.environmentIntensity=1,this.environmentRotation=new Nn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class t0{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=mc,this.updateRanges=[],this.version=0,this.uuid=Dn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Dn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Dn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Xt=new D;class eh{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix4(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyNormalMatrix(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.transformDirection(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=An(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=it(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=it(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=it(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=it(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=it(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=An(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=An(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=An(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=An(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=it(t,this.array),n=it(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=it(t,this.array),n=it(n,this.array),s=it(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=it(t,this.array),n=it(n,this.array),s=it(s,this.array),r=it(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new wt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new eh(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}const su=new D,ru=new ze,ou=new ze,n0=new D,au=new Fe,Co=new D,rl=new Yn,lu=new Fe,ol=new ro;class i0 extends yt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Uh,this.bindMatrix=new Fe,this.bindMatrixInverse=new Fe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new jn),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Co),this.boundingBox.expandByPoint(Co)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Yn),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Co),this.boundingSphere.expandByPoint(Co)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),rl.copy(this.boundingSphere),rl.applyMatrix4(s),e.ray.intersectsSphere(rl)!==!1&&(lu.copy(s).invert(),ol.copy(e.ray).applyMatrix4(lu),!(this.boundingBox!==null&&ol.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,ol)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new ze,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Uh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===im?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,s=this.geometry;ru.fromBufferAttribute(s.attributes.skinIndex,e),ou.fromBufferAttribute(s.attributes.skinWeight,e),su.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const o=ou.getComponent(r);if(o!==0){const a=ru.getComponent(r);au.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(n0.copy(su).applyMatrix4(au),o)}}return t.applyMatrix4(this.bindMatrixInverse)}}class yf extends _t{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Ta extends Lt{constructor(e=null,t=1,n=1,s,r,o,a,l,c=Ht,u=Ht,h,d){super(null,o,a,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const cu=new Fe,s0=new Fe;class th{constructor(e=[],t=[]){this.uuid=Dn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Fe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Fe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){const a=e[r]?e[r].matrixWorld:s0;cu.multiplyMatrices(a,t[r]),cu.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new th(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Ta(t,e,e,Qt,Pn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){const r=e.bones[n];let o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new yf),this.bones.push(o),this.boneInverses.push(new Fe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){const o=t[s];e.bones.push(o.uuid);const a=n[s];e.boneInverses.push(a.toArray())}return e}}class gc extends wt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ps=new Fe,hu=new Fe,Lo=[],uu=new jn,r0=new Fe,xr=new yt,yr=new Yn;class o0 extends yt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new gc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,r0)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new jn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ps),uu.copy(e.boundingBox).applyMatrix4(Ps),this.boundingBox.union(uu)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Yn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ps),yr.copy(e.boundingSphere).applyMatrix4(Ps),this.boundingSphere.union(yr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(xr.geometry=this.geometry,xr.material=this.material,xr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yr.copy(this.boundingSphere),yr.applyMatrix4(n),e.ray.intersectsSphere(yr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ps),hu.multiplyMatrices(n,Ps),xr.matrixWorld=hu,xr.raycast(e,Lo);for(let o=0,a=Lo.length;o<a;o++){const l=Lo[o];l.instanceId=r,l.object=this,t.push(l)}Lo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new gc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ta(new Float32Array(s*this.count),s,this.count,Ea,Pn));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const al=new D,a0=new D,l0=new Ve;class ai{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=al.subVectors(n,t).cross(a0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(al),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||l0.getNormalMatrix(e),s=this.coplanarPoint(al).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const es=new Yn,c0=new Pe(.5,.5),Po=new D;class nh{constructor(e=new ai,t=new ai,n=new ai,s=new ai,r=new ai,o=new ai){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Vn,n=!1){const s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],h=r[5],d=r[6],f=r[7],g=r[8],_=r[9],m=r[10],p=r[11],y=r[12],M=r[13],v=r[14],A=r[15];if(s[0].setComponents(c-o,f-u,p-g,A-y).normalize(),s[1].setComponents(c+o,f+u,p+g,A+y).normalize(),s[2].setComponents(c+a,f+h,p+_,A+M).normalize(),s[3].setComponents(c-a,f-h,p-_,A-M).normalize(),n)s[4].setComponents(l,d,m,v).normalize(),s[5].setComponents(c-l,f-d,p-m,A-v).normalize();else if(s[4].setComponents(c-l,f-d,p-m,A-v).normalize(),t===Vn)s[5].setComponents(c+l,f+d,p+m,A+v).normalize();else if(t===oa)s[5].setComponents(l,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),es.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),es.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(es)}intersectsSprite(e){es.center.set(0,0,0);const t=c0.distanceTo(e.center);return es.radius=.7071067811865476+t,es.applyMatrix4(e.matrixWorld),this.intersectsSphere(es)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(Po.x=s.normal.x>0?e.max.x:e.min.x,Po.y=s.normal.y>0?e.max.y:e.min.y,Po.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Po)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Mf extends Wn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ce(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const aa=new D,la=new D,du=new Fe,Mr=new ro,Do=new Yn,ll=new D,fu=new D;class ih extends _t{constructor(e=new tn,t=new Mf){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)aa.fromBufferAttribute(t,s-1),la.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=aa.distanceTo(la);e.setAttribute("lineDistance",new Yt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Do.copy(n.boundingSphere),Do.applyMatrix4(s),Do.radius+=r,e.ray.intersectsSphere(Do)===!1)return;du.copy(s).invert(),Mr.copy(e.ray).applyMatrix4(du);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){const f=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let _=f,m=g-1;_<m;_+=c){const p=u.getX(_),y=u.getX(_+1),M=Io(this,e,Mr,l,p,y,_);M&&t.push(M)}if(this.isLineLoop){const _=u.getX(g-1),m=u.getX(f),p=Io(this,e,Mr,l,_,m,g-1);p&&t.push(p)}}else{const f=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let _=f,m=g-1;_<m;_+=c){const p=Io(this,e,Mr,l,_,_+1,_);p&&t.push(p)}if(this.isLineLoop){const _=Io(this,e,Mr,l,g-1,f,g-1);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Io(i,e,t,n,s,r,o){const a=i.geometry.attributes.position;if(aa.fromBufferAttribute(a,s),la.fromBufferAttribute(a,r),t.distanceSqToSegment(aa,la,ll,fu)>n)return;ll.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(ll);if(!(c<e.near||c>e.far))return{distance:c,point:fu.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const pu=new D,mu=new D;class h0 extends ih{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)pu.fromBufferAttribute(t,s),mu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+pu.distanceTo(mu);e.setAttribute("lineDistance",new Yt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class u0 extends ih{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class bf extends Wn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const gu=new Fe,_c=new ro,Uo=new Yn,No=new D;class d0 extends _t{constructor(e=new tn,t=new bf){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Uo.copy(n.boundingSphere),Uo.applyMatrix4(s),Uo.radius+=r,e.ray.intersectsSphere(Uo)===!1)return;gu.copy(s).invert(),_c.copy(e.ray).applyMatrix4(gu);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,h=n.attributes.position;if(c!==null){const d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let g=d,_=f;g<_;g++){const m=c.getX(g);No.fromBufferAttribute(h,m),_u(No,m,l,s,e,t,this)}}else{const d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let g=d,_=f;g<_;g++)No.fromBufferAttribute(h,g),_u(No,g,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function _u(i,e,t,n,s,r,o){const a=_c.distanceSqToPoint(i);if(a<t){const l=new D;_c.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class sh extends Lt{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class rh extends Lt{constructor(e,t,n=qi,s,r,o,a=Ht,l=Ht,c,u=$r,h=1){if(u!==$r&&u!==Zr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:h};super(d,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Qc(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Sf extends Lt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class wa extends tn{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],o=[],a=[],l=[],c=new D,u=new Pe;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=t;h++,d+=3){const f=n+h/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),u.x=(o[d]/e+1)/2,u.y=(o[d+1]/e+1)/2,l.push(u.x,u.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Yt(o,3)),this.setAttribute("normal",new Yt(a,3)),this.setAttribute("uv",new Yt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wa(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class oo extends tn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,h=e/a,d=t/l,f=[],g=[],_=[],m=[];for(let p=0;p<u;p++){const y=p*d-o;for(let M=0;M<c;M++){const v=M*h-r;g.push(v,-y,0),_.push(0,0,1),m.push(M/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){const M=y+c*p,v=y+c*(p+1),A=y+1+c*(p+1),w=y+1+c*p;f.push(M,v,w),f.push(v,A,w)}this.setIndex(f),this.setAttribute("position",new Yt(g,3)),this.setAttribute("normal",new Yt(_,3)),this.setAttribute("uv",new Yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new oo(e.width,e.height,e.widthSegments,e.heightSegments)}}class oh extends tn{constructor(e=.5,t=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],l=[],c=[],u=[];let h=e;const d=(t-e)/s,f=new D,g=new Pe;for(let _=0;_<=s;_++){for(let m=0;m<=n;m++){const p=r+m/n*o;f.x=h*Math.cos(p),f.y=h*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,u.push(g.x,g.y)}h+=d}for(let _=0;_<s;_++){const m=_*(n+1);for(let p=0;p<n;p++){const y=p+m,M=y,v=y+n+1,A=y+n+2,w=y+1;a.push(M,v,w),a.push(v,A,w)}}this.setIndex(a),this.setAttribute("position",new Yt(l,3)),this.setAttribute("normal",new Yt(c,3)),this.setAttribute("uv",new Yt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new oh(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Ci extends Wn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=of,this.normalScale=new Pe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Kn extends Ci{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Pe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Xe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ce(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ce(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ce(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class f0 extends Wn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=om,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class p0 extends Wn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function Fo(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function m0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function g0(i){function e(s,r){return i[s]-i[r]}const t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function vu(i,e,t){const n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){const a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function Ef(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}class ao{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){const a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){const a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class _0 extends ao{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Nh,endingEnd:Nh}}intervalChanged_(e,t,n){const s=this.parameterPositions;let r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Fh:r=e,a=2*t-n;break;case Oh:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Fh:o=e,l=2*n-t;break;case Oh:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}const c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,s){const r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),_=g*g,m=_*g,p=-d*m+2*d*_-d*g,y=(1+d)*m+(-1.5-2*d)*_+(-.5+d)*g+1,M=(-1-f)*m+(1.5+f)*_+.5*g,v=f*m-f*_;for(let A=0;A!==a;++A)r[A]=p*o[u+A]+y*o[c+A]+M*o[l+A]+v*o[h+A];return r}}class v0 extends ao{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(n-t)/(s-t),h=1-u;for(let d=0;d!==a;++d)r[d]=o[c+d]*h+o[l+d]*u;return r}}class x0 extends ao{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}}class On{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Fo(t,this.TimeBufferType),this.values=Fo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Fo(e.times,Array),values:Fo(e.values,Array)};const s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new x0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new v0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _0(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Jr:t=this.InterpolantFactoryMethodDiscrete;break;case Qr:t=this.InterpolantFactoryMethodLinear;break;case Oa:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Jr;case this.InterpolantFactoryMethodLinear:return Qr;case this.InterpolantFactoryMethodSmooth:return Oa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){const n=this.times,s=n.length;let r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);const a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){const l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&m0(s))for(let a=0,l=s.length;a!==l;++a){const c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Oa,r=e.length-1;let o=1;for(let a=1;a<r;++a){let l=!1;const c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(s)l=!0;else{const h=a*n,d=h-n,f=h+n;for(let g=0;g!==n;++g){const _=t[h+g];if(_!==t[d+g]||_!==t[f+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];const h=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}}On.prototype.ValueTypeName="";On.prototype.TimeBufferType=Float32Array;On.prototype.ValueBufferType=Float32Array;On.prototype.DefaultInterpolation=Qr;class hr extends On{constructor(e,t,n){super(e,t,n)}}hr.prototype.ValueTypeName="bool";hr.prototype.ValueBufferType=Array;hr.prototype.DefaultInterpolation=Jr;hr.prototype.InterpolantFactoryMethodLinear=void 0;hr.prototype.InterpolantFactoryMethodSmooth=void 0;class Tf extends On{constructor(e,t,n,s){super(e,t,n,s)}}Tf.prototype.ValueTypeName="color";class nr extends On{constructor(e,t,n,s){super(e,t,n,s)}}nr.prototype.ValueTypeName="number";class y0 extends ao{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t);let c=e*a;for(let u=c+a;c!==u;c+=4)Bt.slerpFlat(r,0,o,c-a,o,c,l);return r}}class ir extends On{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new y0(this.times,this.values,this.getValueSize(),e)}}ir.prototype.ValueTypeName="quaternion";ir.prototype.InterpolantFactoryMethodSmooth=void 0;class ur extends On{constructor(e,t,n){super(e,t,n)}}ur.prototype.ValueTypeName="string";ur.prototype.ValueBufferType=Array;ur.prototype.DefaultInterpolation=Jr;ur.prototype.InterpolantFactoryMethodLinear=void 0;ur.prototype.InterpolantFactoryMethodSmooth=void 0;class sr extends On{constructor(e,t,n,s){super(e,t,n,s)}}sr.prototype.ValueTypeName="vector";class M0{constructor(e="",t=-1,n=[],s=sm){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Dn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(S0(n[o]).scale(s));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){const t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(On.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){const r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);const u=g0(l);l=vu(l,1,u),c=vu(c,1,u),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new nr(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){const c=e[a],u=c.name.match(r);if(u&&u.length>1){const h=u[1];let d=s[h];d||(s[h]=d=[]),d.push(c)}}const o=[];for(const a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(h,d,f,g,_){if(f.length!==0){const m=[],p=[];Ef(f,m,p,g),m.length!==0&&_.push(new h(d,m,p))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let h=0;h<c.length;h++){const d=c[h].keys;if(!(!d||d.length===0))if(d[0].morphTargets){const f={};let g;for(g=0;g<d.length;g++)if(d[g].morphTargets)for(let _=0;_<d[g].morphTargets.length;_++)f[d[g].morphTargets[_]]=-1;for(const _ in f){const m=[],p=[];for(let y=0;y!==d[g].morphTargets.length;++y){const M=d[g];m.push(M.time),p.push(M.morphTarget===_?1:0)}s.push(new nr(".morphTargetInfluence["+_+"]",m,p))}l=f.length*o}else{const f=".bones["+t[h].name+"]";n(sr,f+".position",d,"pos",s),n(ir,f+".quaternion",d,"rot",s),n(sr,f+".scale",d,"scl",s)}}return s.length===0?null:new this(r,l,s,a)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,s=e.length;n!==s;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());const t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function b0(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return nr;case"vector":case"vector2":case"vector3":case"vector4":return sr;case"color":return Tf;case"quaternion":return ir;case"bool":case"boolean":return hr;case"string":return ur}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function S0(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=b0(i.type);if(i.times===void 0){const t=[],n=[];Ef(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}const di={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class E0{constructor(e,t,n){const s=this;let r=!1,o=0,a=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){const h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){const f=c[h],g=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}const T0=new E0;class dr{constructor(e){this.manager=e!==void 0?e:T0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}dr.DEFAULT_MATERIAL_NAME="__DEFAULT";const ni={};class w0 extends Error{constructor(e,t){super(e),this.response=t}}class wf extends dr{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=di.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(ni[e]!==void 0){ni[e].push({onLoad:t,onProgress:n,onError:s});return}ni[e]=[],ni[e].push({onLoad:t,onProgress:n,onError:s});const o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const u=ni[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,g=f!==0;let _=0;const m=new ReadableStream({start(p){y();function y(){h.read().then(({done:M,value:v})=>{if(M)p.close();else{_+=v.byteLength;const A=new ProgressEvent("progress",{lengthComputable:g,loaded:_,total:f});for(let w=0,T=u.length;w<T;w++){const C=u[w];C.onProgress&&C.onProgress(A)}p.enqueue(v),y()}},M=>{p.error(M)})}}});return new Response(m)}else throw new w0(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return c.json();default:if(a==="")return c.text();{const h=/charset="?([^;"\s]*)"?/i.exec(a),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(g=>f.decode(g))}}}).then(c=>{di.add(`file:${e}`,c);const u=ni[e];delete ni[e];for(let h=0,d=u.length;h<d;h++){const f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{const u=ni[e];if(u===void 0)throw this.manager.itemError(e),c;delete ni[e];for(let h=0,d=u.length;h<d;h++){const f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Ds=new WeakMap;class A0 extends dr{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,o=di.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let h=Ds.get(o);h===void 0&&(h=[],Ds.set(o,h)),h.push({onLoad:t,onError:s})}return o}const a=to("img");function l(){u(),t&&t(this);const h=Ds.get(this)||[];for(let d=0;d<h.length;d++){const f=h[d];f.onLoad&&f.onLoad(this)}Ds.delete(this),r.manager.itemEnd(e)}function c(h){u(),s&&s(h),di.remove(`image:${e}`);const d=Ds.get(this)||[];for(let f=0;f<d.length;f++){const g=d[f];g.onError&&g.onError(h)}Ds.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),di.add(`image:${e}`,a),r.manager.itemStart(e),a.src=e,a}}class R0 extends dr{constructor(e){super(e)}load(e,t,n,s){const r=new Lt,o=new A0(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class Aa extends _t{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ce(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class C0 extends Aa{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(_t.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ce(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const cl=new Fe,xu=new D,yu=new D;class ah{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Pe(512,512),this.mapType=xn,this.map=null,this.mapPass=null,this.matrix=new Fe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new nh,this._frameExtents=new Pe(1,1),this._viewportCount=1,this._viewports=[new ze(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;xu.setFromMatrixPosition(e.matrixWorld),t.position.copy(xu),yu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(yu),t.updateMatrixWorld(),cl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cl,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(cl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class L0 extends ah{constructor(){super(new zt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=er*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class P0 extends Aa{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(_t.DEFAULT_UP),this.updateMatrix(),this.target=new _t,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new L0}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Mu=new Fe,br=new D,hl=new D;class D0 extends ah{constructor(){super(new zt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Pe(4,2),this._viewportCount=6,this._viewports=[new ze(2,1,1,1),new ze(0,1,1,1),new ze(3,1,1,1),new ze(1,1,1,1),new ze(3,0,1,1),new ze(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),br.setFromMatrixPosition(e.matrixWorld),n.position.copy(br),hl.copy(n.position),hl.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(hl),n.updateMatrixWorld(),s.makeTranslation(-br.x,-br.y,-br.z),Mu.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mu,n.coordinateSystem,n.reversedDepth)}}class I0 extends Aa{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new D0}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Ra extends mf{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class U0 extends ah{constructor(){super(new Ra(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Af extends Aa{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(_t.DEFAULT_UP),this.updateMatrix(),this.target=new _t,this.shadow=new U0}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Br{static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}const ul=new WeakMap;class N0 extends dr{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,o=di.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{if(ul.has(o)===!0)s&&s(ul.get(o)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(c),r.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}const a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;const l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return di.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),ul.set(l,c),di.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});di.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class F0 extends zt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const lh="\\[\\]\\.:\\/",O0=new RegExp("["+lh+"]","g"),ch="[^"+lh+"]",k0="[^"+lh.replace("\\.","")+"]",B0=/((?:WC+[\/:])*)/.source.replace("WC",ch),z0=/(WCOD+)?/.source.replace("WCOD",k0),H0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ch),V0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ch),G0=new RegExp("^"+B0+z0+H0+V0+"$"),W0=["material","materials","bones","map"];class X0{constructor(e,t,n){const s=n||st.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class st{constructor(e,t,n){this.path=t,this.parsedPath=n||st.parseTrackName(t),this.node=st.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new st.Composite(e,t,n):new st(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(O0,"")}static parseTrackName(e){const t=G0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=n.nodeName.substring(s+1);W0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===t||a.uuid===t)return a;const l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=st.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const o=e[s];if(o===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}st.Composite=X0;st.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};st.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};st.prototype.GetterByBindingType=[st.prototype._getValue_direct,st.prototype._getValue_array,st.prototype._getValue_arrayElement,st.prototype._getValue_toArray];st.prototype.SetterByBindingTypeAndVersioning=[[st.prototype._setValue_direct,st.prototype._setValue_direct_setNeedsUpdate,st.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[st.prototype._setValue_array,st.prototype._setValue_array_setNeedsUpdate,st.prototype._setValue_array_setMatrixWorldNeedsUpdate],[st.prototype._setValue_arrayElement,st.prototype._setValue_arrayElement_setNeedsUpdate,st.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[st.prototype._setValue_fromArray,st.prototype._setValue_fromArray_setNeedsUpdate,st.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class vc{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Xe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Xe(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class q0 extends gs{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}}function bu(i,e,t,n){const s=j0(n);switch(t){case tf:return i*e;case Ea:return i*e/s.components*s.byteLength;case Yc:return i*e/s.components*s.byteLength;case sf:return i*e*2/s.components*s.byteLength;case Kc:return i*e*2/s.components*s.byteLength;case nf:return i*e*3/s.components*s.byteLength;case Qt:return i*e*4/s.components*s.byteLength;case $c:return i*e*4/s.components*s.byteLength;case Yo:case Ko:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case $o:case Zo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Hl:case Gl:return Math.max(i,16)*Math.max(e,8)/4;case zl:case Vl:return Math.max(i,8)*Math.max(e,8)/2;case Wl:case Xl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ql:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case jl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Yl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Kl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case $l:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Zl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Jl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ql:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ec:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case tc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case nc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ic:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case sc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case rc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case oc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ac:case lc:case cc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case hc:case uc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case dc:case fc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function j0(i){switch(i){case xn:case Zd:return{byteLength:1,components:1};case Yr:case Jd:case Yi:return{byteLength:2,components:1};case qc:case jc:return{byteLength:2,components:4};case qi:case Xc:case Pn:return{byteLength:4,components:1};case Qd:case ef:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wc);function Rf(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Y0(i){const e=new WeakMap;function t(a,l){const c=a.array,u=a.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){const u=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,u);else{h.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<h.length;f++){const g=h[d],_=h[f];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++d,h[d]=_)}h.length=d+1;for(let f=0,g=h.length;f<g;f++){const _=h[f];i.bufferSubData(c,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var K0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,$0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Z0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,J0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Q0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,eg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,tg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ng=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ig=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,sg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,og=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ag=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,lg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,cg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,hg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,ug=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,dg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,fg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,pg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,mg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,gg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,_g=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,vg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,xg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,yg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Mg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Eg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Tg="gl_FragColor = linearToOutputTexel( gl_FragColor );",wg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ag=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Rg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Cg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Lg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Pg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Dg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ig=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ug=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ng=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Fg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Og=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,kg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,zg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Hg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Vg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Wg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Xg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,qg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,jg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Yg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Kg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,$g=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Jg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,t_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,n_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,i_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,s_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,r_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,o_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,a_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,l_=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,c_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,h_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,u_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,f_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,p_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,m_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,g_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,__=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,v_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,x_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,y_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,M_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,b_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,S_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,E_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,T_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,w_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,A_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,R_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,C_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,L_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,P_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,D_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,I_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,U_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,N_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,F_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,O_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,k_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,B_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,z_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,H_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,V_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,G_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,W_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,X_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,q_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,j_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Y_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,K_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Z_=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,J_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ev=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,tv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,nv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,iv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ov=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,av=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,lv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,cv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,uv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,fv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,mv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,gv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_v=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Mv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Sv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ev=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,wv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Av=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,He={alphahash_fragment:K0,alphahash_pars_fragment:$0,alphamap_fragment:Z0,alphamap_pars_fragment:J0,alphatest_fragment:Q0,alphatest_pars_fragment:eg,aomap_fragment:tg,aomap_pars_fragment:ng,batching_pars_vertex:ig,batching_vertex:sg,begin_vertex:rg,beginnormal_vertex:og,bsdfs:ag,iridescence_fragment:lg,bumpmap_pars_fragment:cg,clipping_planes_fragment:hg,clipping_planes_pars_fragment:ug,clipping_planes_pars_vertex:dg,clipping_planes_vertex:fg,color_fragment:pg,color_pars_fragment:mg,color_pars_vertex:gg,color_vertex:_g,common:vg,cube_uv_reflection_fragment:xg,defaultnormal_vertex:yg,displacementmap_pars_vertex:Mg,displacementmap_vertex:bg,emissivemap_fragment:Sg,emissivemap_pars_fragment:Eg,colorspace_fragment:Tg,colorspace_pars_fragment:wg,envmap_fragment:Ag,envmap_common_pars_fragment:Rg,envmap_pars_fragment:Cg,envmap_pars_vertex:Lg,envmap_physical_pars_fragment:Hg,envmap_vertex:Pg,fog_vertex:Dg,fog_pars_vertex:Ig,fog_fragment:Ug,fog_pars_fragment:Ng,gradientmap_pars_fragment:Fg,lightmap_pars_fragment:Og,lights_lambert_fragment:kg,lights_lambert_pars_fragment:Bg,lights_pars_begin:zg,lights_toon_fragment:Vg,lights_toon_pars_fragment:Gg,lights_phong_fragment:Wg,lights_phong_pars_fragment:Xg,lights_physical_fragment:qg,lights_physical_pars_fragment:jg,lights_fragment_begin:Yg,lights_fragment_maps:Kg,lights_fragment_end:$g,logdepthbuf_fragment:Zg,logdepthbuf_pars_fragment:Jg,logdepthbuf_pars_vertex:Qg,logdepthbuf_vertex:e_,map_fragment:t_,map_pars_fragment:n_,map_particle_fragment:i_,map_particle_pars_fragment:s_,metalnessmap_fragment:r_,metalnessmap_pars_fragment:o_,morphinstance_vertex:a_,morphcolor_vertex:l_,morphnormal_vertex:c_,morphtarget_pars_vertex:h_,morphtarget_vertex:u_,normal_fragment_begin:d_,normal_fragment_maps:f_,normal_pars_fragment:p_,normal_pars_vertex:m_,normal_vertex:g_,normalmap_pars_fragment:__,clearcoat_normal_fragment_begin:v_,clearcoat_normal_fragment_maps:x_,clearcoat_pars_fragment:y_,iridescence_pars_fragment:M_,opaque_fragment:b_,packing:S_,premultiplied_alpha_fragment:E_,project_vertex:T_,dithering_fragment:w_,dithering_pars_fragment:A_,roughnessmap_fragment:R_,roughnessmap_pars_fragment:C_,shadowmap_pars_fragment:L_,shadowmap_pars_vertex:P_,shadowmap_vertex:D_,shadowmask_pars_fragment:I_,skinbase_vertex:U_,skinning_pars_vertex:N_,skinning_vertex:F_,skinnormal_vertex:O_,specularmap_fragment:k_,specularmap_pars_fragment:B_,tonemapping_fragment:z_,tonemapping_pars_fragment:H_,transmission_fragment:V_,transmission_pars_fragment:G_,uv_pars_fragment:W_,uv_pars_vertex:X_,uv_vertex:q_,worldpos_vertex:j_,background_vert:Y_,background_frag:K_,backgroundCube_vert:$_,backgroundCube_frag:Z_,cube_vert:J_,cube_frag:Q_,depth_vert:ev,depth_frag:tv,distanceRGBA_vert:nv,distanceRGBA_frag:iv,equirect_vert:sv,equirect_frag:rv,linedashed_vert:ov,linedashed_frag:av,meshbasic_vert:lv,meshbasic_frag:cv,meshlambert_vert:hv,meshlambert_frag:uv,meshmatcap_vert:dv,meshmatcap_frag:fv,meshnormal_vert:pv,meshnormal_frag:mv,meshphong_vert:gv,meshphong_frag:_v,meshphysical_vert:vv,meshphysical_frag:xv,meshtoon_vert:yv,meshtoon_frag:Mv,points_vert:bv,points_frag:Sv,shadow_vert:Ev,shadow_frag:Tv,sprite_vert:wv,sprite_frag:Av},ae={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ve},alphaMap:{value:null},alphaMapTransform:{value:new Ve},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ve}},envmap:{envMap:{value:null},envMapRotation:{value:new Ve},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ve}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ve}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ve},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ve},normalScale:{value:new Pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ve},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ve}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ve}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ve}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ve},alphaTest:{value:0},uvTransform:{value:new Ve}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new Pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ve},alphaMap:{value:null},alphaMapTransform:{value:new Ve},alphaTest:{value:0}}},Hn={basic:{uniforms:qt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.fog]),vertexShader:He.meshbasic_vert,fragmentShader:He.meshbasic_frag},lambert:{uniforms:qt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new Ce(0)}}]),vertexShader:He.meshlambert_vert,fragmentShader:He.meshlambert_frag},phong:{uniforms:qt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30}}]),vertexShader:He.meshphong_vert,fragmentShader:He.meshphong_frag},standard:{uniforms:qt([ae.common,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.roughnessmap,ae.metalnessmap,ae.fog,ae.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag},toon:{uniforms:qt([ae.common,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.gradientmap,ae.fog,ae.lights,{emissive:{value:new Ce(0)}}]),vertexShader:He.meshtoon_vert,fragmentShader:He.meshtoon_frag},matcap:{uniforms:qt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,{matcap:{value:null}}]),vertexShader:He.meshmatcap_vert,fragmentShader:He.meshmatcap_frag},points:{uniforms:qt([ae.points,ae.fog]),vertexShader:He.points_vert,fragmentShader:He.points_frag},dashed:{uniforms:qt([ae.common,ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:He.linedashed_vert,fragmentShader:He.linedashed_frag},depth:{uniforms:qt([ae.common,ae.displacementmap]),vertexShader:He.depth_vert,fragmentShader:He.depth_frag},normal:{uniforms:qt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,{opacity:{value:1}}]),vertexShader:He.meshnormal_vert,fragmentShader:He.meshnormal_frag},sprite:{uniforms:qt([ae.sprite,ae.fog]),vertexShader:He.sprite_vert,fragmentShader:He.sprite_frag},background:{uniforms:{uvTransform:{value:new Ve},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:He.background_vert,fragmentShader:He.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ve}},vertexShader:He.backgroundCube_vert,fragmentShader:He.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:He.cube_vert,fragmentShader:He.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:He.equirect_vert,fragmentShader:He.equirect_frag},distanceRGBA:{uniforms:qt([ae.common,ae.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:He.distanceRGBA_vert,fragmentShader:He.distanceRGBA_frag},shadow:{uniforms:qt([ae.lights,ae.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:He.shadow_vert,fragmentShader:He.shadow_frag}};Hn.physical={uniforms:qt([Hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ve},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ve},clearcoatNormalScale:{value:new Pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ve},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ve},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ve},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ve},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ve},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ve},transmissionSamplerSize:{value:new Pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ve},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ve},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ve},anisotropyVector:{value:new Pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ve}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag};const Oo={r:0,b:0,g:0},ts=new Nn,Rv=new Fe;function Cv(i,e,t,n,s,r,o){const a=new Ce(0);let l=r===!0?0:1,c,u,h=null,d=0,f=null;function g(M){let v=M.isScene===!0?M.background:null;return v&&v.isTexture&&(v=(M.backgroundBlurriness>0?t:e).get(v)),v}function _(M){let v=!1;const A=g(M);A===null?p(a,l):A&&A.isColor&&(p(A,1),v=!0);const w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,o):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(M,v){const A=g(v);A&&(A.isCubeTexture||A.mapping===Sa)?(u===void 0&&(u=new yt(new cr(1,1,1),new yn({name:"BackgroundCubeMaterial",uniforms:tr(Hn.backgroundCube.uniforms),vertexShader:Hn.backgroundCube.vertexShader,fragmentShader:Hn.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(w,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),ts.copy(v.backgroundRotation),ts.x*=-1,ts.y*=-1,ts.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),u.material.uniforms.envMap.value=A,u.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Rv.makeRotationFromEuler(ts)),u.material.toneMapped=Ze.getTransfer(A.colorSpace)!==ct,(h!==A||d!==A.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=A,d=A.version,f=i.toneMapping),u.layers.enableAll(),M.unshift(u,u.geometry,u.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new yt(new oo(2,2),new yn({name:"BackgroundMaterial",uniforms:tr(Hn.background.uniforms),vertexShader:Hn.background.vertexShader,fragmentShader:Hn.background.fragmentShader,side:mi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=Ze.getTransfer(A.colorSpace)!==ct,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(h!==A||d!==A.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=A,d=A.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function p(M,v){M.getRGB(Oo,ff(i)),n.buffers.color.setClear(Oo.r,Oo.g,Oo.b,v,o)}function y(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,v=1){a.set(M),l=v,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,p(a,l)},render:_,addToRenderList:m,dispose:y}}function Lv(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(b,P,O,H,W){let j=!1;const X=h(H,O,P);r!==X&&(r=X,c(r.object)),j=f(b,H,O,W),j&&g(b,H,O,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(j||o)&&(o=!1,v(b,P,O,H),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return i.createVertexArray()}function c(b){return i.bindVertexArray(b)}function u(b){return i.deleteVertexArray(b)}function h(b,P,O){const H=O.wireframe===!0;let W=n[b.id];W===void 0&&(W={},n[b.id]=W);let j=W[P.id];j===void 0&&(j={},W[P.id]=j);let X=j[H];return X===void 0&&(X=d(l()),j[H]=X),X}function d(b){const P=[],O=[],H=[];for(let W=0;W<t;W++)P[W]=0,O[W]=0,H[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:O,attributeDivisors:H,object:b,attributes:{},index:null}}function f(b,P,O,H){const W=r.attributes,j=P.attributes;let X=0;const ie=O.getAttributes();for(const V in ie)if(ie[V].location>=0){const de=W[V];let Te=j[V];if(Te===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(Te=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(Te=b.instanceColor)),de===void 0||de.attribute!==Te||Te&&de.data!==Te.data)return!0;X++}return r.attributesNum!==X||r.index!==H}function g(b,P,O,H){const W={},j=P.attributes;let X=0;const ie=O.getAttributes();for(const V in ie)if(ie[V].location>=0){let de=j[V];de===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(de=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(de=b.instanceColor));const Te={};Te.attribute=de,de&&de.data&&(Te.data=de.data),W[V]=Te,X++}r.attributes=W,r.attributesNum=X,r.index=H}function _(){const b=r.newAttributes;for(let P=0,O=b.length;P<O;P++)b[P]=0}function m(b){p(b,0)}function p(b,P){const O=r.newAttributes,H=r.enabledAttributes,W=r.attributeDivisors;O[b]=1,H[b]===0&&(i.enableVertexAttribArray(b),H[b]=1),W[b]!==P&&(i.vertexAttribDivisor(b,P),W[b]=P)}function y(){const b=r.newAttributes,P=r.enabledAttributes;for(let O=0,H=P.length;O<H;O++)P[O]!==b[O]&&(i.disableVertexAttribArray(O),P[O]=0)}function M(b,P,O,H,W,j,X){X===!0?i.vertexAttribIPointer(b,P,O,W,j):i.vertexAttribPointer(b,P,O,H,W,j)}function v(b,P,O,H){_();const W=H.attributes,j=O.getAttributes(),X=P.defaultAttributeValues;for(const ie in j){const V=j[ie];if(V.location>=0){let oe=W[ie];if(oe===void 0&&(ie==="instanceMatrix"&&b.instanceMatrix&&(oe=b.instanceMatrix),ie==="instanceColor"&&b.instanceColor&&(oe=b.instanceColor)),oe!==void 0){const de=oe.normalized,Te=oe.itemSize,ke=e.get(oe);if(ke===void 0)continue;const nt=ke.buffer,rt=ke.type,$e=ke.bytesPerElement,q=rt===i.INT||rt===i.UNSIGNED_INT||oe.gpuType===Xc;if(oe.isInterleavedBufferAttribute){const K=oe.data,fe=K.stride,Ae=oe.offset;if(K.isInstancedInterleavedBuffer){for(let Se=0;Se<V.locationSize;Se++)p(V.location+Se,K.meshPerAttribute);b.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Se=0;Se<V.locationSize;Se++)m(V.location+Se);i.bindBuffer(i.ARRAY_BUFFER,nt);for(let Se=0;Se<V.locationSize;Se++)M(V.location+Se,Te/V.locationSize,rt,de,fe*$e,(Ae+Te/V.locationSize*Se)*$e,q)}else{if(oe.isInstancedBufferAttribute){for(let K=0;K<V.locationSize;K++)p(V.location+K,oe.meshPerAttribute);b.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let K=0;K<V.locationSize;K++)m(V.location+K);i.bindBuffer(i.ARRAY_BUFFER,nt);for(let K=0;K<V.locationSize;K++)M(V.location+K,Te/V.locationSize,rt,de,Te*$e,Te/V.locationSize*K*$e,q)}}else if(X!==void 0){const de=X[ie];if(de!==void 0)switch(de.length){case 2:i.vertexAttrib2fv(V.location,de);break;case 3:i.vertexAttrib3fv(V.location,de);break;case 4:i.vertexAttrib4fv(V.location,de);break;default:i.vertexAttrib1fv(V.location,de)}}}}y()}function A(){C();for(const b in n){const P=n[b];for(const O in P){const H=P[O];for(const W in H)u(H[W].object),delete H[W];delete P[O]}delete n[b]}}function w(b){if(n[b.id]===void 0)return;const P=n[b.id];for(const O in P){const H=P[O];for(const W in H)u(H[W].object),delete H[W];delete P[O]}delete n[b.id]}function T(b){for(const P in n){const O=n[P];if(O[b.id]===void 0)continue;const H=O[b.id];for(const W in H)u(H[W].object),delete H[W];delete O[b.id]}}function C(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:E,dispose:A,releaseStatesOfGeometry:w,releaseStatesOfProgram:T,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function Pv(i,e,t){let n;function s(c){n=c}function r(c,u){i.drawArrays(n,c,u),t.update(u,n,1)}function o(c,u,h){h!==0&&(i.drawArraysInstanced(n,c,u,h),t.update(u,n,h))}function a(c,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,h);let f=0;for(let g=0;g<h;g++)f+=u[g];t.update(f,n,1)}function l(c,u,h,d){if(h===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],u[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,u,0,d,0,h);let g=0;for(let _=0;_<h;_++)g+=u[_]*d[_];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Dv(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const T=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==Qt&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const C=T===Yi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==xn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Pn&&!C)}function l(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=g>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,vertexTextures:A,maxSamples:w}}function Iv(i){const e=this;let t=null,n=0,s=!1,r=!1;const o=new ai,a=new Ve,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){const g=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=i.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):c();else{const y=r?0:n,M=y*4;let v=p.clippingState||null;l.value=v,v=u(g,d,M,f);for(let A=0;A!==M;++A)v[A]=t[A];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,g){const _=h!==null?h.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=f+_*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,v=f;M!==_;++M,v+=4)o.copy(h[M]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function Uv(i){let e=new WeakMap;function t(o,a){return a===kl?o.mapping=Js:a===Bl&&(o.mapping=Qs),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===kl||a===Bl)if(e.has(o)){const l=e.get(o).texture;return t(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new vf(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Xs=4,Su=[.125,.215,.35,.446,.526,.582],us=20,dl=new Ra,Eu=new Ce;let fl=null,pl=0,ml=0,gl=!1;const ls=(1+Math.sqrt(5))/2,Is=1/ls,Tu=[new D(-ls,Is,0),new D(ls,Is,0),new D(-Is,0,ls),new D(Is,0,ls),new D(0,ls,-Is),new D(0,ls,Is),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],Nv=new D;class xc{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:o=256,position:a=Nv}=r;fl=this._renderer.getRenderTarget(),pl=this._renderer.getActiveCubeFace(),ml=this._renderer.getActiveMipmapLevel(),gl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ru(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Au(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(fl,pl,ml),this._renderer.xr.enabled=gl,e.scissorTest=!1,ko(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Js||e.mapping===Qs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),fl=this._renderer.getRenderTarget(),pl=this._renderer.getActiveCubeFace(),ml=this._renderer.getActiveMipmapLevel(),gl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Ot,minFilter:Ot,generateMipmaps:!1,type:Yi,format:Qt,colorSpace:Kt,depthBuffer:!1},s=wu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=wu(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Fv(r)),this._blurMaterial=Ov(r,e,t)}return s}_compileMaterial(e){const t=new yt(this._lodPlanes[0],e);this._renderer.compile(t,dl)}_sceneToCubeUV(e,t,n,s,r){const l=new zt(90,1,t,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Eu),h.toneMapping=Hi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));const _=new _n({name:"PMREM.Background",side:en,depthWrite:!1,depthTest:!1}),m=new yt(new cr,_);let p=!1;const y=e.background;y?y.isColor&&(_.color.copy(y),e.background=null,p=!0):(_.color.copy(Eu),p=!0);for(let M=0;M<6;M++){const v=M%3;v===0?(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[M],r.y,r.z)):v===1?(l.up.set(0,0,c[M]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[M],r.z)):(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[M]));const A=this._cubeSize;ko(s,v*A,M>2?A:0,A,A),h.setRenderTarget(s),p&&h.render(m,l),h.render(e,l)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=d,e.background=y}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Js||e.mapping===Qs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ru()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Au());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new yt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const l=this._cubeSize;ko(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,dl)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Tu[(s-r-1)%Tu.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,h=new yt(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*us-1),_=r/g,m=isFinite(r)?1+Math.floor(u*_):us;m>us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${us}`);const p=[];let y=0;for(let T=0;T<us;++T){const C=T/_,E=Math.exp(-C*C/2);p.push(E),T===0?y+=E:T<m&&(y+=2*E)}for(let T=0;T<p.length;T++)p[T]=p[T]/y;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-n;const v=this._sizeLods[s],A=3*v*(s>M-Xs?s-M+Xs:0),w=4*(this._cubeSize-v);ko(t,A,w,3*v,2*v),l.setRenderTarget(t),l.render(h,dl)}}function Fv(i){const e=[],t=[],n=[];let s=i;const r=i-Xs+1+Su.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);t.push(a);let l=1/a;o>i-Xs?l=Su[o-i+Xs-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),u=-c,h=1+c,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,g=6,_=3,m=2,p=1,y=new Float32Array(_*g*f),M=new Float32Array(m*g*f),v=new Float32Array(p*g*f);for(let w=0;w<f;w++){const T=w%3*2/3-1,C=w>2?0:-1,E=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];y.set(E,_*g*w),M.set(d,m*g*w);const b=[w,w,w,w,w,w];v.set(b,p*g*w)}const A=new tn;A.setAttribute("position",new wt(y,_)),A.setAttribute("uv",new wt(M,m)),A.setAttribute("faceIndex",new wt(v,p)),e.push(A),s>Xs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function wu(i,e,t){const n=new qn(i,e,t);return n.texture.mapping=Sa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ko(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Ov(i,e,t){const n=new Float32Array(us),s=new D(0,1,0);return new yn({name:"SphericalGaussianBlur",defines:{n:us,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:hh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function Au(){return new yn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:hh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function Ru(){return new yn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:hh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function hh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function kv(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===kl||l===Bl,u=l===Js||l===Qs;if(c||u){let h=e.get(a);const d=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new xc(i)),h=c?t.fromEquirectangular(a,h):t.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),h.texture;if(h!==void 0)return h.texture;{const f=a.image;return c&&f&&f.height>0||u&&f&&s(f)?(t===null&&(t=new xc(i)),h=c?t.fromEquirectangular(a):t.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let l=0;const c=6;for(let u=0;u<c;u++)a[u]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Bv(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&no("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function zv(i,e,t,n){const s={},r=new WeakMap;function o(h){const d=h.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",o),delete s[d.id];const f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(h,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,t.memory.geometries++),d}function l(h){const d=h.attributes;for(const f in d)e.update(d[f],i.ARRAY_BUFFER)}function c(h){const d=[],f=h.index,g=h.attributes.position;let _=0;if(f!==null){const y=f.array;_=f.version;for(let M=0,v=y.length;M<v;M+=3){const A=y[M+0],w=y[M+1],T=y[M+2];d.push(A,w,w,T,T,A)}}else if(g!==void 0){const y=g.array;_=g.version;for(let M=0,v=y.length/3-1;M<v;M+=3){const A=M+0,w=M+1,T=M+2;d.push(A,w,w,T,T,A)}}else return;const m=new(af(d)?df:uf)(d,1);m.version=_;const p=r.get(h);p&&e.remove(p),r.set(h,m)}function u(h){const d=r.get(h);if(d){const f=h.index;f!==null&&d.version<f.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:u}}function Hv(i,e,t){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*o),t.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*o,g),t.update(f,n,g))}function u(d,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];t.update(m,n,1)}function h(d,f,g,_){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/o,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,g);let p=0;for(let y=0;y<g;y++)p+=f[y]*_[y];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function Vv(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Gv(i,e,t){const n=new WeakMap,s=new ze;function r(o,a,l){const c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0;let d=n.get(a);if(d===void 0||d.count!==h){let E=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();const f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let M=0;f===!0&&(M=1),g===!0&&(M=2),_===!0&&(M=3);let v=a.attributes.position.count*M,A=1;v>e.maxTextureSize&&(A=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);const w=new Float32Array(v*A*4*h),T=new lf(w,v,A,h);T.type=Pn,T.needsUpdate=!0;const C=M*4;for(let b=0;b<h;b++){const P=m[b],O=p[b],H=y[b],W=v*A*4*b;for(let j=0;j<P.count;j++){const X=j*C;f===!0&&(s.fromBufferAttribute(P,j),w[W+X+0]=s.x,w[W+X+1]=s.y,w[W+X+2]=s.z,w[W+X+3]=0),g===!0&&(s.fromBufferAttribute(O,j),w[W+X+4]=s.x,w[W+X+5]=s.y,w[W+X+6]=s.z,w[W+X+7]=0),_===!0&&(s.fromBufferAttribute(H,j),w[W+X+8]=s.x,w[W+X+9]=s.y,w[W+X+10]=s.z,w[W+X+11]=H.itemSize===4?s.w:1)}}d={count:h,texture:T,size:new Pe(v,A)},n.set(a,d),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];const g=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Wv(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,u=l.geometry,h=e.get(l,u);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return h}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}const Cf=new Lt,Cu=new rh(1,1),Lf=new lf,Pf=new Bm,Df=new _f,Lu=[],Pu=[],Du=new Float32Array(16),Iu=new Float32Array(9),Uu=new Float32Array(4);function fr(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Lu[s];if(r===void 0&&(r=new Float32Array(s),Lu[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Pt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Dt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ca(i,e){let t=Pu[e];t===void 0&&(t=new Int32Array(e),Pu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Xv(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function qv(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;i.uniform2fv(this.addr,e),Dt(t,e)}}function jv(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Pt(t,e))return;i.uniform3fv(this.addr,e),Dt(t,e)}}function Yv(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;i.uniform4fv(this.addr,e),Dt(t,e)}}function Kv(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Pt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Dt(t,e)}else{if(Pt(t,n))return;Uu.set(n),i.uniformMatrix2fv(this.addr,!1,Uu),Dt(t,n)}}function $v(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Pt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Dt(t,e)}else{if(Pt(t,n))return;Iu.set(n),i.uniformMatrix3fv(this.addr,!1,Iu),Dt(t,n)}}function Zv(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Pt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Dt(t,e)}else{if(Pt(t,n))return;Du.set(n),i.uniformMatrix4fv(this.addr,!1,Du),Dt(t,n)}}function Jv(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Qv(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;i.uniform2iv(this.addr,e),Dt(t,e)}}function e1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Pt(t,e))return;i.uniform3iv(this.addr,e),Dt(t,e)}}function t1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;i.uniform4iv(this.addr,e),Dt(t,e)}}function n1(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function i1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;i.uniform2uiv(this.addr,e),Dt(t,e)}}function s1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Pt(t,e))return;i.uniform3uiv(this.addr,e),Dt(t,e)}}function r1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;i.uniform4uiv(this.addr,e),Dt(t,e)}}function o1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Cu.compareFunction=Zc,r=Cu):r=Cf,t.setTexture2D(e||r,s)}function a1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Pf,s)}function l1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Df,s)}function c1(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Lf,s)}function h1(i){switch(i){case 5126:return Xv;case 35664:return qv;case 35665:return jv;case 35666:return Yv;case 35674:return Kv;case 35675:return $v;case 35676:return Zv;case 5124:case 35670:return Jv;case 35667:case 35671:return Qv;case 35668:case 35672:return e1;case 35669:case 35673:return t1;case 5125:return n1;case 36294:return i1;case 36295:return s1;case 36296:return r1;case 35678:case 36198:case 36298:case 36306:case 35682:return o1;case 35679:case 36299:case 36307:return a1;case 35680:case 36300:case 36308:case 36293:return l1;case 36289:case 36303:case 36311:case 36292:return c1}}function u1(i,e){i.uniform1fv(this.addr,e)}function d1(i,e){const t=fr(e,this.size,2);i.uniform2fv(this.addr,t)}function f1(i,e){const t=fr(e,this.size,3);i.uniform3fv(this.addr,t)}function p1(i,e){const t=fr(e,this.size,4);i.uniform4fv(this.addr,t)}function m1(i,e){const t=fr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function g1(i,e){const t=fr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function _1(i,e){const t=fr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function v1(i,e){i.uniform1iv(this.addr,e)}function x1(i,e){i.uniform2iv(this.addr,e)}function y1(i,e){i.uniform3iv(this.addr,e)}function M1(i,e){i.uniform4iv(this.addr,e)}function b1(i,e){i.uniform1uiv(this.addr,e)}function S1(i,e){i.uniform2uiv(this.addr,e)}function E1(i,e){i.uniform3uiv(this.addr,e)}function T1(i,e){i.uniform4uiv(this.addr,e)}function w1(i,e,t){const n=this.cache,s=e.length,r=Ca(t,s);Pt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Cf,r[o])}function A1(i,e,t){const n=this.cache,s=e.length,r=Ca(t,s);Pt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Pf,r[o])}function R1(i,e,t){const n=this.cache,s=e.length,r=Ca(t,s);Pt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Df,r[o])}function C1(i,e,t){const n=this.cache,s=e.length,r=Ca(t,s);Pt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Lf,r[o])}function L1(i){switch(i){case 5126:return u1;case 35664:return d1;case 35665:return f1;case 35666:return p1;case 35674:return m1;case 35675:return g1;case 35676:return _1;case 5124:case 35670:return v1;case 35667:case 35671:return x1;case 35668:case 35672:return y1;case 35669:case 35673:return M1;case 5125:return b1;case 36294:return S1;case 36295:return E1;case 36296:return T1;case 35678:case 36198:case 36298:case 36306:case 35682:return w1;case 35679:case 36299:case 36307:return A1;case 35680:case 36300:case 36308:case 36293:return R1;case 36289:case 36303:case 36311:case 36292:return C1}}class P1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=h1(t.type)}}class D1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=L1(t.type)}}class I1{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(e,t[a.id],n)}}}const _l=/(\w+)(\])?(\[|\.)?/g;function Nu(i,e){i.seq.push(e),i.map[e.id]=e}function U1(i,e,t){const n=i.name,s=n.length;for(_l.lastIndex=0;;){const r=_l.exec(n),o=_l.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Nu(t,c===void 0?new P1(a,i,e):new D1(a,i,e));break}else{let h=t.map[a];h===void 0&&(h=new I1(a),Nu(t,h)),t=h}}}class Jo{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);U1(r,o,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){const a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&n.push(o)}return n}}function Fu(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const N1=37297;let F1=0;function O1(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}const Ou=new Ve;function k1(i){Ze._getMatrix(Ou,Ze.workingColorSpace,i);const e=`mat3( ${Ou.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(i)){case ra:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ku(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+O1(i.getShaderSource(e),a)}else return r}function B1(i,e){const t=k1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function z1(i,e){let t;switch(e){case Zp:t="Linear";break;case Jp:t="Reinhard";break;case Qp:t="Cineon";break;case Yd:t="ACESFilmic";break;case tm:t="AgX";break;case nm:t="Neutral";break;case em:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Bo=new D;function H1(){Ze.getLuminanceCoefficients(Bo);const i=Bo.x.toFixed(4),e=Bo.y.toFixed(4),t=Bo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function V1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Lr).join(`
`)}function G1(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function W1(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Lr(i){return i!==""}function Bu(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function zu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const X1=/^[ \t]*#include +<([\w\d./]+)>/gm;function yc(i){return i.replace(X1,j1)}const q1=new Map;function j1(i,e){let t=He[e];if(t===void 0){const n=q1.get(e);if(n!==void 0)t=He[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return yc(t)}const Y1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hu(i){return i.replace(Y1,K1)}function K1(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Vu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function $1(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Gd?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ip?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ri&&(e="SHADOWMAP_TYPE_VSM"),e}function Z1(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Js:case Qs:e="ENVMAP_TYPE_CUBE";break;case Sa:e="ENVMAP_TYPE_CUBE_UV";break}return e}function J1(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Qs&&(e="ENVMAP_MODE_REFRACTION"),e}function Q1(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case jd:e="ENVMAP_BLENDING_MULTIPLY";break;case Kp:e="ENVMAP_BLENDING_MIX";break;case $p:e="ENVMAP_BLENDING_ADD";break}return e}function ex(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function tx(i,e,t,n){const s=i.getContext(),r=t.defines;let o=t.vertexShader,a=t.fragmentShader;const l=$1(t),c=Z1(t),u=J1(t),h=Q1(t),d=ex(t),f=V1(t),g=G1(r),_=s.createProgram();let m,p,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Lr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Lr).join(`
`),p.length>0&&(p+=`
`)):(m=[Vu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Lr).join(`
`),p=[Vu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Hi?"#define TONE_MAPPING":"",t.toneMapping!==Hi?He.tonemapping_pars_fragment:"",t.toneMapping!==Hi?z1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",He.colorspace_pars_fragment,B1("linearToOutputTexel",t.outputColorSpace),H1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Lr).join(`
`)),o=yc(o),o=Bu(o,t),o=zu(o,t),a=yc(a),a=Bu(a,t),a=zu(a,t),o=Hu(o),a=Hu(a),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Bh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Bh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=y+m+o,v=y+p+a,A=Fu(s,s.VERTEX_SHADER,M),w=Fu(s,s.FRAGMENT_SHADER,v);s.attachShader(_,A),s.attachShader(_,w),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function T(P){if(i.debug.checkShaderErrors){const O=s.getProgramInfoLog(_)||"",H=s.getShaderInfoLog(A)||"",W=s.getShaderInfoLog(w)||"",j=O.trim(),X=H.trim(),ie=W.trim();let V=!0,oe=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,A,w);else{const de=ku(s,A,"vertex"),Te=ku(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+j+`
`+de+`
`+Te)}else j!==""?console.warn("THREE.WebGLProgram: Program Info Log:",j):(X===""||ie==="")&&(oe=!1);oe&&(P.diagnostics={runnable:V,programLog:j,vertexShader:{log:X,prefix:m},fragmentShader:{log:ie,prefix:p}})}s.deleteShader(A),s.deleteShader(w),C=new Jo(s,_),E=W1(s,_)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let E;this.getAttributes=function(){return E===void 0&&T(this),E};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(_,N1)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=F1++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=A,this.fragmentShader=w,this}let nx=0;class ix{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new sx(e),t.set(e,n)),n}}class sx{constructor(e){this.id=nx++,this.code=e,this.usedTimes=0}}function rx(i,e,t,n,s,r,o){const a=new cf,l=new ix,c=new Set,u=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(E){return c.add(E),E===0?"uv":`uv${E}`}function m(E,b,P,O,H){const W=O.fog,j=H.geometry,X=E.isMeshStandardMaterial?O.environment:null,ie=(E.isMeshStandardMaterial?t:e).get(E.envMap||X),V=ie&&ie.mapping===Sa?ie.image.height:null,oe=g[E.type];E.precision!==null&&(f=s.getMaxPrecision(E.precision),f!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",f,"instead."));const de=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,Te=de!==void 0?de.length:0;let ke=0;j.morphAttributes.position!==void 0&&(ke=1),j.morphAttributes.normal!==void 0&&(ke=2),j.morphAttributes.color!==void 0&&(ke=3);let nt,rt,$e,q;if(oe){const tt=Hn[oe];nt=tt.vertexShader,rt=tt.fragmentShader}else nt=E.vertexShader,rt=E.fragmentShader,l.update(E),$e=l.getVertexShaderID(E),q=l.getFragmentShaderID(E);const K=i.getRenderTarget(),fe=i.state.buffers.depth.getReversed(),Ae=H.isInstancedMesh===!0,Se=H.isBatchedMesh===!0,je=!!E.map,It=!!E.matcap,L=!!ie,ot=!!E.aoMap,Oe=!!E.lightMap,De=!!E.bumpMap,ge=!!E.normalMap,J=!!E.displacementMap,$=!!E.emissiveMap,be=!!E.metalnessMap,at=!!E.roughnessMap,Qe=E.anisotropy>0,R=E.clearcoat>0,x=E.dispersion>0,F=E.iridescence>0,G=E.sheen>0,Z=E.transmission>0,z=Qe&&!!E.anisotropyMap,Ee=R&&!!E.clearcoatMap,se=R&&!!E.clearcoatNormalMap,xe=R&&!!E.clearcoatRoughnessMap,_e=F&&!!E.iridescenceMap,Q=F&&!!E.iridescenceThicknessMap,ce=G&&!!E.sheenColorMap,Ue=G&&!!E.sheenRoughnessMap,we=!!E.specularMap,he=!!E.specularColorMap,Ge=!!E.specularIntensityMap,I=Z&&!!E.transmissionMap,ne=Z&&!!E.thicknessMap,re=!!E.gradientMap,me=!!E.alphaMap,ee=E.alphaTest>0,Y=!!E.alphaHash,ye=!!E.extensions;let Be=Hi;E.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Be=i.toneMapping);const dt={shaderID:oe,shaderType:E.type,shaderName:E.name,vertexShader:nt,fragmentShader:rt,defines:E.defines,customVertexShaderID:$e,customFragmentShaderID:q,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:f,batching:Se,batchingColor:Se&&H._colorsTexture!==null,instancing:Ae,instancingColor:Ae&&H.instanceColor!==null,instancingMorph:Ae&&H.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Kt,alphaToCoverage:!!E.alphaToCoverage,map:je,matcap:It,envMap:L,envMapMode:L&&ie.mapping,envMapCubeUVHeight:V,aoMap:ot,lightMap:Oe,bumpMap:De,normalMap:ge,displacementMap:d&&J,emissiveMap:$,normalMapObjectSpace:ge&&E.normalMapType===lm,normalMapTangentSpace:ge&&E.normalMapType===of,metalnessMap:be,roughnessMap:at,anisotropy:Qe,anisotropyMap:z,clearcoat:R,clearcoatMap:Ee,clearcoatNormalMap:se,clearcoatRoughnessMap:xe,dispersion:x,iridescence:F,iridescenceMap:_e,iridescenceThicknessMap:Q,sheen:G,sheenColorMap:ce,sheenRoughnessMap:Ue,specularMap:we,specularColorMap:he,specularIntensityMap:Ge,transmission:Z,transmissionMap:I,thicknessMap:ne,gradientMap:re,opaque:E.transparent===!1&&E.blending===js&&E.alphaToCoverage===!1,alphaMap:me,alphaTest:ee,alphaHash:Y,combine:E.combine,mapUv:je&&_(E.map.channel),aoMapUv:ot&&_(E.aoMap.channel),lightMapUv:Oe&&_(E.lightMap.channel),bumpMapUv:De&&_(E.bumpMap.channel),normalMapUv:ge&&_(E.normalMap.channel),displacementMapUv:J&&_(E.displacementMap.channel),emissiveMapUv:$&&_(E.emissiveMap.channel),metalnessMapUv:be&&_(E.metalnessMap.channel),roughnessMapUv:at&&_(E.roughnessMap.channel),anisotropyMapUv:z&&_(E.anisotropyMap.channel),clearcoatMapUv:Ee&&_(E.clearcoatMap.channel),clearcoatNormalMapUv:se&&_(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:xe&&_(E.clearcoatRoughnessMap.channel),iridescenceMapUv:_e&&_(E.iridescenceMap.channel),iridescenceThicknessMapUv:Q&&_(E.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&_(E.sheenColorMap.channel),sheenRoughnessMapUv:Ue&&_(E.sheenRoughnessMap.channel),specularMapUv:we&&_(E.specularMap.channel),specularColorMapUv:he&&_(E.specularColorMap.channel),specularIntensityMapUv:Ge&&_(E.specularIntensityMap.channel),transmissionMapUv:I&&_(E.transmissionMap.channel),thicknessMapUv:ne&&_(E.thicknessMap.channel),alphaMapUv:me&&_(E.alphaMap.channel),vertexTangents:!!j.attributes.tangent&&(ge||Qe),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!j.attributes.uv&&(je||me),fog:!!W,useFog:E.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:E.flatShading===!0&&E.wireframe===!1,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:fe,skinning:H.isSkinnedMesh===!0,morphTargets:j.morphAttributes.position!==void 0,morphNormals:j.morphAttributes.normal!==void 0,morphColors:j.morphAttributes.color!==void 0,morphTargetsCount:Te,morphTextureStride:ke,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Be,decodeVideoTexture:je&&E.map.isVideoTexture===!0&&Ze.getTransfer(E.map.colorSpace)===ct,decodeVideoTextureEmissive:$&&E.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(E.emissiveMap.colorSpace)===ct,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===gn,flipSided:E.side===en,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:ye&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ye&&E.extensions.multiDraw===!0||Se)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return dt.vertexUv1s=c.has(1),dt.vertexUv2s=c.has(2),dt.vertexUv3s=c.has(3),c.clear(),dt}function p(E){const b=[];if(E.shaderID?b.push(E.shaderID):(b.push(E.customVertexShaderID),b.push(E.customFragmentShaderID)),E.defines!==void 0)for(const P in E.defines)b.push(P),b.push(E.defines[P]);return E.isRawShaderMaterial===!1&&(y(b,E),M(b,E),b.push(i.outputColorSpace)),b.push(E.customProgramCacheKey),b.join()}function y(E,b){E.push(b.precision),E.push(b.outputColorSpace),E.push(b.envMapMode),E.push(b.envMapCubeUVHeight),E.push(b.mapUv),E.push(b.alphaMapUv),E.push(b.lightMapUv),E.push(b.aoMapUv),E.push(b.bumpMapUv),E.push(b.normalMapUv),E.push(b.displacementMapUv),E.push(b.emissiveMapUv),E.push(b.metalnessMapUv),E.push(b.roughnessMapUv),E.push(b.anisotropyMapUv),E.push(b.clearcoatMapUv),E.push(b.clearcoatNormalMapUv),E.push(b.clearcoatRoughnessMapUv),E.push(b.iridescenceMapUv),E.push(b.iridescenceThicknessMapUv),E.push(b.sheenColorMapUv),E.push(b.sheenRoughnessMapUv),E.push(b.specularMapUv),E.push(b.specularColorMapUv),E.push(b.specularIntensityMapUv),E.push(b.transmissionMapUv),E.push(b.thicknessMapUv),E.push(b.combine),E.push(b.fogExp2),E.push(b.sizeAttenuation),E.push(b.morphTargetsCount),E.push(b.morphAttributeCount),E.push(b.numDirLights),E.push(b.numPointLights),E.push(b.numSpotLights),E.push(b.numSpotLightMaps),E.push(b.numHemiLights),E.push(b.numRectAreaLights),E.push(b.numDirLightShadows),E.push(b.numPointLightShadows),E.push(b.numSpotLightShadows),E.push(b.numSpotLightShadowsWithMaps),E.push(b.numLightProbes),E.push(b.shadowMapType),E.push(b.toneMapping),E.push(b.numClippingPlanes),E.push(b.numClipIntersection),E.push(b.depthPacking)}function M(E,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),b.gradientMap&&a.enable(22),E.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),E.push(a.mask)}function v(E){const b=g[E.type];let P;if(b){const O=Hn[b];P=pf.clone(O.uniforms)}else P=E.uniforms;return P}function A(E,b){let P;for(let O=0,H=u.length;O<H;O++){const W=u[O];if(W.cacheKey===b){P=W,++P.usedTimes;break}}return P===void 0&&(P=new tx(i,b,E,r),u.push(P)),P}function w(E){if(--E.usedTimes===0){const b=u.indexOf(E);u[b]=u[u.length-1],u.pop(),E.destroy()}}function T(E){l.remove(E)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:A,releaseProgram:w,releaseShaderCache:T,programs:u,dispose:C}}function ox(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function ax(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Gu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Wu(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(h,d,f,g,_,m){let p=i[e];return p===void 0?(p={id:h.id,object:h,geometry:d,material:f,groupOrder:g,renderOrder:h.renderOrder,z:_,group:m},i[e]=p):(p.id=h.id,p.object=h,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=_,p.group=m),e++,p}function a(h,d,f,g,_,m){const p=o(h,d,f,g,_,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function l(h,d,f,g,_,m){const p=o(h,d,f,g,_,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function c(h,d){t.length>1&&t.sort(h||ax),n.length>1&&n.sort(d||Gu),s.length>1&&s.sort(d||Gu)}function u(){for(let h=e,d=i.length;h<d;h++){const f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:u,sort:c}}function lx(){let i=new WeakMap;function e(n,s){const r=i.get(n);let o;return r===void 0?(o=new Wu,i.set(n,[o])):s>=r.length?(o=new Wu,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function cx(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Ce};break;case"SpotLight":t={position:new D,direction:new D,color:new Ce,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ce,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ce,groundColor:new Ce};break;case"RectAreaLight":t={color:new Ce,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function hx(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let ux=0;function dx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function fx(i){const e=new cx,t=hx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const s=new D,r=new Fe,o=new Fe;function a(c){let u=0,h=0,d=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let f=0,g=0,_=0,m=0,p=0,y=0,M=0,v=0,A=0,w=0,T=0;c.sort(dx);for(let E=0,b=c.length;E<b;E++){const P=c[E],O=P.color,H=P.intensity,W=P.distance,j=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=O.r*H,h+=O.g*H,d+=O.b*H;else if(P.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(P.sh.coefficients[X],H);T++}else if(P.isDirectionalLight){const X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const ie=P.shadow,V=t.get(P);V.shadowIntensity=ie.intensity,V.shadowBias=ie.bias,V.shadowNormalBias=ie.normalBias,V.shadowRadius=ie.radius,V.shadowMapSize=ie.mapSize,n.directionalShadow[f]=V,n.directionalShadowMap[f]=j,n.directionalShadowMatrix[f]=P.shadow.matrix,y++}n.directional[f]=X,f++}else if(P.isSpotLight){const X=e.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(O).multiplyScalar(H),X.distance=W,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,n.spot[_]=X;const ie=P.shadow;if(P.map&&(n.spotLightMap[A]=P.map,A++,ie.updateMatrices(P),P.castShadow&&w++),n.spotLightMatrix[_]=ie.matrix,P.castShadow){const V=t.get(P);V.shadowIntensity=ie.intensity,V.shadowBias=ie.bias,V.shadowNormalBias=ie.normalBias,V.shadowRadius=ie.radius,V.shadowMapSize=ie.mapSize,n.spotShadow[_]=V,n.spotShadowMap[_]=j,v++}_++}else if(P.isRectAreaLight){const X=e.get(P);X.color.copy(O).multiplyScalar(H),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=X,m++}else if(P.isPointLight){const X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),X.distance=P.distance,X.decay=P.decay,P.castShadow){const ie=P.shadow,V=t.get(P);V.shadowIntensity=ie.intensity,V.shadowBias=ie.bias,V.shadowNormalBias=ie.normalBias,V.shadowRadius=ie.radius,V.shadowMapSize=ie.mapSize,V.shadowCameraNear=ie.camera.near,V.shadowCameraFar=ie.camera.far,n.pointShadow[g]=V,n.pointShadowMap[g]=j,n.pointShadowMatrix[g]=P.shadow.matrix,M++}n.point[g]=X,g++}else if(P.isHemisphereLight){const X=e.get(P);X.skyColor.copy(P.color).multiplyScalar(H),X.groundColor.copy(P.groundColor).multiplyScalar(H),n.hemi[p]=X,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ae.LTC_FLOAT_1,n.rectAreaLTC2=ae.LTC_FLOAT_2):(n.rectAreaLTC1=ae.LTC_HALF_1,n.rectAreaLTC2=ae.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;const C=n.hash;(C.directionalLength!==f||C.pointLength!==g||C.spotLength!==_||C.rectAreaLength!==m||C.hemiLength!==p||C.numDirectionalShadows!==y||C.numPointShadows!==M||C.numSpotShadows!==v||C.numSpotMaps!==A||C.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=v+A-w,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=T,C.directionalLength=f,C.pointLength=g,C.spotLength=_,C.rectAreaLength=m,C.hemiLength=p,C.numDirectionalShadows=y,C.numPointShadows=M,C.numSpotShadows=v,C.numSpotMaps=A,C.numLightProbes=T,n.version=ux++)}function l(c,u){let h=0,d=0,f=0,g=0,_=0;const m=u.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){const M=c[p];if(M.isDirectionalLight){const v=n.directional[h];v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),h++}else if(M.isSpotLight){const v=n.spot[f];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(M.isRectAreaLight){const v=n.rectArea[g];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),o.identity(),r.copy(M.matrixWorld),r.premultiply(m),o.extractRotation(r),v.halfWidth.set(M.width*.5,0,0),v.halfHeight.set(0,M.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){const v=n.point[d];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),d++}else if(M.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(M.matrixWorld),v.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:n}}function Xu(i){const e=new fx(i),t=[],n=[];function s(u){c.camera=u,t.length=0,n.length=0}function r(u){t.push(u)}function o(u){n.push(u)}function a(){e.setup(t)}function l(u){e.setupView(t,u)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function px(i){let e=new WeakMap;function t(s,r=0){const o=e.get(s);let a;return o===void 0?(a=new Xu(i),e.set(s,[a])):r>=o.length?(a=new Xu(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}const mx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function _x(i,e,t){let n=new nh;const s=new Pe,r=new Pe,o=new ze,a=new f0({depthPacking:am}),l=new p0,c={},u=t.maxTextureSize,h={[mi]:en,[en]:mi,[gn]:gn},d=new yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pe},radius:{value:4}},vertexShader:mx,fragmentShader:gx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new tn;g.setAttribute("position",new wt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new yt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gd;let p=this.type;this.render=function(w,T,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const E=i.getRenderTarget(),b=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),O=i.state;O.setBlending(zi),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const H=p!==ri&&this.type===ri,W=p===ri&&this.type!==ri;for(let j=0,X=w.length;j<X;j++){const ie=w[j],V=ie.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",ie,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);const oe=V.getFrameExtents();if(s.multiply(oe),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/oe.x),s.x=r.x*oe.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/oe.y),s.y=r.y*oe.y,V.mapSize.y=r.y)),V.map===null||H===!0||W===!0){const Te=this.type!==ri?{minFilter:Ht,magFilter:Ht}:{};V.map!==null&&V.map.dispose(),V.map=new qn(s.x,s.y,Te),V.map.texture.name=ie.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();const de=V.getViewportCount();for(let Te=0;Te<de;Te++){const ke=V.getViewport(Te);o.set(r.x*ke.x,r.y*ke.y,r.x*ke.z,r.y*ke.w),O.viewport(o),V.updateMatrices(ie,Te),n=V.getFrustum(),v(T,C,V.camera,ie,this.type)}V.isPointLightShadow!==!0&&this.type===ri&&y(V,C),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(E,b,P)};function y(w,T){const C=e.update(_);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new qn(s.x,s.y)),d.uniforms.shadow_pass.value=w.map.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(T,null,C,d,_,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(T,null,C,f,_,null)}function M(w,T,C,E){let b=null;const P=C.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)b=P;else if(b=C.isPointLight===!0?l:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const O=b.uuid,H=T.uuid;let W=c[O];W===void 0&&(W={},c[O]=W);let j=W[H];j===void 0&&(j=b.clone(),W[H]=j,T.addEventListener("dispose",A)),b=j}if(b.visible=T.visible,b.wireframe=T.wireframe,E===ri?b.side=T.shadowSide!==null?T.shadowSide:T.side:b.side=T.shadowSide!==null?T.shadowSide:h[T.side],b.alphaMap=T.alphaMap,b.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,b.map=T.map,b.clipShadows=T.clipShadows,b.clippingPlanes=T.clippingPlanes,b.clipIntersection=T.clipIntersection,b.displacementMap=T.displacementMap,b.displacementScale=T.displacementScale,b.displacementBias=T.displacementBias,b.wireframeLinewidth=T.wireframeLinewidth,b.linewidth=T.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const O=i.properties.get(b);O.light=C}return b}function v(w,T,C,E,b){if(w.visible===!1)return;if(w.layers.test(T.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===ri)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,w.matrixWorld);const H=e.update(w),W=w.material;if(Array.isArray(W)){const j=H.groups;for(let X=0,ie=j.length;X<ie;X++){const V=j[X],oe=W[V.materialIndex];if(oe&&oe.visible){const de=M(w,oe,E,b);w.onBeforeShadow(i,w,T,C,H,de,V),i.renderBufferDirect(C,null,H,de,w,V),w.onAfterShadow(i,w,T,C,H,de,V)}}}else if(W.visible){const j=M(w,W,E,b);w.onBeforeShadow(i,w,T,C,H,j,null),i.renderBufferDirect(C,null,H,j,w,null),w.onAfterShadow(i,w,T,C,H,j,null)}}const O=w.children;for(let H=0,W=O.length;H<W;H++)v(O[H],T,C,E,b)}function A(w){w.target.removeEventListener("dispose",A);for(const C in c){const E=c[C],b=w.target.uuid;b in E&&(E[b].dispose(),delete E[b])}}}const vx={[Pl]:Dl,[Il]:Fl,[Ul]:Ol,[Zs]:Nl,[Dl]:Pl,[Fl]:Il,[Ol]:Ul,[Nl]:Zs};function xx(i,e){function t(){let I=!1;const ne=new ze;let re=null;const me=new ze(0,0,0,0);return{setMask:function(ee){re!==ee&&!I&&(i.colorMask(ee,ee,ee,ee),re=ee)},setLocked:function(ee){I=ee},setClear:function(ee,Y,ye,Be,dt){dt===!0&&(ee*=Be,Y*=Be,ye*=Be),ne.set(ee,Y,ye,Be),me.equals(ne)===!1&&(i.clearColor(ee,Y,ye,Be),me.copy(ne))},reset:function(){I=!1,re=null,me.set(-1,0,0,0)}}}function n(){let I=!1,ne=!1,re=null,me=null,ee=null;return{setReversed:function(Y){if(ne!==Y){const ye=e.get("EXT_clip_control");Y?ye.clipControlEXT(ye.LOWER_LEFT_EXT,ye.ZERO_TO_ONE_EXT):ye.clipControlEXT(ye.LOWER_LEFT_EXT,ye.NEGATIVE_ONE_TO_ONE_EXT),ne=Y;const Be=ee;ee=null,this.setClear(Be)}},getReversed:function(){return ne},setTest:function(Y){Y?K(i.DEPTH_TEST):fe(i.DEPTH_TEST)},setMask:function(Y){re!==Y&&!I&&(i.depthMask(Y),re=Y)},setFunc:function(Y){if(ne&&(Y=vx[Y]),me!==Y){switch(Y){case Pl:i.depthFunc(i.NEVER);break;case Dl:i.depthFunc(i.ALWAYS);break;case Il:i.depthFunc(i.LESS);break;case Zs:i.depthFunc(i.LEQUAL);break;case Ul:i.depthFunc(i.EQUAL);break;case Nl:i.depthFunc(i.GEQUAL);break;case Fl:i.depthFunc(i.GREATER);break;case Ol:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}me=Y}},setLocked:function(Y){I=Y},setClear:function(Y){ee!==Y&&(ne&&(Y=1-Y),i.clearDepth(Y),ee=Y)},reset:function(){I=!1,re=null,me=null,ee=null,ne=!1}}}function s(){let I=!1,ne=null,re=null,me=null,ee=null,Y=null,ye=null,Be=null,dt=null;return{setTest:function(tt){I||(tt?K(i.STENCIL_TEST):fe(i.STENCIL_TEST))},setMask:function(tt){ne!==tt&&!I&&(i.stencilMask(tt),ne=tt)},setFunc:function(tt,$n,kn){(re!==tt||me!==$n||ee!==kn)&&(i.stencilFunc(tt,$n,kn),re=tt,me=$n,ee=kn)},setOp:function(tt,$n,kn){(Y!==tt||ye!==$n||Be!==kn)&&(i.stencilOp(tt,$n,kn),Y=tt,ye=$n,Be=kn)},setLocked:function(tt){I=tt},setClear:function(tt){dt!==tt&&(i.clearStencil(tt),dt=tt)},reset:function(){I=!1,ne=null,re=null,me=null,ee=null,Y=null,ye=null,Be=null,dt=null}}}const r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap;let u={},h={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,y=null,M=null,v=null,A=null,w=null,T=new Ce(0,0,0),C=0,E=!1,b=null,P=null,O=null,H=null,W=null;const j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,ie=0;const V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(V)[1]),X=ie>=1):V.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),X=ie>=2);let oe=null,de={};const Te=i.getParameter(i.SCISSOR_BOX),ke=i.getParameter(i.VIEWPORT),nt=new ze().fromArray(Te),rt=new ze().fromArray(ke);function $e(I,ne,re,me){const ee=new Uint8Array(4),Y=i.createTexture();i.bindTexture(I,Y),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ye=0;ye<re;ye++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,me,0,i.RGBA,i.UNSIGNED_BYTE,ee):i.texImage2D(ne+ye,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ee);return Y}const q={};q[i.TEXTURE_2D]=$e(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=$e(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=$e(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=$e(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),K(i.DEPTH_TEST),o.setFunc(Zs),De(!1),ge(Lh),K(i.CULL_FACE),ot(zi);function K(I){u[I]!==!0&&(i.enable(I),u[I]=!0)}function fe(I){u[I]!==!1&&(i.disable(I),u[I]=!1)}function Ae(I,ne){return h[I]!==ne?(i.bindFramebuffer(I,ne),h[I]=ne,I===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ne),I===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function Se(I,ne){let re=f,me=!1;if(I){re=d.get(ne),re===void 0&&(re=[],d.set(ne,re));const ee=I.textures;if(re.length!==ee.length||re[0]!==i.COLOR_ATTACHMENT0){for(let Y=0,ye=ee.length;Y<ye;Y++)re[Y]=i.COLOR_ATTACHMENT0+Y;re.length=ee.length,me=!0}}else re[0]!==i.BACK&&(re[0]=i.BACK,me=!0);me&&i.drawBuffers(re)}function je(I){return g!==I?(i.useProgram(I),g=I,!0):!1}const It={[hs]:i.FUNC_ADD,[Up]:i.FUNC_SUBTRACT,[Np]:i.FUNC_REVERSE_SUBTRACT};It[Fp]=i.MIN,It[Op]=i.MAX;const L={[Xd]:i.ZERO,[qd]:i.ONE,[kp]:i.SRC_COLOR,[na]:i.SRC_ALPHA,[Wp]:i.SRC_ALPHA_SATURATE,[Vp]:i.DST_COLOR,[zp]:i.DST_ALPHA,[Bp]:i.ONE_MINUS_SRC_COLOR,[ia]:i.ONE_MINUS_SRC_ALPHA,[Gp]:i.ONE_MINUS_DST_COLOR,[Hp]:i.ONE_MINUS_DST_ALPHA,[Xp]:i.CONSTANT_COLOR,[qp]:i.ONE_MINUS_CONSTANT_COLOR,[jp]:i.CONSTANT_ALPHA,[Yp]:i.ONE_MINUS_CONSTANT_ALPHA};function ot(I,ne,re,me,ee,Y,ye,Be,dt,tt){if(I===zi){_===!0&&(fe(i.BLEND),_=!1);return}if(_===!1&&(K(i.BLEND),_=!0),I!==Wd){if(I!==m||tt!==E){if((p!==hs||v!==hs)&&(i.blendEquation(i.FUNC_ADD),p=hs,v=hs),tt)switch(I){case js:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ph:i.blendFunc(i.ONE,i.ONE);break;case Dh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ih:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case js:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ph:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Dh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ih:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}y=null,M=null,A=null,w=null,T.set(0,0,0),C=0,m=I,E=tt}return}ee=ee||ne,Y=Y||re,ye=ye||me,(ne!==p||ee!==v)&&(i.blendEquationSeparate(It[ne],It[ee]),p=ne,v=ee),(re!==y||me!==M||Y!==A||ye!==w)&&(i.blendFuncSeparate(L[re],L[me],L[Y],L[ye]),y=re,M=me,A=Y,w=ye),(Be.equals(T)===!1||dt!==C)&&(i.blendColor(Be.r,Be.g,Be.b,dt),T.copy(Be),C=dt),m=I,E=!1}function Oe(I,ne){I.side===gn?fe(i.CULL_FACE):K(i.CULL_FACE);let re=I.side===en;ne&&(re=!re),De(re),I.blending===js&&I.transparent===!1?ot(zi):ot(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);const me=I.stencilWrite;a.setTest(me),me&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),$(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):fe(i.SAMPLE_ALPHA_TO_COVERAGE)}function De(I){b!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),b=I)}function ge(I){I!==Pp?(K(i.CULL_FACE),I!==P&&(I===Lh?i.cullFace(i.BACK):I===Dp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):fe(i.CULL_FACE),P=I}function J(I){I!==O&&(X&&i.lineWidth(I),O=I)}function $(I,ne,re){I?(K(i.POLYGON_OFFSET_FILL),(H!==ne||W!==re)&&(i.polygonOffset(ne,re),H=ne,W=re)):fe(i.POLYGON_OFFSET_FILL)}function be(I){I?K(i.SCISSOR_TEST):fe(i.SCISSOR_TEST)}function at(I){I===void 0&&(I=i.TEXTURE0+j-1),oe!==I&&(i.activeTexture(I),oe=I)}function Qe(I,ne,re){re===void 0&&(oe===null?re=i.TEXTURE0+j-1:re=oe);let me=de[re];me===void 0&&(me={type:void 0,texture:void 0},de[re]=me),(me.type!==I||me.texture!==ne)&&(oe!==re&&(i.activeTexture(re),oe=re),i.bindTexture(I,ne||q[I]),me.type=I,me.texture=ne)}function R(){const I=de[oe];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function x(){try{i.compressedTexImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function F(){try{i.compressedTexImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function G(){try{i.texSubImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Z(){try{i.texSubImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function z(){try{i.compressedTexSubImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Ee(){try{i.compressedTexSubImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function se(){try{i.texStorage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function xe(){try{i.texStorage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function _e(){try{i.texImage2D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Q(){try{i.texImage3D(...arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ce(I){nt.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),nt.copy(I))}function Ue(I){rt.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),rt.copy(I))}function we(I,ne){let re=c.get(ne);re===void 0&&(re=new WeakMap,c.set(ne,re));let me=re.get(I);me===void 0&&(me=i.getUniformBlockIndex(ne,I.name),re.set(I,me))}function he(I,ne){const me=c.get(ne).get(I);l.get(ne)!==me&&(i.uniformBlockBinding(ne,me,I.__bindingPointIndex),l.set(ne,me))}function Ge(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},oe=null,de={},h={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,y=null,M=null,v=null,A=null,w=null,T=new Ce(0,0,0),C=0,E=!1,b=null,P=null,O=null,H=null,W=null,nt.set(0,0,i.canvas.width,i.canvas.height),rt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:K,disable:fe,bindFramebuffer:Ae,drawBuffers:Se,useProgram:je,setBlending:ot,setMaterial:Oe,setFlipSided:De,setCullFace:ge,setLineWidth:J,setPolygonOffset:$,setScissorTest:be,activeTexture:at,bindTexture:Qe,unbindTexture:R,compressedTexImage2D:x,compressedTexImage3D:F,texImage2D:_e,texImage3D:Q,updateUBOMapping:we,uniformBlockBinding:he,texStorage2D:se,texStorage3D:xe,texSubImage2D:G,texSubImage3D:Z,compressedTexSubImage2D:z,compressedTexSubImage3D:Ee,scissor:ce,viewport:Ue,reset:Ge}}function yx(i,e,t,n,s,r,o){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Pe,u=new WeakMap;let h;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,x){return f?new OffscreenCanvas(R,x):to("canvas")}function _(R,x,F){let G=1;const Z=Qe(R);if((Z.width>F||Z.height>F)&&(G=F/Math.max(Z.width,Z.height)),G<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const z=Math.floor(G*Z.width),Ee=Math.floor(G*Z.height);h===void 0&&(h=g(z,Ee));const se=x?g(z,Ee):h;return se.width=z,se.height=Ee,se.getContext("2d").drawImage(R,0,0,z,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+z+"x"+Ee+")."),se}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),R;return R}function m(R){return R.generateMipmaps}function p(R){i.generateMipmap(R)}function y(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(R,x,F,G,Z=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let z=x;if(x===i.RED&&(F===i.FLOAT&&(z=i.R32F),F===i.HALF_FLOAT&&(z=i.R16F),F===i.UNSIGNED_BYTE&&(z=i.R8)),x===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(z=i.R8UI),F===i.UNSIGNED_SHORT&&(z=i.R16UI),F===i.UNSIGNED_INT&&(z=i.R32UI),F===i.BYTE&&(z=i.R8I),F===i.SHORT&&(z=i.R16I),F===i.INT&&(z=i.R32I)),x===i.RG&&(F===i.FLOAT&&(z=i.RG32F),F===i.HALF_FLOAT&&(z=i.RG16F),F===i.UNSIGNED_BYTE&&(z=i.RG8)),x===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(z=i.RG8UI),F===i.UNSIGNED_SHORT&&(z=i.RG16UI),F===i.UNSIGNED_INT&&(z=i.RG32UI),F===i.BYTE&&(z=i.RG8I),F===i.SHORT&&(z=i.RG16I),F===i.INT&&(z=i.RG32I)),x===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(z=i.RGB8UI),F===i.UNSIGNED_SHORT&&(z=i.RGB16UI),F===i.UNSIGNED_INT&&(z=i.RGB32UI),F===i.BYTE&&(z=i.RGB8I),F===i.SHORT&&(z=i.RGB16I),F===i.INT&&(z=i.RGB32I)),x===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(z=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(z=i.RGBA16UI),F===i.UNSIGNED_INT&&(z=i.RGBA32UI),F===i.BYTE&&(z=i.RGBA8I),F===i.SHORT&&(z=i.RGBA16I),F===i.INT&&(z=i.RGBA32I)),x===i.RGB&&(F===i.UNSIGNED_INT_5_9_9_9_REV&&(z=i.RGB9_E5),F===i.UNSIGNED_INT_10F_11F_11F_REV&&(z=i.R11F_G11F_B10F)),x===i.RGBA){const Ee=Z?ra:Ze.getTransfer(G);F===i.FLOAT&&(z=i.RGBA32F),F===i.HALF_FLOAT&&(z=i.RGBA16F),F===i.UNSIGNED_BYTE&&(z=Ee===ct?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT_4_4_4_4&&(z=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(z=i.RGB5_A1)}return(z===i.R16F||z===i.R32F||z===i.RG16F||z===i.RG32F||z===i.RGBA16F||z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),z}function v(R,x){let F;return R?x===null||x===qi||x===Kr?F=i.DEPTH24_STENCIL8:x===Pn?F=i.DEPTH32F_STENCIL8:x===Yr&&(F=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===qi||x===Kr?F=i.DEPTH_COMPONENT24:x===Pn?F=i.DEPTH_COMPONENT32F:x===Yr&&(F=i.DEPTH_COMPONENT16),F}function A(R,x){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ht&&R.minFilter!==Ot?Math.log2(Math.max(x.width,x.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?x.mipmaps.length:1}function w(R){const x=R.target;x.removeEventListener("dispose",w),C(x),x.isVideoTexture&&u.delete(x)}function T(R){const x=R.target;x.removeEventListener("dispose",T),b(x)}function C(R){const x=n.get(R);if(x.__webglInit===void 0)return;const F=R.source,G=d.get(F);if(G){const Z=G[x.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&E(R),Object.keys(G).length===0&&d.delete(F)}n.remove(R)}function E(R){const x=n.get(R);i.deleteTexture(x.__webglTexture);const F=R.source,G=d.get(F);delete G[x.__cacheKey],o.memory.textures--}function b(R){const x=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let G=0;G<6;G++){if(Array.isArray(x.__webglFramebuffer[G]))for(let Z=0;Z<x.__webglFramebuffer[G].length;Z++)i.deleteFramebuffer(x.__webglFramebuffer[G][Z]);else i.deleteFramebuffer(x.__webglFramebuffer[G]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[G])}else{if(Array.isArray(x.__webglFramebuffer))for(let G=0;G<x.__webglFramebuffer.length;G++)i.deleteFramebuffer(x.__webglFramebuffer[G]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let G=0;G<x.__webglColorRenderbuffer.length;G++)x.__webglColorRenderbuffer[G]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[G]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const F=R.textures;for(let G=0,Z=F.length;G<Z;G++){const z=n.get(F[G]);z.__webglTexture&&(i.deleteTexture(z.__webglTexture),o.memory.textures--),n.remove(F[G])}n.remove(R)}let P=0;function O(){P=0}function H(){const R=P;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),P+=1,R}function W(R){const x=[];return x.push(R.wrapS),x.push(R.wrapT),x.push(R.wrapR||0),x.push(R.magFilter),x.push(R.minFilter),x.push(R.anisotropy),x.push(R.internalFormat),x.push(R.format),x.push(R.type),x.push(R.generateMipmaps),x.push(R.premultiplyAlpha),x.push(R.flipY),x.push(R.unpackAlignment),x.push(R.colorSpace),x.join()}function j(R,x){const F=n.get(R);if(R.isVideoTexture&&be(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&F.__version!==R.version){const G=R.image;if(G===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(G.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(F,R,x);return}}else R.isExternalTexture&&(F.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+x)}function X(R,x){const F=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&F.__version!==R.version){q(F,R,x);return}t.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+x)}function ie(R,x){const F=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&F.__version!==R.version){q(F,R,x);return}t.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+x)}function V(R,x){const F=n.get(R);if(R.version>0&&F.__version!==R.version){K(F,R,x);return}t.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+x)}const oe={[Xi]:i.REPEAT,[Ni]:i.CLAMP_TO_EDGE,[sa]:i.MIRRORED_REPEAT},de={[Ht]:i.NEAREST,[$d]:i.NEAREST_MIPMAP_NEAREST,[Cr]:i.NEAREST_MIPMAP_LINEAR,[Ot]:i.LINEAR,[jo]:i.LINEAR_MIPMAP_NEAREST,[Ln]:i.LINEAR_MIPMAP_LINEAR},Te={[cm]:i.NEVER,[mm]:i.ALWAYS,[hm]:i.LESS,[Zc]:i.LEQUAL,[um]:i.EQUAL,[pm]:i.GEQUAL,[dm]:i.GREATER,[fm]:i.NOTEQUAL};function ke(R,x){if(x.type===Pn&&e.has("OES_texture_float_linear")===!1&&(x.magFilter===Ot||x.magFilter===jo||x.magFilter===Cr||x.magFilter===Ln||x.minFilter===Ot||x.minFilter===jo||x.minFilter===Cr||x.minFilter===Ln)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,oe[x.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,oe[x.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,oe[x.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,de[x.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,de[x.minFilter]),x.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Te[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Ht||x.minFilter!==Cr&&x.minFilter!==Ln||x.type===Pn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const F=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function nt(R,x){let F=!1;R.__webglInit===void 0&&(R.__webglInit=!0,x.addEventListener("dispose",w));const G=x.source;let Z=d.get(G);Z===void 0&&(Z={},d.set(G,Z));const z=W(x);if(z!==R.__cacheKey){Z[z]===void 0&&(Z[z]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,F=!0),Z[z].usedTimes++;const Ee=Z[R.__cacheKey];Ee!==void 0&&(Z[R.__cacheKey].usedTimes--,Ee.usedTimes===0&&E(x)),R.__cacheKey=z,R.__webglTexture=Z[z].texture}return F}function rt(R,x,F){return Math.floor(Math.floor(R/F)/x)}function $e(R,x,F,G){const z=R.updateRanges;if(z.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,F,G,x.data);else{z.sort((Q,ce)=>Q.start-ce.start);let Ee=0;for(let Q=1;Q<z.length;Q++){const ce=z[Ee],Ue=z[Q],we=ce.start+ce.count,he=rt(Ue.start,x.width,4),Ge=rt(ce.start,x.width,4);Ue.start<=we+1&&he===Ge&&rt(Ue.start+Ue.count-1,x.width,4)===he?ce.count=Math.max(ce.count,Ue.start+Ue.count-ce.start):(++Ee,z[Ee]=Ue)}z.length=Ee+1;const se=i.getParameter(i.UNPACK_ROW_LENGTH),xe=i.getParameter(i.UNPACK_SKIP_PIXELS),_e=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let Q=0,ce=z.length;Q<ce;Q++){const Ue=z[Q],we=Math.floor(Ue.start/4),he=Math.ceil(Ue.count/4),Ge=we%x.width,I=Math.floor(we/x.width),ne=he,re=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ge),i.pixelStorei(i.UNPACK_SKIP_ROWS,I),t.texSubImage2D(i.TEXTURE_2D,0,Ge,I,ne,re,F,G,x.data)}R.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,se),i.pixelStorei(i.UNPACK_SKIP_PIXELS,xe),i.pixelStorei(i.UNPACK_SKIP_ROWS,_e)}}function q(R,x,F){let G=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(G=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(G=i.TEXTURE_3D);const Z=nt(R,x),z=x.source;t.bindTexture(G,R.__webglTexture,i.TEXTURE0+F);const Ee=n.get(z);if(z.version!==Ee.__version||Z===!0){t.activeTexture(i.TEXTURE0+F);const se=Ze.getPrimaries(Ze.workingColorSpace),xe=x.colorSpace===Ri?null:Ze.getPrimaries(x.colorSpace),_e=x.colorSpace===Ri||se===xe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,_e);let Q=_(x.image,!1,s.maxTextureSize);Q=at(x,Q);const ce=r.convert(x.format,x.colorSpace),Ue=r.convert(x.type);let we=M(x.internalFormat,ce,Ue,x.colorSpace,x.isVideoTexture);ke(G,x);let he;const Ge=x.mipmaps,I=x.isVideoTexture!==!0,ne=Ee.__version===void 0||Z===!0,re=z.dataReady,me=A(x,Q);if(x.isDepthTexture)we=v(x.format===Zr,x.type),ne&&(I?t.texStorage2D(i.TEXTURE_2D,1,we,Q.width,Q.height):t.texImage2D(i.TEXTURE_2D,0,we,Q.width,Q.height,0,ce,Ue,null));else if(x.isDataTexture)if(Ge.length>0){I&&ne&&t.texStorage2D(i.TEXTURE_2D,me,we,Ge[0].width,Ge[0].height);for(let ee=0,Y=Ge.length;ee<Y;ee++)he=Ge[ee],I?re&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,he.width,he.height,ce,Ue,he.data):t.texImage2D(i.TEXTURE_2D,ee,we,he.width,he.height,0,ce,Ue,he.data);x.generateMipmaps=!1}else I?(ne&&t.texStorage2D(i.TEXTURE_2D,me,we,Q.width,Q.height),re&&$e(x,Q,ce,Ue)):t.texImage2D(i.TEXTURE_2D,0,we,Q.width,Q.height,0,ce,Ue,Q.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){I&&ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,me,we,Ge[0].width,Ge[0].height,Q.depth);for(let ee=0,Y=Ge.length;ee<Y;ee++)if(he=Ge[ee],x.format!==Qt)if(ce!==null)if(I){if(re)if(x.layerUpdates.size>0){const ye=bu(he.width,he.height,x.format,x.type);for(const Be of x.layerUpdates){const dt=he.data.subarray(Be*ye/he.data.BYTES_PER_ELEMENT,(Be+1)*ye/he.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,Be,he.width,he.height,1,ce,dt)}x.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,he.width,he.height,Q.depth,ce,he.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ee,we,he.width,he.height,Q.depth,0,he.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else I?re&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,he.width,he.height,Q.depth,ce,Ue,he.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ee,we,he.width,he.height,Q.depth,0,ce,Ue,he.data)}else{I&&ne&&t.texStorage2D(i.TEXTURE_2D,me,we,Ge[0].width,Ge[0].height);for(let ee=0,Y=Ge.length;ee<Y;ee++)he=Ge[ee],x.format!==Qt?ce!==null?I?re&&t.compressedTexSubImage2D(i.TEXTURE_2D,ee,0,0,he.width,he.height,ce,he.data):t.compressedTexImage2D(i.TEXTURE_2D,ee,we,he.width,he.height,0,he.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):I?re&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,he.width,he.height,ce,Ue,he.data):t.texImage2D(i.TEXTURE_2D,ee,we,he.width,he.height,0,ce,Ue,he.data)}else if(x.isDataArrayTexture)if(I){if(ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,me,we,Q.width,Q.height,Q.depth),re)if(x.layerUpdates.size>0){const ee=bu(Q.width,Q.height,x.format,x.type);for(const Y of x.layerUpdates){const ye=Q.data.subarray(Y*ee/Q.data.BYTES_PER_ELEMENT,(Y+1)*ee/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Y,Q.width,Q.height,1,ce,Ue,ye)}x.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ce,Ue,Q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,we,Q.width,Q.height,Q.depth,0,ce,Ue,Q.data);else if(x.isData3DTexture)I?(ne&&t.texStorage3D(i.TEXTURE_3D,me,we,Q.width,Q.height,Q.depth),re&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ce,Ue,Q.data)):t.texImage3D(i.TEXTURE_3D,0,we,Q.width,Q.height,Q.depth,0,ce,Ue,Q.data);else if(x.isFramebufferTexture){if(ne)if(I)t.texStorage2D(i.TEXTURE_2D,me,we,Q.width,Q.height);else{let ee=Q.width,Y=Q.height;for(let ye=0;ye<me;ye++)t.texImage2D(i.TEXTURE_2D,ye,we,ee,Y,0,ce,Ue,null),ee>>=1,Y>>=1}}else if(Ge.length>0){if(I&&ne){const ee=Qe(Ge[0]);t.texStorage2D(i.TEXTURE_2D,me,we,ee.width,ee.height)}for(let ee=0,Y=Ge.length;ee<Y;ee++)he=Ge[ee],I?re&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,ce,Ue,he):t.texImage2D(i.TEXTURE_2D,ee,we,ce,Ue,he);x.generateMipmaps=!1}else if(I){if(ne){const ee=Qe(Q);t.texStorage2D(i.TEXTURE_2D,me,we,ee.width,ee.height)}re&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce,Ue,Q)}else t.texImage2D(i.TEXTURE_2D,0,we,ce,Ue,Q);m(x)&&p(G),Ee.__version=z.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function K(R,x,F){if(x.image.length!==6)return;const G=nt(R,x),Z=x.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+F);const z=n.get(Z);if(Z.version!==z.__version||G===!0){t.activeTexture(i.TEXTURE0+F);const Ee=Ze.getPrimaries(Ze.workingColorSpace),se=x.colorSpace===Ri?null:Ze.getPrimaries(x.colorSpace),xe=x.colorSpace===Ri||Ee===se?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);const _e=x.isCompressedTexture||x.image[0].isCompressedTexture,Q=x.image[0]&&x.image[0].isDataTexture,ce=[];for(let Y=0;Y<6;Y++)!_e&&!Q?ce[Y]=_(x.image[Y],!0,s.maxCubemapSize):ce[Y]=Q?x.image[Y].image:x.image[Y],ce[Y]=at(x,ce[Y]);const Ue=ce[0],we=r.convert(x.format,x.colorSpace),he=r.convert(x.type),Ge=M(x.internalFormat,we,he,x.colorSpace),I=x.isVideoTexture!==!0,ne=z.__version===void 0||G===!0,re=Z.dataReady;let me=A(x,Ue);ke(i.TEXTURE_CUBE_MAP,x);let ee;if(_e){I&&ne&&t.texStorage2D(i.TEXTURE_CUBE_MAP,me,Ge,Ue.width,Ue.height);for(let Y=0;Y<6;Y++){ee=ce[Y].mipmaps;for(let ye=0;ye<ee.length;ye++){const Be=ee[ye];x.format!==Qt?we!==null?I?re&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye,0,0,Be.width,Be.height,we,Be.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye,Ge,Be.width,Be.height,0,Be.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye,0,0,Be.width,Be.height,we,he,Be.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye,Ge,Be.width,Be.height,0,we,he,Be.data)}}}else{if(ee=x.mipmaps,I&&ne){ee.length>0&&me++;const Y=Qe(ce[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,me,Ge,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(Q){I?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,ce[Y].width,ce[Y].height,we,he,ce[Y].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ge,ce[Y].width,ce[Y].height,0,we,he,ce[Y].data);for(let ye=0;ye<ee.length;ye++){const dt=ee[ye].image[Y].image;I?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye+1,0,0,dt.width,dt.height,we,he,dt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye+1,Ge,dt.width,dt.height,0,we,he,dt.data)}}else{I?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,we,he,ce[Y]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ge,we,he,ce[Y]);for(let ye=0;ye<ee.length;ye++){const Be=ee[ye];I?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye+1,0,0,we,he,Be.image[Y]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ye+1,Ge,we,he,Be.image[Y])}}}m(x)&&p(i.TEXTURE_CUBE_MAP),z.__version=Z.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function fe(R,x,F,G,Z,z){const Ee=r.convert(F.format,F.colorSpace),se=r.convert(F.type),xe=M(F.internalFormat,Ee,se,F.colorSpace),_e=n.get(x),Q=n.get(F);if(Q.__renderTarget=x,!_e.__hasExternalTextures){const ce=Math.max(1,x.width>>z),Ue=Math.max(1,x.height>>z);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?t.texImage3D(Z,z,xe,ce,Ue,x.depth,0,Ee,se,null):t.texImage2D(Z,z,xe,ce,Ue,0,Ee,se,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),$(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,G,Z,Q.__webglTexture,0,J(x)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,G,Z,Q.__webglTexture,z),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ae(R,x,F){if(i.bindRenderbuffer(i.RENDERBUFFER,R),x.depthBuffer){const G=x.depthTexture,Z=G&&G.isDepthTexture?G.type:null,z=v(x.stencilBuffer,Z),Ee=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=J(x);$(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,se,z,x.width,x.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,se,z,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,z,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ee,i.RENDERBUFFER,R)}else{const G=x.textures;for(let Z=0;Z<G.length;Z++){const z=G[Z],Ee=r.convert(z.format,z.colorSpace),se=r.convert(z.type),xe=M(z.internalFormat,Ee,se,z.colorSpace),_e=J(x);F&&$(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e,xe,x.width,x.height):$(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e,xe,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,xe,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Se(R,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const G=n.get(x.depthTexture);G.__renderTarget=x,(!G.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),j(x.depthTexture,0);const Z=G.__webglTexture,z=J(x);if(x.depthTexture.format===$r)$(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(x.depthTexture.format===Zr)$(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function je(R){const x=n.get(R),F=R.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==R.depthTexture){const G=R.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),G){const Z=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,G.removeEventListener("dispose",Z)};G.addEventListener("dispose",Z),x.__depthDisposeCallback=Z}x.__boundDepthTexture=G}if(R.depthTexture&&!x.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");const G=R.texture.mipmaps;G&&G.length>0?Se(x.__webglFramebuffer[0],R):Se(x.__webglFramebuffer,R)}else if(F){x.__webglDepthbuffer=[];for(let G=0;G<6;G++)if(t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[G]),x.__webglDepthbuffer[G]===void 0)x.__webglDepthbuffer[G]=i.createRenderbuffer(),Ae(x.__webglDepthbuffer[G],R,!1);else{const Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,z=x.__webglDepthbuffer[G];i.bindRenderbuffer(i.RENDERBUFFER,z),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,z)}}else{const G=R.texture.mipmaps;if(G&&G.length>0?t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),Ae(x.__webglDepthbuffer,R,!1);else{const Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,z=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,z),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,z)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function It(R,x,F){const G=n.get(R);x!==void 0&&fe(G.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&je(R)}function L(R){const x=R.texture,F=n.get(R),G=n.get(x);R.addEventListener("dispose",T);const Z=R.textures,z=R.isWebGLCubeRenderTarget===!0,Ee=Z.length>1;if(Ee||(G.__webglTexture===void 0&&(G.__webglTexture=i.createTexture()),G.__version=x.version,o.memory.textures++),z){F.__webglFramebuffer=[];for(let se=0;se<6;se++)if(x.mipmaps&&x.mipmaps.length>0){F.__webglFramebuffer[se]=[];for(let xe=0;xe<x.mipmaps.length;xe++)F.__webglFramebuffer[se][xe]=i.createFramebuffer()}else F.__webglFramebuffer[se]=i.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){F.__webglFramebuffer=[];for(let se=0;se<x.mipmaps.length;se++)F.__webglFramebuffer[se]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(Ee)for(let se=0,xe=Z.length;se<xe;se++){const _e=n.get(Z[se]);_e.__webglTexture===void 0&&(_e.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&$(R)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let se=0;se<Z.length;se++){const xe=Z[se];F.__webglColorRenderbuffer[se]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[se]);const _e=r.convert(xe.format,xe.colorSpace),Q=r.convert(xe.type),ce=M(xe.internalFormat,_e,Q,xe.colorSpace,R.isXRRenderTarget===!0),Ue=J(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ue,ce,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+se,i.RENDERBUFFER,F.__webglColorRenderbuffer[se])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),Ae(F.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(z){t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture),ke(i.TEXTURE_CUBE_MAP,x);for(let se=0;se<6;se++)if(x.mipmaps&&x.mipmaps.length>0)for(let xe=0;xe<x.mipmaps.length;xe++)fe(F.__webglFramebuffer[se][xe],R,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+se,xe);else fe(F.__webglFramebuffer[se],R,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0);m(x)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let se=0,xe=Z.length;se<xe;se++){const _e=Z[se],Q=n.get(_e);let ce=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ce=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ce,Q.__webglTexture),ke(ce,_e),fe(F.__webglFramebuffer,R,_e,i.COLOR_ATTACHMENT0+se,ce,0),m(_e)&&p(ce)}t.unbindTexture()}else{let se=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(se=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(se,G.__webglTexture),ke(se,x),x.mipmaps&&x.mipmaps.length>0)for(let xe=0;xe<x.mipmaps.length;xe++)fe(F.__webglFramebuffer[xe],R,x,i.COLOR_ATTACHMENT0,se,xe);else fe(F.__webglFramebuffer,R,x,i.COLOR_ATTACHMENT0,se,0);m(x)&&p(se),t.unbindTexture()}R.depthBuffer&&je(R)}function ot(R){const x=R.textures;for(let F=0,G=x.length;F<G;F++){const Z=x[F];if(m(Z)){const z=y(R),Ee=n.get(Z).__webglTexture;t.bindTexture(z,Ee),p(z),t.unbindTexture()}}}const Oe=[],De=[];function ge(R){if(R.samples>0){if($(R)===!1){const x=R.textures,F=R.width,G=R.height;let Z=i.COLOR_BUFFER_BIT;const z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ee=n.get(R),se=x.length>1;if(se)for(let _e=0;_e<x.length;_e++)t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer);const xe=R.texture.mipmaps;xe&&xe.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let _e=0;_e<x.length;_e++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),se){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[_e]);const Q=n.get(x[_e]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Q,0)}i.blitFramebuffer(0,0,F,G,0,0,F,G,Z,i.NEAREST),l===!0&&(Oe.length=0,De.length=0,Oe.push(i.COLOR_ATTACHMENT0+_e),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Oe.push(z),De.push(z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,De)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Oe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),se)for(let _e=0;_e<x.length;_e++){t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[_e]);const Q=n.get(x[_e]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.TEXTURE_2D,Q,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){const x=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function J(R){return Math.min(s.maxSamples,R.samples)}function $(R){const x=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function be(R){const x=o.render.frame;u.get(R)!==x&&(u.set(R,x),R.update())}function at(R,x){const F=R.colorSpace,G=R.format,Z=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||F!==Kt&&F!==Ri&&(Ze.getTransfer(F)===ct?(G!==Qt||Z!==xn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),x}function Qe(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=H,this.resetTextureUnits=O,this.setTexture2D=j,this.setTexture2DArray=X,this.setTexture3D=ie,this.setTextureCube=V,this.rebindTextures=It,this.setupRenderTarget=L,this.updateRenderTargetMipmap=ot,this.updateMultisampleRenderTarget=ge,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=$}function Mx(i,e){function t(n,s=Ri){let r;const o=Ze.getTransfer(s);if(n===xn)return i.UNSIGNED_BYTE;if(n===qc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===jc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Qd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ef)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Zd)return i.BYTE;if(n===Jd)return i.SHORT;if(n===Yr)return i.UNSIGNED_SHORT;if(n===Xc)return i.INT;if(n===qi)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===Yi)return i.HALF_FLOAT;if(n===tf)return i.ALPHA;if(n===nf)return i.RGB;if(n===Qt)return i.RGBA;if(n===$r)return i.DEPTH_COMPONENT;if(n===Zr)return i.DEPTH_STENCIL;if(n===Ea)return i.RED;if(n===Yc)return i.RED_INTEGER;if(n===sf)return i.RG;if(n===Kc)return i.RG_INTEGER;if(n===$c)return i.RGBA_INTEGER;if(n===Yo||n===Ko||n===$o||n===Zo)if(o===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Yo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ko)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===$o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Zo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Yo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ko)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===$o)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Zo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===zl||n===Hl||n===Vl||n===Gl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===zl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Vl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Gl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Wl||n===Xl||n===ql)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Wl||n===Xl)return o===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ql)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===jl||n===Yl||n===Kl||n===$l||n===Zl||n===Jl||n===Ql||n===ec||n===tc||n===nc||n===ic||n===sc||n===rc||n===oc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===jl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Kl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===$l)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Zl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Jl)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ql)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ec)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===tc)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===nc)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ic)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===sc)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===rc)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===oc)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ac||n===lc||n===cc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ac)return o===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===lc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===cc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===hc||n===uc||n===dc||n===fc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===hc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===uc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===dc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===fc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Kr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const bx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Ex{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Sf(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new yn({vertexShader:bx,fragmentShader:Sx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new yt(new oo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Tx extends gs{constructor(e,t){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,g=null;const _=typeof XRWebGLBinding<"u",m=new Ex,p={},y=t.getContextAttributes();let M=null,v=null;const A=[],w=[],T=new Pe;let C=null;const E=new zt;E.viewport=new ze;const b=new zt;b.viewport=new ze;const P=[E,b],O=new F0;let H=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let K=A[q];return K===void 0&&(K=new sl,A[q]=K),K.getTargetRaySpace()},this.getControllerGrip=function(q){let K=A[q];return K===void 0&&(K=new sl,A[q]=K),K.getGripSpace()},this.getHand=function(q){let K=A[q];return K===void 0&&(K=new sl,A[q]=K),K.getHandSpace()};function j(q){const K=w.indexOf(q.inputSource);if(K===-1)return;const fe=A[K];fe!==void 0&&(fe.update(q.inputSource,q.frame,c||o),fe.dispatchEvent({type:q.type,data:q.inputSource}))}function X(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",ie);for(let q=0;q<A.length;q++){const K=w[q];K!==null&&(w[q]=null,A[q].disconnect(K))}H=null,W=null,m.reset();for(const q in p)delete p[q];e.setRenderTarget(M),f=null,d=null,h=null,s=null,v=null,$e.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&_&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",X),s.addEventListener("inputsourceschange",ie),y.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(T),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,Ae=null,Se=null;y.depth&&(Se=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=y.stencil?Zr:$r,Ae=y.stencil?Kr:qi);const je={colorFormat:t.RGBA8,depthFormat:Se,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(je),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),v=new qn(d.textureWidth,d.textureHeight,{format:Qt,type:xn,depthTexture:new rh(d.textureWidth,d.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const fe={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,fe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new qn(f.framebufferWidth,f.framebufferHeight,{format:Qt,type:xn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),$e.setContext(s),$e.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ie(q){for(let K=0;K<q.removed.length;K++){const fe=q.removed[K],Ae=w.indexOf(fe);Ae>=0&&(w[Ae]=null,A[Ae].disconnect(fe))}for(let K=0;K<q.added.length;K++){const fe=q.added[K];let Ae=w.indexOf(fe);if(Ae===-1){for(let je=0;je<A.length;je++)if(je>=w.length){w.push(fe),Ae=je;break}else if(w[je]===null){w[je]=fe,Ae=je;break}if(Ae===-1)break}const Se=A[Ae];Se&&Se.connect(fe)}}const V=new D,oe=new D;function de(q,K,fe){V.setFromMatrixPosition(K.matrixWorld),oe.setFromMatrixPosition(fe.matrixWorld);const Ae=V.distanceTo(oe),Se=K.projectionMatrix.elements,je=fe.projectionMatrix.elements,It=Se[14]/(Se[10]-1),L=Se[14]/(Se[10]+1),ot=(Se[9]+1)/Se[5],Oe=(Se[9]-1)/Se[5],De=(Se[8]-1)/Se[0],ge=(je[8]+1)/je[0],J=It*De,$=It*ge,be=Ae/(-De+ge),at=be*-De;if(K.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(at),q.translateZ(be),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Se[10]===-1)q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const Qe=It+be,R=L+be,x=J-at,F=$+(Ae-at),G=ot*L/R*Qe,Z=Oe*L/R*Qe;q.projectionMatrix.makePerspective(x,F,G,Z,Qe,R),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function Te(q,K){K===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(K.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let K=q.near,fe=q.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(fe=m.depthFar)),O.near=b.near=E.near=K,O.far=b.far=E.far=fe,(H!==O.near||W!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),H=O.near,W=O.far),O.layers.mask=q.layers.mask|6,E.layers.mask=O.layers.mask&3,b.layers.mask=O.layers.mask&5;const Ae=q.parent,Se=O.cameras;Te(O,Ae);for(let je=0;je<Se.length;je++)Te(Se[je],Ae);Se.length===2?de(O,E,b):O.projectionMatrix.copy(E.projectionMatrix),ke(q,O,Ae)};function ke(q,K,fe){fe===null?q.matrix.copy(K.matrixWorld):(q.matrix.copy(fe.matrixWorld),q.matrix.invert(),q.matrix.multiply(K.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=er*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(q){l=q,d!==null&&(d.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(O)},this.getCameraTexture=function(q){return p[q]};let nt=null;function rt(q,K){if(u=K.getViewerPose(c||o),g=K,u!==null){const fe=u.views;f!==null&&(e.setRenderTargetFramebuffer(v,f.framebuffer),e.setRenderTarget(v));let Ae=!1;fe.length!==O.cameras.length&&(O.cameras.length=0,Ae=!0);for(let L=0;L<fe.length;L++){const ot=fe[L];let Oe=null;if(f!==null)Oe=f.getViewport(ot);else{const ge=h.getViewSubImage(d,ot);Oe=ge.viewport,L===0&&(e.setRenderTargetTextures(v,ge.colorTexture,ge.depthStencilTexture),e.setRenderTarget(v))}let De=P[L];De===void 0&&(De=new zt,De.layers.enable(L),De.viewport=new ze,P[L]=De),De.matrix.fromArray(ot.transform.matrix),De.matrix.decompose(De.position,De.quaternion,De.scale),De.projectionMatrix.fromArray(ot.projectionMatrix),De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.viewport.set(Oe.x,Oe.y,Oe.width,Oe.height),L===0&&(O.matrix.copy(De.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Ae===!0&&O.cameras.push(De)}const Se=s.enabledFeatures;if(Se&&Se.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){h=n.getBinding();const L=h.getDepthInformation(fe[0]);L&&L.isValid&&L.texture&&m.init(L,s.renderState)}if(Se&&Se.includes("camera-access")&&_){e.state.unbindTexture(),h=n.getBinding();for(let L=0;L<fe.length;L++){const ot=fe[L].camera;if(ot){let Oe=p[ot];Oe||(Oe=new Sf,p[ot]=Oe);const De=h.getCameraImage(ot);Oe.sourceTexture=De}}}}for(let fe=0;fe<A.length;fe++){const Ae=w[fe],Se=A[fe];Ae!==null&&Se!==void 0&&Se.update(Ae,K,c||o)}nt&&nt(q,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),g=null}const $e=new Rf;$e.setAnimationLoop(rt),this.setAnimationLoop=function(q){nt=q},this.dispose=function(){}}}const ns=new Nn,wx=new Fe;function Ax(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,ff(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,M,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),u(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,y,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===en&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===en&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=e.get(p),M=y.envMap,v=y.envMapRotation;M&&(m.envMap.value=M,ns.copy(v),ns.x*=-1,ns.y*=-1,ns.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ns.y*=-1,ns.z*=-1),m.envMapRotation.value.setFromMatrix4(wx.makeRotationFromEuler(ns)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=M*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===en&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const y=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Rx(i,e,t,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,M){const v=M.program;n.uniformBlockBinding(y,v)}function c(y,M){let v=s[y.id];v===void 0&&(g(y),v=u(y),s[y.id]=v,y.addEventListener("dispose",m));const A=M.program;n.updateUBOMapping(y,A);const w=e.render.frame;r[y.id]!==w&&(d(y),r[y.id]=w)}function u(y){const M=h();y.__bindingPointIndex=M;const v=i.createBuffer(),A=y.__size,w=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,A,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,v),v}function h(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const M=s[y.id],v=y.uniforms,A=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let w=0,T=v.length;w<T;w++){const C=Array.isArray(v[w])?v[w]:[v[w]];for(let E=0,b=C.length;E<b;E++){const P=C[E];if(f(P,w,E,A)===!0){const O=P.__offset,H=Array.isArray(P.value)?P.value:[P.value];let W=0;for(let j=0;j<H.length;j++){const X=H[j],ie=_(X);typeof X=="number"||typeof X=="boolean"?(P.__data[0]=X,i.bufferSubData(i.UNIFORM_BUFFER,O+W,P.__data)):X.isMatrix3?(P.__data[0]=X.elements[0],P.__data[1]=X.elements[1],P.__data[2]=X.elements[2],P.__data[3]=0,P.__data[4]=X.elements[3],P.__data[5]=X.elements[4],P.__data[6]=X.elements[5],P.__data[7]=0,P.__data[8]=X.elements[6],P.__data[9]=X.elements[7],P.__data[10]=X.elements[8],P.__data[11]=0):(X.toArray(P.__data,W),W+=ie.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,O,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,M,v,A){const w=y.value,T=M+"_"+v;if(A[T]===void 0)return typeof w=="number"||typeof w=="boolean"?A[T]=w:A[T]=w.clone(),!0;{const C=A[T];if(typeof w=="number"||typeof w=="boolean"){if(C!==w)return A[T]=w,!0}else if(C.equals(w)===!1)return C.copy(w),!0}return!1}function g(y){const M=y.uniforms;let v=0;const A=16;for(let T=0,C=M.length;T<C;T++){const E=Array.isArray(M[T])?M[T]:[M[T]];for(let b=0,P=E.length;b<P;b++){const O=E[b],H=Array.isArray(O.value)?O.value:[O.value];for(let W=0,j=H.length;W<j;W++){const X=H[W],ie=_(X),V=v%A,oe=V%ie.boundary,de=V+oe;v+=oe,de!==0&&A-de<ie.storage&&(v+=A-de),O.__data=new Float32Array(ie.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=v,v+=ie.storage}}}const w=v%A;return w>0&&(v+=A-w),y.__size=v,y.__cache={},this}function _(y){const M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=48,M.storage=48):y.isMatrix4?(M.boundary=64,M.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),M}function m(y){const M=y.target;M.removeEventListener("dispose",m);const v=o.indexOf(M.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(const y in s)i.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}class Cx{constructor(e={}){const{canvas:t=Dm(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const y=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const v=this;let A=!1;this._outputColorSpace=Ct;let w=0,T=0,C=null,E=-1,b=null;const P=new ze,O=new ze;let H=null;const W=new Ce(0);let j=0,X=t.width,ie=t.height,V=1,oe=null,de=null;const Te=new ze(0,0,X,ie),ke=new ze(0,0,X,ie);let nt=!1;const rt=new nh;let $e=!1,q=!1;const K=new Fe,fe=new D,Ae=new ze,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let je=!1;function It(){return C===null?V:1}let L=n;function ot(S,U){return t.getContext(S,U)}try{const S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Wc}`),t.addEventListener("webglcontextlost",re,!1),t.addEventListener("webglcontextrestored",me,!1),t.addEventListener("webglcontextcreationerror",ee,!1),L===null){const U="webgl2";if(L=ot(U,S),L===null)throw ot(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Oe,De,ge,J,$,be,at,Qe,R,x,F,G,Z,z,Ee,se,xe,_e,Q,ce,Ue,we,he,Ge;function I(){Oe=new Bv(L),Oe.init(),we=new Mx(L,Oe),De=new Dv(L,Oe,e,we),ge=new xx(L,Oe),De.reversedDepthBuffer&&d&&ge.buffers.depth.setReversed(!0),J=new Vv(L),$=new ox,be=new yx(L,Oe,ge,$,De,we,J),at=new Uv(v),Qe=new kv(v),R=new Y0(L),he=new Lv(L,R),x=new zv(L,R,J,he),F=new Wv(L,x,R,J),Q=new Gv(L,De,be),se=new Iv($),G=new rx(v,at,Qe,Oe,De,he,se),Z=new Ax(v,$),z=new lx,Ee=new px(Oe),_e=new Cv(v,at,Qe,ge,F,f,l),xe=new _x(v,F,De),Ge=new Rx(L,J,De,ge),ce=new Pv(L,Oe,J),Ue=new Hv(L,Oe,J),J.programs=G.programs,v.capabilities=De,v.extensions=Oe,v.properties=$,v.renderLists=z,v.shadowMap=xe,v.state=ge,v.info=J}I();const ne=new Tx(v,L);this.xr=ne,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const S=Oe.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=Oe.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(S){S!==void 0&&(V=S,this.setSize(X,ie,!1))},this.getSize=function(S){return S.set(X,ie)},this.setSize=function(S,U,k=!0){if(ne.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=S,ie=U,t.width=Math.floor(S*V),t.height=Math.floor(U*V),k===!0&&(t.style.width=S+"px",t.style.height=U+"px"),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(X*V,ie*V).floor()},this.setDrawingBufferSize=function(S,U,k){X=S,ie=U,V=k,t.width=Math.floor(S*k),t.height=Math.floor(U*k),this.setViewport(0,0,S,U)},this.getCurrentViewport=function(S){return S.copy(P)},this.getViewport=function(S){return S.copy(Te)},this.setViewport=function(S,U,k,B){S.isVector4?Te.set(S.x,S.y,S.z,S.w):Te.set(S,U,k,B),ge.viewport(P.copy(Te).multiplyScalar(V).round())},this.getScissor=function(S){return S.copy(ke)},this.setScissor=function(S,U,k,B){S.isVector4?ke.set(S.x,S.y,S.z,S.w):ke.set(S,U,k,B),ge.scissor(O.copy(ke).multiplyScalar(V).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(S){ge.setScissorTest(nt=S)},this.setOpaqueSort=function(S){oe=S},this.setTransparentSort=function(S){de=S},this.getClearColor=function(S){return S.copy(_e.getClearColor())},this.setClearColor=function(){_e.setClearColor(...arguments)},this.getClearAlpha=function(){return _e.getClearAlpha()},this.setClearAlpha=function(){_e.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,k=!0){let B=0;if(S){let N=!1;if(C!==null){const te=C.texture.format;N=te===$c||te===Kc||te===Yc}if(N){const te=C.texture.type,ue=te===xn||te===qi||te===Yr||te===Kr||te===qc||te===jc,ve=_e.getClearColor(),pe=_e.getClearAlpha(),Ie=ve.r,Ne=ve.g,Re=ve.b;ue?(g[0]=Ie,g[1]=Ne,g[2]=Re,g[3]=pe,L.clearBufferuiv(L.COLOR,0,g)):(_[0]=Ie,_[1]=Ne,_[2]=Re,_[3]=pe,L.clearBufferiv(L.COLOR,0,_))}else B|=L.COLOR_BUFFER_BIT}U&&(B|=L.DEPTH_BUFFER_BIT),k&&(B|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",re,!1),t.removeEventListener("webglcontextrestored",me,!1),t.removeEventListener("webglcontextcreationerror",ee,!1),_e.dispose(),z.dispose(),Ee.dispose(),$.dispose(),at.dispose(),Qe.dispose(),F.dispose(),he.dispose(),Ge.dispose(),G.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",kn),ne.removeEventListener("sessionend",Eh),Ki.stop()};function re(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function me(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;const S=J.autoReset,U=xe.enabled,k=xe.autoUpdate,B=xe.needsUpdate,N=xe.type;I(),J.autoReset=S,xe.enabled=U,xe.autoUpdate=k,xe.needsUpdate=B,xe.type=N}function ee(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Y(S){const U=S.target;U.removeEventListener("dispose",Y),ye(U)}function ye(S){Be(S),$.remove(S)}function Be(S){const U=$.get(S).programs;U!==void 0&&(U.forEach(function(k){G.releaseProgram(k)}),S.isShaderMaterial&&G.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,k,B,N,te){U===null&&(U=Se);const ue=N.isMesh&&N.matrixWorld.determinant()<0,ve=Tp(S,U,k,B,N);ge.setMaterial(B,ue);let pe=k.index,Ie=1;if(B.wireframe===!0){if(pe=x.getWireframeAttribute(k),pe===void 0)return;Ie=2}const Ne=k.drawRange,Re=k.attributes.position;let Ye=Ne.start*Ie,lt=(Ne.start+Ne.count)*Ie;te!==null&&(Ye=Math.max(Ye,te.start*Ie),lt=Math.min(lt,(te.start+te.count)*Ie)),pe!==null?(Ye=Math.max(Ye,0),lt=Math.min(lt,pe.count)):Re!=null&&(Ye=Math.max(Ye,0),lt=Math.min(lt,Re.count));const Mt=lt-Ye;if(Mt<0||Mt===1/0)return;he.setup(N,B,ve,k,pe);let ft,ut=ce;if(pe!==null&&(ft=R.get(pe),ut=Ue,ut.setIndex(ft)),N.isMesh)B.wireframe===!0?(ge.setLineWidth(B.wireframeLinewidth*It()),ut.setMode(L.LINES)):ut.setMode(L.TRIANGLES);else if(N.isLine){let Le=B.linewidth;Le===void 0&&(Le=1),ge.setLineWidth(Le*It()),N.isLineSegments?ut.setMode(L.LINES):N.isLineLoop?ut.setMode(L.LINE_LOOP):ut.setMode(L.LINE_STRIP)}else N.isPoints?ut.setMode(L.POINTS):N.isSprite&&ut.setMode(L.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)no("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ut.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Oe.get("WEBGL_multi_draw"))ut.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Le=N._multiDrawStarts,vt=N._multiDrawCounts,et=N._multiDrawCount,nn=pe?R.get(pe).bytesPerElement:1,_s=$.get(B).currentProgram.getUniforms();for(let sn=0;sn<et;sn++)_s.setValue(L,"_gl_DrawID",sn),ut.render(Le[sn]/nn,vt[sn])}else if(N.isInstancedMesh)ut.renderInstances(Ye,Mt,N.count);else if(k.isInstancedBufferGeometry){const Le=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,vt=Math.min(k.instanceCount,Le);ut.renderInstances(Ye,Mt,vt)}else ut.render(Ye,Mt)};function dt(S,U,k){S.transparent===!0&&S.side===gn&&S.forceSinglePass===!1?(S.side=en,S.needsUpdate=!0,uo(S,U,k),S.side=mi,S.needsUpdate=!0,uo(S,U,k),S.side=gn):uo(S,U,k)}this.compile=function(S,U,k=null){k===null&&(k=S),p=Ee.get(k),p.init(U),M.push(p),k.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),S!==k&&S.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const B=new Set;return S.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const te=N.material;if(te)if(Array.isArray(te))for(let ue=0;ue<te.length;ue++){const ve=te[ue];dt(ve,k,N),B.add(ve)}else dt(te,k,N),B.add(te)}),p=M.pop(),B},this.compileAsync=function(S,U,k=null){const B=this.compile(S,U,k);return new Promise(N=>{function te(){if(B.forEach(function(ue){$.get(ue).currentProgram.isReady()&&B.delete(ue)}),B.size===0){N(S);return}setTimeout(te,10)}Oe.get("KHR_parallel_shader_compile")!==null?te():setTimeout(te,10)})};let tt=null;function $n(S){tt&&tt(S)}function kn(){Ki.stop()}function Eh(){Ki.start()}const Ki=new Rf;Ki.setAnimationLoop($n),typeof self<"u"&&Ki.setContext(self),this.setAnimationLoop=function(S){tt=S,ne.setAnimationLoop(S),S===null?Ki.stop():Ki.start()},ne.addEventListener("sessionstart",kn),ne.addEventListener("sessionend",Eh),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(U),U=ne.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,U,C),p=Ee.get(S,M.length),p.init(U),M.push(p),K.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),rt.setFromProjectionMatrix(K,Vn,U.reversedDepth),q=this.localClippingEnabled,$e=se.init(this.clippingPlanes,q),m=z.get(S,y.length),m.init(),y.push(m),ne.enabled===!0&&ne.isPresenting===!0){const te=v.xr.getDepthSensingMesh();te!==null&&Na(te,U,-1/0,v.sortObjects)}Na(S,U,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(oe,de),je=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,je&&_e.addToRenderList(m,S),this.info.render.frame++,$e===!0&&se.beginShadows();const k=p.state.shadowsArray;xe.render(k,S,U),$e===!0&&se.endShadows(),this.info.autoReset===!0&&this.info.reset();const B=m.opaque,N=m.transmissive;if(p.setupLights(),U.isArrayCamera){const te=U.cameras;if(N.length>0)for(let ue=0,ve=te.length;ue<ve;ue++){const pe=te[ue];wh(B,N,S,pe)}je&&_e.render(S);for(let ue=0,ve=te.length;ue<ve;ue++){const pe=te[ue];Th(m,S,pe,pe.viewport)}}else N.length>0&&wh(B,N,S,U),je&&_e.render(S),Th(m,S,U);C!==null&&T===0&&(be.updateMultisampleRenderTarget(C),be.updateRenderTargetMipmap(C)),S.isScene===!0&&S.onAfterRender(v,S,U),he.resetDefaultState(),E=-1,b=null,M.pop(),M.length>0?(p=M[M.length-1],$e===!0&&se.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function Na(S,U,k,B){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)k=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||rt.intersectsSprite(S)){B&&Ae.setFromMatrixPosition(S.matrixWorld).applyMatrix4(K);const ue=F.update(S),ve=S.material;ve.visible&&m.push(S,ue,ve,k,Ae.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||rt.intersectsObject(S))){const ue=F.update(S),ve=S.material;if(B&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Ae.copy(S.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),Ae.copy(ue.boundingSphere.center)),Ae.applyMatrix4(S.matrixWorld).applyMatrix4(K)),Array.isArray(ve)){const pe=ue.groups;for(let Ie=0,Ne=pe.length;Ie<Ne;Ie++){const Re=pe[Ie],Ye=ve[Re.materialIndex];Ye&&Ye.visible&&m.push(S,ue,Ye,k,Ae.z,Re)}}else ve.visible&&m.push(S,ue,ve,k,Ae.z,null)}}const te=S.children;for(let ue=0,ve=te.length;ue<ve;ue++)Na(te[ue],U,k,B)}function Th(S,U,k,B){const N=S.opaque,te=S.transmissive,ue=S.transparent;p.setupLightsView(k),$e===!0&&se.setGlobalState(v.clippingPlanes,k),B&&ge.viewport(P.copy(B)),N.length>0&&ho(N,U,k),te.length>0&&ho(te,U,k),ue.length>0&&ho(ue,U,k),ge.buffers.depth.setTest(!0),ge.buffers.depth.setMask(!0),ge.buffers.color.setMask(!0),ge.setPolygonOffset(!1)}function wh(S,U,k,B){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[B.id]===void 0&&(p.state.transmissionRenderTarget[B.id]=new qn(1,1,{generateMipmaps:!0,type:Oe.has("EXT_color_buffer_half_float")||Oe.has("EXT_color_buffer_float")?Yi:xn,minFilter:Ln,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ze.workingColorSpace}));const te=p.state.transmissionRenderTarget[B.id],ue=B.viewport||P;te.setSize(ue.z*v.transmissionResolutionScale,ue.w*v.transmissionResolutionScale);const ve=v.getRenderTarget(),pe=v.getActiveCubeFace(),Ie=v.getActiveMipmapLevel();v.setRenderTarget(te),v.getClearColor(W),j=v.getClearAlpha(),j<1&&v.setClearColor(16777215,.5),v.clear(),je&&_e.render(k);const Ne=v.toneMapping;v.toneMapping=Hi;const Re=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),p.setupLightsView(B),$e===!0&&se.setGlobalState(v.clippingPlanes,B),ho(S,k,B),be.updateMultisampleRenderTarget(te),be.updateRenderTargetMipmap(te),Oe.has("WEBGL_multisampled_render_to_texture")===!1){let Ye=!1;for(let lt=0,Mt=U.length;lt<Mt;lt++){const ft=U[lt],ut=ft.object,Le=ft.geometry,vt=ft.material,et=ft.group;if(vt.side===gn&&ut.layers.test(B.layers)){const nn=vt.side;vt.side=en,vt.needsUpdate=!0,Ah(ut,k,B,Le,vt,et),vt.side=nn,vt.needsUpdate=!0,Ye=!0}}Ye===!0&&(be.updateMultisampleRenderTarget(te),be.updateRenderTargetMipmap(te))}v.setRenderTarget(ve,pe,Ie),v.setClearColor(W,j),Re!==void 0&&(B.viewport=Re),v.toneMapping=Ne}function ho(S,U,k){const B=U.isScene===!0?U.overrideMaterial:null;for(let N=0,te=S.length;N<te;N++){const ue=S[N],ve=ue.object,pe=ue.geometry,Ie=ue.group;let Ne=ue.material;Ne.allowOverride===!0&&B!==null&&(Ne=B),ve.layers.test(k.layers)&&Ah(ve,U,k,pe,Ne,Ie)}}function Ah(S,U,k,B,N,te){S.onBeforeRender(v,U,k,B,N,te),S.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),N.onBeforeRender(v,U,k,B,S,te),N.transparent===!0&&N.side===gn&&N.forceSinglePass===!1?(N.side=en,N.needsUpdate=!0,v.renderBufferDirect(k,U,B,N,S,te),N.side=mi,N.needsUpdate=!0,v.renderBufferDirect(k,U,B,N,S,te),N.side=gn):v.renderBufferDirect(k,U,B,N,S,te),S.onAfterRender(v,U,k,B,N,te)}function uo(S,U,k){U.isScene!==!0&&(U=Se);const B=$.get(S),N=p.state.lights,te=p.state.shadowsArray,ue=N.state.version,ve=G.getParameters(S,N.state,te,U,k),pe=G.getProgramCacheKey(ve);let Ie=B.programs;B.environment=S.isMeshStandardMaterial?U.environment:null,B.fog=U.fog,B.envMap=(S.isMeshStandardMaterial?Qe:at).get(S.envMap||B.environment),B.envMapRotation=B.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Ie===void 0&&(S.addEventListener("dispose",Y),Ie=new Map,B.programs=Ie);let Ne=Ie.get(pe);if(Ne!==void 0){if(B.currentProgram===Ne&&B.lightsStateVersion===ue)return Ch(S,ve),Ne}else ve.uniforms=G.getUniforms(S),S.onBeforeCompile(ve,v),Ne=G.acquireProgram(ve,pe),Ie.set(pe,Ne),B.uniforms=ve.uniforms;const Re=B.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Re.clippingPlanes=se.uniform),Ch(S,ve),B.needsLights=Ap(S),B.lightsStateVersion=ue,B.needsLights&&(Re.ambientLightColor.value=N.state.ambient,Re.lightProbe.value=N.state.probe,Re.directionalLights.value=N.state.directional,Re.directionalLightShadows.value=N.state.directionalShadow,Re.spotLights.value=N.state.spot,Re.spotLightShadows.value=N.state.spotShadow,Re.rectAreaLights.value=N.state.rectArea,Re.ltc_1.value=N.state.rectAreaLTC1,Re.ltc_2.value=N.state.rectAreaLTC2,Re.pointLights.value=N.state.point,Re.pointLightShadows.value=N.state.pointShadow,Re.hemisphereLights.value=N.state.hemi,Re.directionalShadowMap.value=N.state.directionalShadowMap,Re.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Re.spotShadowMap.value=N.state.spotShadowMap,Re.spotLightMatrix.value=N.state.spotLightMatrix,Re.spotLightMap.value=N.state.spotLightMap,Re.pointShadowMap.value=N.state.pointShadowMap,Re.pointShadowMatrix.value=N.state.pointShadowMatrix),B.currentProgram=Ne,B.uniformsList=null,Ne}function Rh(S){if(S.uniformsList===null){const U=S.currentProgram.getUniforms();S.uniformsList=Jo.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function Ch(S,U){const k=$.get(S);k.outputColorSpace=U.outputColorSpace,k.batching=U.batching,k.batchingColor=U.batchingColor,k.instancing=U.instancing,k.instancingColor=U.instancingColor,k.instancingMorph=U.instancingMorph,k.skinning=U.skinning,k.morphTargets=U.morphTargets,k.morphNormals=U.morphNormals,k.morphColors=U.morphColors,k.morphTargetsCount=U.morphTargetsCount,k.numClippingPlanes=U.numClippingPlanes,k.numIntersection=U.numClipIntersection,k.vertexAlphas=U.vertexAlphas,k.vertexTangents=U.vertexTangents,k.toneMapping=U.toneMapping}function Tp(S,U,k,B,N){U.isScene!==!0&&(U=Se),be.resetTextureUnits();const te=U.fog,ue=B.isMeshStandardMaterial?U.environment:null,ve=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Kt,pe=(B.isMeshStandardMaterial?Qe:at).get(B.envMap||ue),Ie=B.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,Ne=!!k.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Re=!!k.morphAttributes.position,Ye=!!k.morphAttributes.normal,lt=!!k.morphAttributes.color;let Mt=Hi;B.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Mt=v.toneMapping);const ft=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ut=ft!==void 0?ft.length:0,Le=$.get(B),vt=p.state.lights;if($e===!0&&(q===!0||S!==b)){const Wt=S===b&&B.id===E;se.setState(B,S,Wt)}let et=!1;B.version===Le.__version?(Le.needsLights&&Le.lightsStateVersion!==vt.state.version||Le.outputColorSpace!==ve||N.isBatchedMesh&&Le.batching===!1||!N.isBatchedMesh&&Le.batching===!0||N.isBatchedMesh&&Le.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Le.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Le.instancing===!1||!N.isInstancedMesh&&Le.instancing===!0||N.isSkinnedMesh&&Le.skinning===!1||!N.isSkinnedMesh&&Le.skinning===!0||N.isInstancedMesh&&Le.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Le.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Le.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Le.instancingMorph===!1&&N.morphTexture!==null||Le.envMap!==pe||B.fog===!0&&Le.fog!==te||Le.numClippingPlanes!==void 0&&(Le.numClippingPlanes!==se.numPlanes||Le.numIntersection!==se.numIntersection)||Le.vertexAlphas!==Ie||Le.vertexTangents!==Ne||Le.morphTargets!==Re||Le.morphNormals!==Ye||Le.morphColors!==lt||Le.toneMapping!==Mt||Le.morphTargetsCount!==ut)&&(et=!0):(et=!0,Le.__version=B.version);let nn=Le.currentProgram;et===!0&&(nn=uo(B,U,N));let _s=!1,sn=!1,pr=!1;const xt=nn.getUniforms(),ln=Le.uniforms;if(ge.useProgram(nn.program)&&(_s=!0,sn=!0,pr=!0),B.id!==E&&(E=B.id,sn=!0),_s||b!==S){ge.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),xt.setValue(L,"projectionMatrix",S.projectionMatrix),xt.setValue(L,"viewMatrix",S.matrixWorldInverse);const $t=xt.map.cameraPosition;$t!==void 0&&$t.setValue(L,fe.setFromMatrixPosition(S.matrixWorld)),De.logarithmicDepthBuffer&&xt.setValue(L,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&xt.setValue(L,"isOrthographic",S.isOrthographicCamera===!0),b!==S&&(b=S,sn=!0,pr=!0)}if(N.isSkinnedMesh){xt.setOptional(L,N,"bindMatrix"),xt.setOptional(L,N,"bindMatrixInverse");const Wt=N.skeleton;Wt&&(Wt.boneTexture===null&&Wt.computeBoneTexture(),xt.setValue(L,"boneTexture",Wt.boneTexture,be))}N.isBatchedMesh&&(xt.setOptional(L,N,"batchingTexture"),xt.setValue(L,"batchingTexture",N._matricesTexture,be),xt.setOptional(L,N,"batchingIdTexture"),xt.setValue(L,"batchingIdTexture",N._indirectTexture,be),xt.setOptional(L,N,"batchingColorTexture"),N._colorsTexture!==null&&xt.setValue(L,"batchingColorTexture",N._colorsTexture,be));const cn=k.morphAttributes;if((cn.position!==void 0||cn.normal!==void 0||cn.color!==void 0)&&Q.update(N,k,nn),(sn||Le.receiveShadow!==N.receiveShadow)&&(Le.receiveShadow=N.receiveShadow,xt.setValue(L,"receiveShadow",N.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(ln.envMap.value=pe,ln.flipEnvMap.value=pe.isCubeTexture&&pe.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&U.environment!==null&&(ln.envMapIntensity.value=U.environmentIntensity),sn&&(xt.setValue(L,"toneMappingExposure",v.toneMappingExposure),Le.needsLights&&wp(ln,pr),te&&B.fog===!0&&Z.refreshFogUniforms(ln,te),Z.refreshMaterialUniforms(ln,B,V,ie,p.state.transmissionRenderTarget[S.id]),Jo.upload(L,Rh(Le),ln,be)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Jo.upload(L,Rh(Le),ln,be),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&xt.setValue(L,"center",N.center),xt.setValue(L,"modelViewMatrix",N.modelViewMatrix),xt.setValue(L,"normalMatrix",N.normalMatrix),xt.setValue(L,"modelMatrix",N.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){const Wt=B.uniformsGroups;for(let $t=0,Fa=Wt.length;$t<Fa;$t++){const $i=Wt[$t];Ge.update($i,nn),Ge.bind($i,nn)}}return nn}function wp(S,U){S.ambientLightColor.needsUpdate=U,S.lightProbe.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function Ap(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(S,U,k){const B=$.get(S);B.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),$.get(S.texture).__webglTexture=U,$.get(S.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:k,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){const k=$.get(S);k.__webglFramebuffer=U,k.__useDefaultFramebuffer=U===void 0};const Rp=L.createFramebuffer();this.setRenderTarget=function(S,U=0,k=0){C=S,w=U,T=k;let B=!0,N=null,te=!1,ue=!1;if(S){const pe=$.get(S);if(pe.__useDefaultFramebuffer!==void 0)ge.bindFramebuffer(L.FRAMEBUFFER,null),B=!1;else if(pe.__webglFramebuffer===void 0)be.setupRenderTarget(S);else if(pe.__hasExternalTextures)be.rebindTextures(S,$.get(S.texture).__webglTexture,$.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const Re=S.depthTexture;if(pe.__boundDepthTexture!==Re){if(Re!==null&&$.has(Re)&&(S.width!==Re.image.width||S.height!==Re.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");be.setupDepthRenderbuffer(S)}}const Ie=S.texture;(Ie.isData3DTexture||Ie.isDataArrayTexture||Ie.isCompressedArrayTexture)&&(ue=!0);const Ne=$.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ne[U])?N=Ne[U][k]:N=Ne[U],te=!0):S.samples>0&&be.useMultisampledRTT(S)===!1?N=$.get(S).__webglMultisampledFramebuffer:Array.isArray(Ne)?N=Ne[k]:N=Ne,P.copy(S.viewport),O.copy(S.scissor),H=S.scissorTest}else P.copy(Te).multiplyScalar(V).floor(),O.copy(ke).multiplyScalar(V).floor(),H=nt;if(k!==0&&(N=Rp),ge.bindFramebuffer(L.FRAMEBUFFER,N)&&B&&ge.drawBuffers(S,N),ge.viewport(P),ge.scissor(O),ge.setScissorTest(H),te){const pe=$.get(S.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+U,pe.__webglTexture,k)}else if(ue){const pe=U;for(let Ie=0;Ie<S.textures.length;Ie++){const Ne=$.get(S.textures[Ie]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ie,Ne.__webglTexture,k,pe)}}else if(S!==null&&k!==0){const pe=$.get(S.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,pe.__webglTexture,k)}E=-1},this.readRenderTargetPixels=function(S,U,k,B,N,te,ue,ve=0){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pe=$.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ue!==void 0&&(pe=pe[ue]),pe){ge.bindFramebuffer(L.FRAMEBUFFER,pe);try{const Ie=S.textures[ve],Ne=Ie.format,Re=Ie.type;if(!De.textureFormatReadable(Ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!De.textureTypeReadable(Re)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-B&&k>=0&&k<=S.height-N&&(S.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ve),L.readPixels(U,k,B,N,we.convert(Ne),we.convert(Re),te))}finally{const Ie=C!==null?$.get(C).__webglFramebuffer:null;ge.bindFramebuffer(L.FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(S,U,k,B,N,te,ue,ve=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pe=$.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ue!==void 0&&(pe=pe[ue]),pe)if(U>=0&&U<=S.width-B&&k>=0&&k<=S.height-N){ge.bindFramebuffer(L.FRAMEBUFFER,pe);const Ie=S.textures[ve],Ne=Ie.format,Re=Ie.type;if(!De.textureFormatReadable(Ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!De.textureTypeReadable(Re))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ye=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Ye),L.bufferData(L.PIXEL_PACK_BUFFER,te.byteLength,L.STREAM_READ),S.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ve),L.readPixels(U,k,B,N,we.convert(Ne),we.convert(Re),0);const lt=C!==null?$.get(C).__webglFramebuffer:null;ge.bindFramebuffer(L.FRAMEBUFFER,lt);const Mt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Im(L,Mt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Ye),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,te),L.deleteBuffer(Ye),L.deleteSync(Mt),te}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,k=0){const B=Math.pow(2,-k),N=Math.floor(S.image.width*B),te=Math.floor(S.image.height*B),ue=U!==null?U.x:0,ve=U!==null?U.y:0;be.setTexture2D(S,0),L.copyTexSubImage2D(L.TEXTURE_2D,k,0,0,ue,ve,N,te),ge.unbindTexture()};const Cp=L.createFramebuffer(),Lp=L.createFramebuffer();this.copyTextureToTexture=function(S,U,k=null,B=null,N=0,te=null){te===null&&(N!==0?(no("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),te=N,N=0):te=0);let ue,ve,pe,Ie,Ne,Re,Ye,lt,Mt;const ft=S.isCompressedTexture?S.mipmaps[te]:S.image;if(k!==null)ue=k.max.x-k.min.x,ve=k.max.y-k.min.y,pe=k.isBox3?k.max.z-k.min.z:1,Ie=k.min.x,Ne=k.min.y,Re=k.isBox3?k.min.z:0;else{const cn=Math.pow(2,-N);ue=Math.floor(ft.width*cn),ve=Math.floor(ft.height*cn),S.isDataArrayTexture?pe=ft.depth:S.isData3DTexture?pe=Math.floor(ft.depth*cn):pe=1,Ie=0,Ne=0,Re=0}B!==null?(Ye=B.x,lt=B.y,Mt=B.z):(Ye=0,lt=0,Mt=0);const ut=we.convert(U.format),Le=we.convert(U.type);let vt;U.isData3DTexture?(be.setTexture3D(U,0),vt=L.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(be.setTexture2DArray(U,0),vt=L.TEXTURE_2D_ARRAY):(be.setTexture2D(U,0),vt=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,U.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,U.unpackAlignment);const et=L.getParameter(L.UNPACK_ROW_LENGTH),nn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),_s=L.getParameter(L.UNPACK_SKIP_PIXELS),sn=L.getParameter(L.UNPACK_SKIP_ROWS),pr=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,ft.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,ft.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ie),L.pixelStorei(L.UNPACK_SKIP_ROWS,Ne),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Re);const xt=S.isDataArrayTexture||S.isData3DTexture,ln=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){const cn=$.get(S),Wt=$.get(U),$t=$.get(cn.__renderTarget),Fa=$.get(Wt.__renderTarget);ge.bindFramebuffer(L.READ_FRAMEBUFFER,$t.__webglFramebuffer),ge.bindFramebuffer(L.DRAW_FRAMEBUFFER,Fa.__webglFramebuffer);for(let $i=0;$i<pe;$i++)xt&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,$.get(S).__webglTexture,N,Re+$i),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,$.get(U).__webglTexture,te,Mt+$i)),L.blitFramebuffer(Ie,Ne,ue,ve,Ye,lt,ue,ve,L.DEPTH_BUFFER_BIT,L.NEAREST);ge.bindFramebuffer(L.READ_FRAMEBUFFER,null),ge.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(N!==0||S.isRenderTargetTexture||$.has(S)){const cn=$.get(S),Wt=$.get(U);ge.bindFramebuffer(L.READ_FRAMEBUFFER,Cp),ge.bindFramebuffer(L.DRAW_FRAMEBUFFER,Lp);for(let $t=0;$t<pe;$t++)xt?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,cn.__webglTexture,N,Re+$t):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,cn.__webglTexture,N),ln?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Wt.__webglTexture,te,Mt+$t):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Wt.__webglTexture,te),N!==0?L.blitFramebuffer(Ie,Ne,ue,ve,Ye,lt,ue,ve,L.COLOR_BUFFER_BIT,L.NEAREST):ln?L.copyTexSubImage3D(vt,te,Ye,lt,Mt+$t,Ie,Ne,ue,ve):L.copyTexSubImage2D(vt,te,Ye,lt,Ie,Ne,ue,ve);ge.bindFramebuffer(L.READ_FRAMEBUFFER,null),ge.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else ln?S.isDataTexture||S.isData3DTexture?L.texSubImage3D(vt,te,Ye,lt,Mt,ue,ve,pe,ut,Le,ft.data):U.isCompressedArrayTexture?L.compressedTexSubImage3D(vt,te,Ye,lt,Mt,ue,ve,pe,ut,ft.data):L.texSubImage3D(vt,te,Ye,lt,Mt,ue,ve,pe,ut,Le,ft):S.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,te,Ye,lt,ue,ve,ut,Le,ft.data):S.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,te,Ye,lt,ft.width,ft.height,ut,ft.data):L.texSubImage2D(L.TEXTURE_2D,te,Ye,lt,ue,ve,ut,Le,ft);L.pixelStorei(L.UNPACK_ROW_LENGTH,et),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,nn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,_s),L.pixelStorei(L.UNPACK_SKIP_ROWS,sn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,pr),te===0&&U.generateMipmaps&&L.generateMipmap(vt),ge.unbindTexture()},this.initRenderTarget=function(S){$.get(S).__webglFramebuffer===void 0&&be.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?be.setTextureCube(S,0):S.isData3DTexture?be.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?be.setTexture2DArray(S,0):be.setTexture2D(S,0),ge.unbindTexture()},this.resetState=function(){w=0,T=0,C=null,ge.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}const Qo={nocturne:[1510,341,1.14,7100,1.05,12,.71,.49,2.56,1.665,.51,1.85,0],fastback:[1630,254,.97,6e3,.92,9,.91,.59,2.744,1.5,.56,1.38,0],carbon:[1480,955,1.34,8500,1.08,15,.81,.42,2.7,1.684,.44,2.45,0],zonda:[1190,552,1.32,8e3,1.04,14.2,.72,.45,2.785,1.63,.43,2.12,0],aventador:[1700,515,1.22,8500,.97,13,.73,.44,2.7,1.71,.43,2.08,.31],amg:[1330,404,1.49,7600,1.12,15,.93,.38,2.63,1.69,.49,2.84,0],hybrid:[2080,395,1.02,6100,.88,10,1.16,.76,2.95,1.84,.5,1.44,.49],daytona:[1580,618,1.32,9500,1.06,14,.71,.41,2.65,1.69,.44,2.32,0]},uh=Object.keys(Qo);function If(i){const[e,t,n,s,r,o,a,l,c,u,h,d,f]=Object.hasOwn(Qo,i)?Qo[i]:Qo.nocturne;return{mass:e,power:t,grip:n,redline:s,steer:r,brake:o,drag:a,height:l,wheelbase:c,track:u,front:h,hz:d,awd:f}}function Lx(i){i.traverse(e=>{const t=e.material;!e.isMesh||!t.normalMap||(t.name==="Seat centre"&&(t.roughness=.74),t.name==="Carbon leather"&&(t.roughness=.55))})}const Uf={carbon:"#eab657",amg:"#58ddff",daytona:"#ffce38",zonda:"#ff6a37",nocturne:"#ff4d45",hybrid:"#69e2bd",aventador:"#ff971e"};function Nf(i,e){const t=document.createElement("canvas");t.width=i,t.height=e;const n=new sh(t);return n.colorSpace=Ct,n.generateMipmaps=!1,n.minFilter=Ot,{ctx:t.getContext("2d"),tex:n}}function Px(i,e){const{ctx:t,tex:n}=Nf(256,256),s=new yt(new wa(.061,48),new _n({map:n,toneMapped:!1}));s.name=e<0?"Tachometer RPM":"Speed MPH",s.position.set(-.369+e*.075,.695,-.357),i.add(s),t.translate(128,128);const r=o=>-3.77+4.4*o;return(o,a)=>{t.fillStyle="#101518",t.fillRect(-128,-128,256,256),t.textAlign="center",t.textBaseline="middle";const l=e<0?8:14;for(let c=0;c<=l*5;c++)t.save(),t.rotate(r(c/(l*5))),t.fillStyle=c>=30&&e<0?"#d65f36":"#d0dfce",t.fillRect(c%5?105:96,-1,c%5?7:16,2),c%5===0&&(t.translate(77,0),t.rotate(-r(c/(l*5))),t.font="bold 17px sans-serif",t.fillText(c/5*(e<0?1:10),0,0)),t.restore();t.fillStyle="#bdd2bf",t.font="12px sans-serif",t.fillText(e<0?"RPM × 1000":"MPH",0,42),t.save(),t.rotate(r(Math.min(1,e<0?a/8e3:o*.621371/140))),t.fillStyle="#ff592e",t.fillRect(-20,-2,120,4),t.restore(),t.fillStyle="#bbbcb5",t.beginPath(),t.arc(0,0,9,0,7),t.fill(),n.needsUpdate=!0}}function Dx(i,e){let t;if(i.traverse(l=>{l.material?.name==="Driver information"&&(t=l.material)}),!t)return;const{ctx:n,tex:s}=Nf(512,230);s.flipY=!1,t.map?.dispose(),t.map=t.emissiveMap=s,t.emissive.set(16777215),t.emissiveIntensity=.87,t.color.setScalar(.06),t.needsUpdate=!0;const r=If(e).redline,o=Uf[e],a=e==="amg"||e==="zonda";return(l,c,u)=>{n.fillStyle="#071015",n.fillRect(0,0,512,230),n.textAlign="center";const h=(d,f,g,_,m="#eef6ff")=>{n.fillStyle=m,n.font="bold "+_+"px sans-serif",n.fillText(d,f,g)};for(let d=0;d<32;d++)n.fillStyle=d/32<c/r?d>27?"#ff3324":o:"#24343f",n.fillRect(17+d*15,12,12,24);if(a)h(u,248,171,145,o),h(l,78,139,52),h(c,418,138,49),h("KM/H",78,179,22),h("RPM",420,179,22);else{const d=Math.PI*.8;n.lineWidth=9;for(const[f,g]of[[1,"#24343f"],[Math.min(1,c/r),o]])n.strokeStyle=g,n.beginPath(),n.arc(256,145,91,d,d+Math.PI*1.4*f),n.stroke();h(l,256,162,73),h("KM/H",256,196,21),h(u,81,156,73,o),h("GEAR",81,191,19),h(c,429,145,46),h("RPM",429,180,20,o)}s.needsUpdate=!0}}function Ix(i,e){const t=i.getObjectByName("Cockpit");if(!t||typeof document>"u"||!(e in Uf||e==="fastback"))return;Lx(t);const n=e==="fastback"?[-1,1].map(o=>Px(t,o)):[Dx(t,e)];let s="",r=0;return(o,a,l,c=.1)=>{if(r+=c,r<.083)return;r=0;const u=[Math.round(Math.abs(o)*3.6),Math.round((a||0)/25)*25,l===-1?"R":l||"N"];if(s!==u.join()){s=u.join();for(const h of n)h?.(...u);t.userData.instruments=u}}}const Ux=new Fe().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),qu=new D(0,.716,-.257),Nx=`
  uniform mat4 cabinVP;
  uniform highp sampler2DShadow cabinShadow;
  uniform float cabinStep;
  float sunThroughTrim(vec3 p,vec3 n,float cosine){
    if(cabinStep<=0.)return 1.;
    vec3 receiver=p+n*(.00042+cabinStep*(2.62-1.964*cosine));
    vec3 t=(cabinVP*vec4(receiver,1.)).xyz;
    t.z-=.00023;
    vec2 spread=vec2(.787,.352)*cabinStep;
    vec2 crosswise=vec2(-spread.y,spread.x);
    float taps=textureLod(cabinShadow,t+vec3(spread,0.),0.)
              +textureLod(cabinShadow,t-vec3(spread,0.),0.)
              +textureLod(cabinShadow,t+vec3(crosswise,0.),0.)
              +textureLod(cabinShadow,t-vec3(crosswise,0.),0.);
    return .25*taps;
  }
`;class Fx{constructor(e,t,n,s,r,o){this.u=e;const a=new rh(2,2,qi);a.compareFunction=Zc,a.magFilter=a.minFilter=Ot,this.target=new qn(2,2,{depthTexture:a,depthBuffer:!0,format:Ea,generateMipmaps:!1,minFilter:Ht,magFilter:Ht}),this.scene=new xf,this.scene.matrixWorldAutoUpdate=!1;const l=new yn({...t,uniforms:e,colorWrite:!1,side:gn});l.name="Compartment | sunlight",this.hosts=[n,r,o],this.column=s;for(const c of this.hosts){const u=new yt(c.geometry,l);u.matrixAutoUpdate=u.matrixWorldAutoUpdate=u.frustumCulled=!1,this.scene.add(u)}this.camera=new Ra(-1.24,1.24,1.24,-1.24,.15,4.35),this.lastSun=new D,this.local=new D,this.lastAngle=0,this.lastControls=new ze,this.active=!1}update(e,t=1024,n=!1,s=!1){const r=this.u,o=this.local.copy(r.sun.value).applyMatrix3(r.carInverse.value).normalize(),[a,l,c]=this.hosts,u=this.scene.children,h=o.distanceToSquared(this.lastSun),d=s?.0064:t>1100?.0024:.0043,f=r.controls.value;if(!n&&this.active&&this.target.width===t&&a.geometry===u[0].geometry&&h<d*d&&c.visible===u[2].visible&&Math.abs(this.lastAngle-l.rotation.z)<(s?.038:.026)&&Math.abs(f.z-this.lastControls.z)+Math.abs(f.w-this.lastControls.w)<.012&&Math.abs(f.x-this.lastControls.x)+Math.abs(f.y-this.lastControls.y)<.25)return;this.active=!0,this.lastSun.copy(o),this.lastAngle=l.rotation.z,this.lastControls.copy(f);const g=this.camera;g.position.copy(qu).addScaledVector(o,2.18),g.lookAt(qu),g.updateMatrixWorld(),r.cabinVP.value.multiplyMatrices(Ux,g.projectionMatrix).multiply(g.matrixWorldInverse),r.cabinStep.value=1/t,this.target.setSize(t,t);for(let m=0;m<3;m++){const p=this.hosts[m],y=u[m];y.geometry=p.geometry,y.visible=p.visible,y.matrixWorld.copy(p.matrix),m&&y.matrixWorld.premultiply(this.column.matrix)}const _=e.getRenderTarget();try{e.setRenderTarget(this.target),e.render(this.scene,g)}finally{e.setRenderTarget(_)}r.cabinShadow.value=this.target.depthTexture}}const Mc=`
  uniform vec3 sun, keyLight, bounce, mist, playerPos, playerDir;
  uniform float dusk, clock, under, rainCloud, shade;
  uniform sampler2D fields;
  float sat(float x){return clamp(x,0.,1.);}
  float sq(float x){return x*x;}
  vec3 safeNorm(vec3 x){return x*inversesqrt(max(1.e-8,dot(x,x)));}
  vec3 ambientLight(vec3 n,vec3 p){return bounce*(.847+.306*n.y+.055*n.x);}
  float surfaceLight(vec3 p,vec3 n){return shade;}
`,ju=`
  uniform float worldLevel;
  #ifdef ENVMAP_TYPE_CUBE_UV
  uniform sampler2D worldMap;
  #include <common>
  ${He.cube_uv_reflection_fragment}
  #endif
  vec3 seen(vec3 d,float lod){
    #ifdef ENVMAP_TYPE_CUBE_UV
    return min(textureCubeUV(worldMap,d,clamp(lod*.17,0.,1.)).rgb*worldLevel,vec3(9.));
    #else
    float soft=.04+.11*lod;
    vec3 c=mix(bounce*.42,mist,smoothstep(-soft,soft,d.y));
    c=mix(c,bounce*1.25,smoothstep(.02,.75,d.y)*.7);
    float glow=max(0.,dot(d,sun));
    return c*worldLevel+keyLight*pow(glow,mix(620.,9.,sat(lod*.18)))*.8*shade;
    #endif
  }
`,Ox=`
  uniform float modelID, sweep;
  uniform vec4 foldA, foldB;
  uniform vec4 wingRig[2];
  uniform vec2 wingRise;
  varying float bent;
  vec3 rail(vec2 xy){
    float u=xy.x/.815,t=xy.y/.974;
    float width=.815-(modelID>1.5?.178:.197)*t;
    float crown=sin(3.14159265*t);
    float h=mix(.773+.058*u*u,1.331-.061*u*u,t)+.009*crown;
    float y=mix(1.02-.409*u*u,.19-.18*u*u,t)+.029*crown;
    return vec3(u*width,h,-y);
  }
  vec3 wiper(vec2 arm,bool driver,float amount){
    float a=driver?.037+amount*1.584:.012+amount*1.271;
    vec2 axis=driver?vec2(-.652,.012):vec2(-.042,.002);
    vec2 plane=axis+mat2(cos(a),sin(a),-sin(a),cos(a))*arm;
    return rail(plane);
  }
  void crease(inout vec3 p,vec4 hit){
    float mag=hit.y;
    if(mag<=.0)return;
    vec2 uv=vec2(p.x-hit.x,-p.z-hit.z);
    float lobe=exp(-(uv.x*uv.x*hit.w+uv.y*uv.y*3.1));
    float onset=smoothstep(.949,1.35,-p.z);
    float strength=mag*lobe*onset;
    float crossfold=uv.y*20.+uv.x*8.+1.8*sin(uv.x*7.);
    float ridge=1.-abs(sin(crossfold));
    float wrinkle=.47*ridge*ridge+.26*sin(uv.x*38.-uv.y*8.)+.16*sin(uv.x*74.+uv.y*13.);
    p.y+=strength*(.18+.064*wrinkle-.23*smoothstep(-.02,.37,uv.y));
    p.z+=strength*(.224+wrinkle*.061);
    p.x-=strength*(.073*sign(hit.x)+.051*uv.x);
    bent=max(bent,strength);
  }
  vec3 movePanel(vec3 p,int id,vec2 coord){
    bent=0.;
    if(id>=40&&id<=43){
      bool driver=(id==40||id==42);
      if(sweep>0.)p+=wiper(coord,driver,sweep)-wiper(coord,driver,0.);
    }else if(p.z<-.889&&(id==18||id==44)){
      crease(p,foldA);
      crease(p,foldB);
    }
    return p;
  }
`,vl=Mc+Ox+`
  uniform float near0;
  attribute vec3 finish;
  uniform vec4 palms[2],sleeves[2],gripShade;
  uniform vec2 gripCurve;
  uniform vec3 wrists[2];
  uniform vec4 dialAngle;
  uniform vec2 shiftPull;
  uniform vec4 controls;
  uniform float clutch;
  vec3 twist(vec3 p,vec4 q){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
  varying vec2 st;
  varying vec3 localPos, worldPos, worldNormal, ray;
  varying float occ;
  varying float sunlight;
  flat varying int surface;
  #ifdef CABIN_PANE
  uniform vec3 cabinEye;
  uniform float cabinStep;
  varying vec4 dashReturn;
  // Reflect each vertex of the curved windscreen onto the actual top
  // roll of the dashboard. The coordinates follow dashboard.xsec() in
  // the modeller, so the demister slots move with the viewer.
  vec4 dashboardReflection(){
    vec3 incoming=safeNorm(position-cabinEye);
    vec3 r=reflect(incoming,normal);
    vec2 hit=position.xz+r.xz*((position.y-.782)/max(.21,-r.y));
    float v=hit.x/.811;
    float depth=-hit.y+.102*v*v-.024*cos(v*8.4823);
    float pad=smoothstep(.587,.748,depth)*(1.-smoothstep(.916,1.08,depth));
    pad*=1.-smoothstep(.749,.956,abs(v));
    float edge=1.-abs(dot(incoming,normal));
    float brightness=.791+.792*sunlight*max(.18,sun.y);
    float film=pad*(.023+.026*edge*edge)*(1.-under);
    return vec4(v,depth-.889+.121*v*v,brightness,film);
  }
  #endif
  vec3 rollPointer(vec3 d,vec2 cs){
    // Chart plane matches the 0.348 radian tilt of the instrument carrier.
    vec3 up=vec3(0.,cos(.348),-sin(.348));
    vec2 v=vec2(d.x,dot(d,up));
    vec2 change=mat2(cs.x,-cs.y,cs.y,cs.x)*v-v;
    return d+vec3(change.x,0.,0.)+up*change.y;
  }
  void main(){
    #ifdef CABIN_DEPTH
    // Opaque enamel lives on the switch cap beneath these masked quads.
    // Their transparent areas must never cast a rectangular shadow.
    if(finish.x==22.||finish.x==53.){
      gl_Position=vec4(0.,0.,2.,1.);
      return;
    }
    #endif
    vec3 displaced,posedNormal=normal;
    int role=int(finish.z+.5);
    occ=finish.y;
    if((finish.x>=45.&&finish.x<=53.)||finish.x==57.||finish.x==69.){
      int side=position.x>0.?1:0;
      float t=clamp((-.028-position.y)/.083,0.,1.);
      float arm=t*t*(3.-2.*t);
      vec4 palm=palms[side];
      vec4 pose=normalize(mix(palm,sleeves[side],arm));
      vec3 joint=vec3(sign(position.x)*.214,-.054,.074);
      vec3 offset=position-joint;
      float curve=gripCurve[side];
      if(abs(curve)>.00001&&position.y>-.087){
        // Follow the local bend of the hoop from the little finger to
        // the index. Account for the shear when lighting the leather.
        float reach=position.y>0.?.044:.028;
        float t=min(1.,abs(position.y)/reach);
        float u=min(1.,(position.y+.087)/.043);
        float s=t*t*(3.-2.*t),w=u*u*(3.-2.*u);
        offset.x+=curve*s*w;
        float slope=6.*(sign(position.y)*w*t*(1.-t)/reach+s*u*(1.-u)/.043);
        posedNormal.y-=curve*slope*normal.x;
      }
      displaced=wrists[side];
      if(position.y<-.028){
        // Integrate the wrist's turn along its centreline. Rotating every
        // sleeve ring around a single point kinks the cuff under full lock.
        // The finger joints stay anchored to the rim above the little finger.
        vec3 line=vec3(sign(position.x)*.272,-1.,.364);
        float distanceFromWrist=-position.y-.054;
        float handLength=.083*(t-t*t*t*(1.-.5*t))-.026;
        float armLength=distanceFromWrist-handLength;
        offset-=line*distanceFromWrist;
        displaced+=twist(line,palm)*handLength+twist(line,sleeves[side])*armLength;
        float lift=smoothstep(.02,.138,wrists[side].y);
        displaced.xy+=vec2(sign(position.x)*min(.034,.213*armLength),-.018*arm)*lift;
      }
      displaced+=twist(offset,pose);
      if(modelID<1.5&&position.z<.002&&abs(displaced.x)<.161&&displaced.y>-.062&&displaced.y<.094){
        // The index and middle fingers pull the blade. As the wheel turns,
        // the stationary paddle can also press the other finger pads.
        // Work in the pitched column frame, where Z points at the driver.
        float x=abs(displaced.x),y=displaced.y;
        float pull=side==0?shiftPull.x:shiftPull.y;
        float travel=pull*smoothstep(.081,.134,x);
        float reach=smoothstep(-.062,-.048,y)*(1.-smoothstep(.079,.094,y));
        float contact=reach*smoothstep(.094,.106,x)*(1.-smoothstep(.143,.161,x));
        float curl=role>=7?(1.-smoothstep(.143,.17,abs(position.x)))*(1.-smoothstep(-.032,.002,position.z)):0.;
        // Include the raised enamel inset. Ease the hide onto its face,
        // allowing 1.2 mm of softness at the point of contact.
        y-=modelID<.5?.003:.008;
        float cap=smoothstep(.022,.034,y)*(1.-smoothstep(.060,.071,y))*(1.-smoothstep(.132,.14,x));
        float depth=-.03822+.00144*cap+.00979*travel*(1.-curl)-displaced.z;
        float compression=.5*(depth+sqrt(depth*depth+5.33e-7));
        displaced.yz+=contact*(vec2(modelID<.5?-.00024:.00014,.00979)*travel*curl+vec2(0.,compression));
      }
      posedNormal=twist(posedNormal,pose);
      bent=0.;
    }else if(role>=11){
      bent=0.;
      displaced=position;
      if(role==14){
        float extension=(position.y-.347)*4.;
        displaced.xz+=controls.zw*clamp(extension,0.,1.);
        if(extension>0.&&extension<1.)
          posedNormal.y-=4.*dot(controls.zw,normal.xz);
      }else{
        float a=role==11?.225*controls.x:role==12?.172*controls.y:.316*clutch;
        vec2 axis=vec2(.475,-.611);
        mat2 pedal=mat2(cos(a),sin(a),-sin(a),cos(a));
        displaced.yz=axis+pedal*(position.yz-axis);
        posedNormal.yz=pedal*normal.yz;
      }
    }else if(role==9||role==10){
      bent=0.;
      int slot=role-9;
      vec4 f=wingRig[slot];
      mat2 spin=mat2(f.x,-f.y,f.y,f.x);
      displaced=position;
      displaced.xz=spin*position.xz+f.zw;
      posedNormal.xz=spin*normal.xz;
      if(wingRise[slot]<-1.)displaced=vec3(0.,0.,1.);
      else displaced.y+=wingRise[slot];
    }else if(role>0){
      bent=0.;
      if(role<=2){
        float pull=role==1?shiftPull.x:shiftPull.y;
        displaced=position+vec3(0.,.0024,.0095)*pull*smoothstep(.081,.134,abs(position.x+.345));
      }else{
        float a=role==3?dialAngle.x:role==4?dialAngle.y:role==5?dialAngle.z:dialAngle.w;
        float x=role==3?151.:role==4?-151.:role==5?-386.:386.;
        vec3 axis=vec3(-.345,.812,-.583);
        if(modelID>1.5)axis+=vec3(x/2400.,-.012,0.);
        else if(role==4||role==5)axis.x+=role==4?-.125:.125;
        vec2 cs=vec2(cos(a),sin(a));
        displaced=axis+rollPointer(position-axis,cs);
        posedNormal=rollPointer(normal,cs);
      }
    }else{
      int id=int(finish.x+.5);
      displaced=movePanel(position,id,uv);
      // Only the wheel uses column-local coordinates in this branch.
      if(abs(position.z)<.08&&abs(position.y)<.22&&abs(position.x)<.22){
        vec2 l=position.xy-gripShade.xy,r=position.xy-gripShade.zw;
        occ*=.577+.423*smoothstep(.0008,.0048,min(dot(l,l),dot(r,r)));
      }
      if(sweep>0.&&id>=40&&id<=43){
        float a=sweep*((id==40||id==42)?1.584:1.271);
        vec3 axis=vec3(0.,-.83,.55776);
        posedNormal=normal*cos(a)+cross(axis,normal)*sin(a)+axis*dot(axis,normal)*(1.-cos(a));
      }
      if(id==18&&bent>.006&&abs(normal.y)>.21){
        float amount=bent;
        vec3 dx=vec3(.003,-.003*normal.x/normal.y,0.);
        vec3 dz=vec3(0.,-.003*normal.z/normal.y,.003);
        vec3 x1=movePanel(position+dx,id,uv)-displaced;
        vec3 z1=movePanel(position+dz,id,uv)-displaced;
        posedNormal=normalize(cross(z1,x1));
        bent=amount;
      }
    }
    vec4 p=modelViewMatrix*vec4(displaced,1.);
    #ifndef CABIN_DEPTH
    localPos=position;
    worldPos=(modelMatrix*vec4(displaced,1.)).xyz;
    worldNormal=mat3(modelMatrix)*posedNormal;
    ray=transpose(mat3(viewMatrix))*p.xyz;
    vec3 n=dot(worldNormal,ray)>0.?-worldNormal:worldNormal;
    sunlight=surfaceLight(worldPos,safeNorm(n));
    surface=int(finish.x+.5);
    #ifdef CABIN_PANE
    dashReturn=surface==26&&cabinStep>0.?dashboardReflection():vec4(0.);
    #endif
    st=uv;
    #endif
    gl_Position=projectionMatrix*p;
    #ifndef CABIN_DEPTH
    if(near0>.06){
    // The cabin sits closer than any world's near plane. Keep it in front,
    // in the first hundredth of the depth range, whatever that plane is.
    float ahead=-p.z;
    gl_Position.z=ahead*(-1.+.01*(1.-.05/max(ahead,.02))/(1.-.05/9.));
    }
    #endif
  }
`,Yu=`
  varying vec2 st;
  varying vec3 localPos, worldPos, worldNormal, ray;
  varying float occ;
  flat varying int surface;
  uniform sampler2D beads;
  uniform mat3 carInverse;
  uniform float modelID, damp;
  uniform vec4 crashLight;
  float fifth(float x){return x*x*x*x*x;}
`,kx=`
  uniform vec4 skin[81];
  uniform vec3 tones[3];
  uniform float gain, screenGain, tag;
  uniform vec3 paintRGB, tunnelHue, cabinEye, brakeIndicators;
  uniform vec4 wingRig[2];
  uniform vec4 controls,dialAngle;
  uniform float odometer;
  varying float bent;
  varying float sunlight;
  uniform float rearOn;
  uniform sampler2D instruments, navigation, engraving, rearView, hideMap;
  uniform float chronoTime, driveLoad, lateralG, rainRate;
  uniform float revs;
  vec3 rear(bool wing,vec3 V,vec3 N){
    vec2 p=st-.5;
    bool left=localPos.x<0.;
    vec2 center=wing?vec2(left?.707:.293,.486):vec2(.5,.501);
    vec2 scale=wing?vec2(.44,.77):vec2(.853,.795);
    vec2 uv=center+vec2(-p.x,p.y)*scale*(1.+dot(p,p)*(wing?.128:.055));
    float live=1.;
    if(wing){
      // The image swings through twice the hinge angle. Reproject within
      // the shared 33-degree rear view and blend into the environment when
      // a bent casing points beyond the edges of the camera's frustum.
      vec2 hinge=wingRig[left?0:1].xy;
      if(abs(hinge.y)>.0001){
        float c=hinge.x*hinge.x-hinge.y*hinge.y,s=2.*hinge.x*hinge.y;
        float x=(.5-uv.x)*2.07349;
        float z=c-x*s;
        uv=.5+vec2(-(c*x+s)/2.07349,uv.y-.5)/max(.01,z);
        vec2 edge=min(uv,1.-uv);
        live=smoothstep(.0,.053,min(edge.x,min(edge.y,z)));
      }
    }
    vec3 env=seen(reflect(-V,N),2.).rgb;
    vec3 col=mix(env*.805,mix(env*.55,texture2D(rearView,uv).rgb*max(rearOn,1.),min(rearOn,1.)),live);
    float rim=min(.5-abs(p.x),.5-abs(p.y));
    col*=wing?vec3(.785,.859,.923):vec3(.893,.911,.924);
    col=mix(col,col*.37,smoothstep(.417,.524,abs(p.x))*.73);
    col+=.042*(1.-smoothstep(.0,.012,rim));
    col+=vec3(.019,.024,.027)+.034*env;
    if(wing){
      vec4 drops=texture2D(beads,st*vec2(.42,.215));
      col=mix(col,col*.38+pow(abs(drops.g-.5)*2.,3.)*.8,drops.b*damp*.48);
      float ownSide=(left?p.x:-p.x)-.411-(p.y+.37)*.132;
      float flank=live*smoothstep(-.012,.003,ownSide)*(1.-smoothstep(-.17,.109,p.y));
      vec3 body=paintRGB*(.396-.183*p.y)+col*.181;
      body+=.138*(1.-smoothstep(.001,.014,abs(ownSide-.017)));
      col=mix(col,body,flank);
    }else{
      // The glass is seen through the sloped backlight.
      float deck=smoothstep(.351,.46,-p.y+.162*p.x*p.x);
      float frame=smoothstep(.397,.483,p.y+.344*p.x*p.x);
      col=mix(col,vec3(.041,.045,.053),max(deck,frame)*.864);
    }
    return col;
  }
  float pointer(vec2 p,float a,float reach,float width){
    vec2 d=vec2(cos(a),sin(a));
    float l=clamp(dot(p,d),-.071,reach);
    float feather=max(.005,fwidth(p.y));
    return 1.-smoothstep(width,width+feather,length(p-d*l));
  }
  vec3 supplementary(int m){
    vec2 p=st-.5;
    float mark=texture2D(engraving,(st+vec2(float(m-54),1.))/8.,-.37).r;
    vec3 tint=m==54?vec3(.952,.96,.972):vec3(1.,.809,.527);
    float r=length(p);
    float grain=cos(r*309.)*(1.-smoothstep(.012,.029,fwidth(r)));
    vec3 col=vec3(.055,.058,.063)+vec3(.056,.051,.041)*(1.-2.*r)+.006*grain+mark*tint;
    float value=m==55?driveLoad:sat(.5+.25*lateralG);
    // The engravings use canvas Y-down coordinates. The needle pivots in
    // Y-up panel space. The neutral lateral-load mark is at twelve o'clock.
    float a=m==54?1.57079633-chronoTime*.104719755:
                  mix(-2.67663694,-6.75442421,value);
    if(m==54){
      float minutes=1.57079633-chronoTime*.00174533;
      // Keep the minute hand inside the numeral ring. The seconds hand
      // is a slender open-work needle, with its painted end on the ticks.
      col*=1.-.45*pointer(p-vec2(.014,-.017),minutes,.183,.017);
      col=mix(col,vec3(.864,.826,.756),pointer(p,minutes,.188,.011));
    }
    float rim=m==54?1.-smoothstep(.187,.222,r)+smoothstep(.366,.392,r):1.;
    float width=m==54?.0034+.0043*rim:.0085;
    col*=1.-.41*pointer(p-vec2(.009,-.014),a,.394,width+.003);
    float hand=pointer(p,a,m==54?.426:.4,width);
    float thru=1.-.61*mark*(1.-rim);
    col=mix(col,mix(vec3(.9,.26,.127),vec3(1.,.201,.071),rim),hand*thru);
    // Swaged centre boss and its polished highlight on the upper edge.
    float edge=1.-smoothstep(.032,.050,r);
    float crown=1.-smoothstep(.01,.025,r);
    vec3 boss=mix(vec3(.169,.146,.114),tint,smoothstep(.002,.034,p.y-p.x*.47));
    col=mix(col,mix(boss,vec3(.061,.067,.074),crown),edge);
    return col;
  }
  // The index floats a few millimetres above the dial. Project the arm
  // and its counterweight onto the print before adding the lens reflection.
  float pointerShadow(vec2 p,float a,bool tip){
    vec2 axis=vec2(cos(a),-sin(a));
    p-=vec2(.024,-.043);
    float reach=clamp(dot(p,axis),tip?.667:-.159,.951);
    float distance=length(p-axis*reach);
    float w=mix(.041,.015,reach);
    return 1.-smoothstep(w-.014,w+.055,distance);
  }
  // The lens is part of the dial shader. For each round instrument reconstruct
  // its local glass curvature from the same millimetre centres as the lathe.
  vec3 instrumentGlass(vec3 screen,int m,vec3 V,vec3 N,float fresnel){
    bool classic=modelID>1.5;
    bool watch=m>=54;
    bool roundDial=m==20&&classic;
    vec2 p=2.*(st-.5);
    float angle=0.;
    bool tip=false;
    if(roundDial){
      p*=vec2(480.,180.);
      if(classic){
        bool smallGauge=abs(p.x)>310.;
        angle=smallGauge?(p.x<0.?dialAngle.z:dialAngle.w):(p.x<0.?dialAngle.y:dialAngle.x);
        p.x-=sign(p.x)*(smallGauge?386.:151.);
        p/=smallGauge?71.:137.;
      }else if(abs(p.x)>177.){
        angle=p.x<0.?dialAngle.y:dialAngle.z;
        p.x-=sign(p.x)*300.;
        p/=108.;
      }else{
        angle=dialAngle.x;
        p/=158.;
        tip=true;
      }
    }
    float r=watch||roundDial?length(p):max(abs(p.x),abs(p.y));
    bool dome=(watch||roundDial)&&r<1.;
    vec3 E=carInverse*V;
    // A weak anti-reflective blue film catches the side windows. The crown
    // bows the source reflection and the deep return shades the upper rim.
    vec3 bulge=vec3(p.x,p.y*.94,-p.y*.341)*(dome?.123:.008);
    vec3 coated=safeNorm(N+transpose(carInverse)*bulge);
    vec3 rayOut=reflect(-V,coated);
    vec3 reflection=seen(rayOut,2.1).rgb;
    vec3 window=carInverse*rayOut;
    float high=smoothstep(.08,.996,p.y+.196*p.x-.21*E.x);
    float shade=dome?smoothstep(.741,.993,r):smoothstep(.867,1.,r);
    float lens=(dome?.73:.379)+high*.51;
    float falloff=1.-shade*(.231+.327*high);
    float key=under*.79+dusk*(1.-under)*.224;
    float luminance=m==21?.997:1.017;
    if(classic)luminance=m==21?1.042:1.;
    float h=p.y+.204*p.x+.17*E.x-.184*E.y+(dome?.184:0.)*r*r;
    float slash=smoothstep(.066,.145,h)*(1.-smoothstep(.155,.596,h));
    float ar=1.-smoothstep(.018,.064,abs(h-.773));
    vec3 film=vec3(.066,.082,.107)*(high*.41+slash*.38+ar*.29)*lens;
    // The light reflected from the rear glass moves across each bowed
    // lens independently as the view passes from one seat to the other.
    float horizon=window.y+.085*window.x-.052+.044*window.x*window.x;
    float flare=smoothstep(-.046,.029,horizon)*(1.-smoothstep(.049,.192,horizon));
    flare*=1.-smoothstep(.414,.81,abs(window.x));
    film+=reflection*(.029+.284*fresnel+.039*high+.067*flare);
    film+=mist*(.031+.037*high)*flare*lens;
    if(dome){
      // A silver crescent from the rolled glass edge under the leather brow.
      float lip=1.-smoothstep(.006,.026,abs(r-.926));
      float side=smoothstep(.24,.91,abs(p.x-.15*E.x));
      float edge=1.-smoothstep(.005,.023,abs(r-.965));
      film+=vec3(.116,.134,.15)*lip*smoothstep(-.23,.714,p.y-.47*p.x);
      film+=vec3(.154,.136,.112)*edge*side;
      film*=1.-.42*smoothstep(.487,.981,p.y+.17*E.y);
      if(roundDial){
        float ghost=pointerShadow(p,angle,tip);
        float spindle=tip?0.:1.-smoothstep(.093,.195,length(p-vec2(.025,-.054)));
        screen*=1.-.505*max(ghost,spindle);
        // A turned track at the outer edge catches oblique light.
        float edgeLight=smoothstep(.756,.911,r)*(1.-smoothstep(.921,.969,r));
        film+=vec3(.042,.038,.031)*edgeLight*sat(.5-.35*p.y+.45*p.x);
      }
    }
    if(roundDial&&r>=1.)film*=.284;
    vec3 glow=classic?vec3(1.,.693,.337):vec3(.527,.779,.941);
    return screen*falloff*luminance+film*(1.-.86*key)
          +glow*(.005+.019*key)*(1.-smoothstep(.88,1.,r));
  }
  // Navigation stays free of duplicated speed, gear and status overlays.
  // Oblique steering is the moment the driver needs an unbroken route.
  float glazingLight(vec3 p,vec3 S){
    // Intersect a sun ray with the sloping windshield and door aperture.
    // Only the interior receives these soft occluders.
    float t=(.773+.666*(p.z+1.02)-p.y)/max(.01,S.y-.666*S.z);
    vec3 f=p+S*t;
    float w=.815-.191*clamp((f.y-.773)/.554,.0,1.);
    float windscreen=(1.-smoothstep(w-.055,w+.015,abs(f.x)))
                    *(1.-smoothstep(1.238,1.311,f.y))*smoothstep(.753,.833,f.y);
    float x=sign(S.x);
    float u=(.806+.355*(.83-p.y)-p.x*x)/max(.01,abs(S.x)+.355*S.y);
    vec3 door=p+S*u;
    float side=smoothstep(-.61,-.508,door.z-(door.y-.83)*1.319)
               *smoothstep(.775,.871,door.y)*(1.-smoothstep(1.205,1.274,door.y));
    return max(windscreen,side);
  }
  // Intersect the reflected ray with the sloping windscreen, side opening
  // and rear light. Distances are left in homogeneous form so there is no
  // division at a grazing angle. The width is the reflected lobe's spread.
  vec3 reflectedOpenings(vec3 p,vec3 r,float spread){
    float k=r.y-.666*r.z;
    float toGlass=.773+.666*(p.z+1.02)-p.y;
    vec2 f=p.xy*k+r.xy*toGlass;
    float front=min(min(f.y-.79*k,1.287*k-f.y),
                    .804*k-abs(f.x)-.303*(f.y-.79*k));
    float sx=abs(r.x);
    vec2 d=p.zy*sx+r.zy*(.75-sign(r.x)*p.x);
    float rake=d.x+.59*sx-1.11*(d.y-.806*sx);
    float side=min(min(d.y-.798*sx,1.251*sx-d.y),min(rake,.683*sx-d.x));
    vec2 b=p.xy*r.z+r.xy*(1.09-p.z);
    float back=min(min(b.y-.814*r.z,1.183*r.z-b.y),.616*r.z-abs(b.x));
    vec3 edge=vec3(front,side,back);
    vec3 view=smoothstep(vec3(-spread),vec3(spread),edge);
    vec3 lit=view*vec3(1.,.98,.581);
    float open=max(lit.x,max(lit.y,lit.z));
    // Thin polished margins pick up the sky. Satin finishes see a wider
    // band and a softer return from the paint on the opposite door.
    float margin=max(front,max(side,back));
    float rail=1.-smoothstep(.0,spread*.82,abs(margin-.371*spread));
    float sideGlow=smoothstep(.04,.77,-r.x)*lit.y;
    return vec3(open,rail*open,sideGlow);
  }
  // Soft return from the nearest part of a backlit fascia. Both panels
  // are recessed, so the light cannot spill behind the carrier.
  float panelBounce(vec3 toPanel,vec3 n,float radius){
    toPanel.x-=clamp(toPanel.x,-radius,radius);
    float falloff=sq(sat(1.-5.86*dot(toPanel,toPanel)));
    falloff*=1.-smoothstep(.0,.034,toPanel.z);
    return falloff*(.132+sat(dot(n,safeNorm(toPanel))));
  }
  vec3 shiftStrip(){
    // One fibre optic set into smoked glass across the crown. The taper
    // grows continuously from the centre. It never flickers at redline.
    float x=abs(st.x-.5)*2.;
    float y=abs(st.y-.5);
    float r=length(vec2(max(0.,x-.944)*5.97,y));
    float face=1.-smoothstep(.26,.497,r);
    float bar=1.-smoothstep(.079,.247,r);
    float on=smoothstep(.555,.74,revs);
    float travel=.108+.856*smoothstep(.57,.917,revs);
    float lit=on*(1.-smoothstep(travel-.041,travel+.025,x));
    vec3 tone=mix(vec3(1.,.633,.247),vec3(1.,.117,.027),smoothstep(.871,.937,revs));
    float ridge=1.-smoothstep(.0,.118,abs(st.y-.806));
    vec3 glass=vec3(.043,.047,.051)+face*vec3(.017,.026,.032)+.105*ridge;
    return glass+tone*((.869*bar+.31*face)*lit+.041*bar);
  }
  void paint(){
    int m=surface;
    if(m>=40&&m<=44)m=m<42?4:3;
    if(m==53)m=22;
    vec3 V=-safeNorm(ray);
    vec3 N=safeNorm(worldNormal);
    if(dot(V,N)<0.)N=-N;
    vec3 R=reflect(-V,N);
    float nv=sat(dot(V,N));
    float fr=fifth(1.-nv);
    if(m==20||m==21){
      vec3 screen=m==20?texture2D(instruments,st,-.39).rgb:texture2D(navigation,st,-.26).rgb;
      gl_FragColor=vec4(instrumentGlass(screen,m,V,N,fr),.04);
      return;
    }
    if(m==22){
      float a=texture2D(engraving,st,-.413).r;
      vec2 key=floor(st*8.);
      bool badge=key.y==7.&&key.x<5.;
      float edge=clamp(.61*fwidth(a),.078,.257);
      float threshold=badge?.336:.263;
      float ink=smoothstep(threshold-edge,threshold+edge,a);
      if(ink<.081)discard;
      vec3 letters=surface==53?vec3(.749,.716,.652)*(.59+.41*occ):
                   mix(vec3(.851,.868,.866),vec3(.981,.846,.658),under*.67);
      if(modelID>1.5)letters=vec3(.881,.758,.519);
      if(badge&&surface==22)letters*=key.x==4.?.492:.817;
      if(all(equal(key,vec2(3.))))letters=vec3(1.,.254,.147);
      gl_FragColor=vec4(letters*(.79+.209*occ)*ink,.04);
      return;
    }
    if(m>=54&&m<=56){gl_FragColor=vec4(instrumentGlass(supplementary(m),m,V,N,fr),.04);return;}
    if(m==23){gl_FragColor=vec4(shiftStrip(),.04);return;}
    if(m==24||m==25){gl_FragColor=vec4(rear(m==25,V,N),.04);return;}
    if(m>=70&&m<=73){
      float state=m==70?brakeIndicators.x:m==71?brakeIndicators.y:m==72?brakeIndicators.z:rainRate;
      vec3 lens=m==73?vec3(.373,.84,1.):m==72?vec3(1.,.181,.065):vec3(1.,.621,.165);
      vec2 p=abs(st-.5);
      float rim=smoothstep(.271,.502,length(vec2(max(0.,p.x-.395)*4.2,p.y)));
      float led=smoothstep(.025,.324,state);
      float line=1.-smoothstep(.012,.188,abs(st.y-.755));
      vec3 body=vec3(.032,.036,.038)+lens*(.027+led*.834)*(1.-.42*rim);
      gl_FragColor=vec4(body+.083*fr+(.05+.124*led)*line,.04);
      return;
    }

    bool classic=modelID>1.5;
    bool track=modelID>.5&&!classic;
    vec3 base=vec3(.157,.162,.169);
    float spec=.064,smoothness=.21,metal=0.,grain=1.;
    bool suede=m==2||m==15||m==46||m==50||m==67;
    bool leather=(m>=45&&m<=47)||m==0||m==1||m==14||m==35||m==37||m==59||m==68||m==69||m==75||m==80||suede;
    bool exterior=m==18;
    bool brushed=m==6||m==8||m==31||m==58||m==64||m==76||m==79;
    vec3 thread=tones[0];
    vec3 lacquer=classic?vec3(.514,.226,.103):track?vec3(.758,.091,.045):vec3(.794,.405,.064);
    if(m==0)base=classic?vec3(.429,.241,.131):vec3(.127,.125,.12);
    else if(m==1)base=vec3(.199,.201,.205);
    else if(m==2)base=vec3(.155,.153,.149);
    else if(m==3){base=vec3(.056,.065,.072);spec=.027;}
    else if(m==4)base=vec3(.184,.19,.198);
    else if(m==5){base=vec3(.038,.042,.048);spec=.219;smoothness=.878;grain=.1;}
    else if(m==6||m==31){base=vec3(.622,.631,.635);metal=.763;spec=.671;smoothness=m==6?.567:.817;grain=.28;}
    else if(m==7){base=vec3(.794,.795,.771);metal=.967;spec=.917;smoothness=.935;grain=.14;}
    else if(m==8||m==29){base=vec3(.302,.308,.317);metal=.652;spec=.457;smoothness=.63;grain=.59;}
    else if(m==9){base=vec3(.144,.151,.159);spec=.177;smoothness=.755;grain=.4;}
    else if(m==10){base=lacquer;spec=.127;smoothness=.791;}
    else if(m==11||m==12){base=thread;spec=.065;smoothness=.327;}
    else if(m==13){base=vec3(.449,.242,.124);spec=.182;smoothness=.758;}
    else if(m==14){base=vec3(.533,.345,.197);}
    else if(m==15){base=classic?vec3(.508,.306,.179):vec3(.227,.224,.219);}
    else if(m==16||m==36){base=vec3(.169,.173,.18);spec=.101;smoothness=.499;}
    else if(m==17){base=vec3(.053,.06,.062);spec=.012;}
    else if(m==18){base=paintRGB;spec=.206;smoothness=.949;grain=.173;}
    else if(m==28){base=vec3(.967,.202,.045);spec=.138;smoothness=.632;}
    else if(m==30){base=vec3(.126,.133,.141);spec=.114;smoothness=.456;grain=.571;}
    else if(m==32){base=vec3(.086,.098,.107);}
    else if(m==33){base=vec3(.493,.172,.074);spec=.166;smoothness=.85;}
    else if(m==34){base=vec3(.845,.829,.751);spec=.156;smoothness=.831;grain=.1;}
    else if(m==35){base=classic?vec3(.543,.316,.172):vec3(.153,.155,.159);}
    else if(m==37){base=vec3(.138,.137,.14);}
    else if(m==38){base=vec3(.034,.042,.049);spec=.014;}
    else if(m==39){gl_FragColor=vec4(.58,.972,.643,.04);return;}
    else if(m==45)base=classic?vec3(.319,.171,.098):vec3(.128,.134,.139);
    else if(m==46)base=classic?vec3(.401,.239,.14):vec3(.179,.183,.186);
    else if(m==47){
      // The shield and wrist closure use different pieces of the hide.
      // A negative U marks the overlapping closure, wrapped from the
      // thumb side. The folded end is the only coloured part of the glove.
      if(st.x<0.){
        float tab=smoothstep(.048,.05,-st.x+.323*st.y);
        vec3 fold=classic?vec3(.393,.204,.096):track?vec3(.469,.071,.044):vec3(.329,.197,.107);
        base=mix(classic?vec3(.178,.088,.052):vec3(.083,.088,.093),fold,tab);
      }else{
        base=classic?vec3(.252,.124,.065):track?vec3(.101,.107,.116):vec3(.136,.138,.141);
        base*=.823+.177*smoothstep(.00073,.00412,st.x);
      }
    }
    else if(m==48)base=classic?vec3(.701,.486,.302):thread*(track?.848:.713);
    else if(m==49)base=vec3(.805,.784,.737);
    else if(m==50)base=classic?vec3(.148,.133,.127):vec3(.109,.116,.127);
    else if(m==51)base=classic?vec3(.764,.519,.313):vec3(.437,.439,.446);
    else if(m==52)base=vec3(.077,.085,.091);
    else if(m==57){base=classic?vec3(.775,.543,.346):vec3(.629,.577,.502);spec=.043;}
    else if(m==58){base=vec3(.728,.584,.387);metal=.752;spec=.724;smoothness=.728;grain=.24;}
    else if(m==59){base=classic?vec3(.486,.248,.117):vec3(.553,.322,.167);}
    else if(m==60){base=track?vec3(.527,.076,.031):classic?vec3(.438,.271,.118):vec3(.656,.414,.184);spec=.114;smoothness=.647;}
    else if(m==61||m==62){
      vec3 ink=m==62?vec3(1.,.199,.068):classic?vec3(.954,.86,.682):vec3(.939,.923,.852);
      // The selected R/N/D letter on the tunnel is coupled to the
      // position of the moving selector. The other marks are enamel.
      if(!classic&&localPos.x<-.025&&abs(localPos.y-.4512)<.00065&&abs(localPos.z+.236)<.033){
        float selected=1.-step(.009,abs(localPos.z+.236-.024*sign(controls.w)));
        ink=mix(vec3(.489,.507,.52),track?vec3(1.,.271,.112):vec3(1.,.759,.39),selected);
      }
      gl_FragColor=vec4(ink*(.797+.203*nv),.04);return;
    }
    else if(m==63){base=vec3(.054,.058,.063);spec=.174;smoothness=.847;grain=.142;}
    else if(m==64){base=vec3(.613,.602,.578);metal=.811;spec=.473;smoothness=.567;grain=.368;}
    else if(m==65){base=vec3(.349,.215,.132);spec=.169;smoothness=.689;}
    else if(m==66){base=vec3(.529,.503,.479);metal=.571;spec=.478;smoothness=.528;}
    else if(m==67){base=vec3(.183,.181,.178);}
    else if(m==68)base=classic?vec3(.251,.134,.069):vec3(.112,.111,.116);
    else if(m==69)base=classic?vec3(.163,.088,.054):vec3(.076,.081,.087);
    else if(m==74){base=vec3(.055,.399,.225);spec=.194;smoothness=.837;grain=.082;}
    else if(m==75){base=vec3(.369,.203,.121);grain=.679;}
    else if(m==76){base=vec3(.772,.739,.692);metal=.729;spec=.479;smoothness=.467;grain=.392;}
    else if(m==77){base=vec3(.748,.084,.049);spec=.139;smoothness=.704;grain=.089;}
    else if(m==78){base=vec3(.032,.039,.042);spec=.009;smoothness=.146;grain=.638;}
    else if(m==79){base=vec3(.746,.719,.685);metal=.884;spec=.69;smoothness=.748;grain=.161;}
    else if(m==80){base=vec3(.14,.138,.136);grain=.896;}
    else base=vec3(.21);
    // Each car dresses the same parts in its own hides, metals and paint.
    if(skin[m].a>0.)base=skin[m].rgb;
    if(surface==40||surface==41){
      base=vec3(.104,.112,.119);spec=.092;smoothness=.493;grain=.13;
    }
    if(surface==42||surface==43){
      base=vec3(.039,.042,.044);spec=.019;smoothness=.211;grain=.31;
    }

    vec3 trimPos=carInverse*ray+cabinEye;
    float below=1.-smoothstep(.42,.745,trimPos.y);
    // Hide, veneer and carbon are developed in metres in the modeller.
    // The full hoop and sweep over the dash retain their grain density
    // through every bend and around the far side of the steering rim.
    vec2 p=leather||m==9||m==13||m==65?st:localPos.xy+localPos.z*vec2(.462,.836);
    // The classic shift knob is turned from solid stock. Growth rings
    // curve through the blank and continue into the darker collar.
    if((m==13||m==65)&&classic&&abs(localPos.z+.236)<.044&&abs(localPos.x)<.034&&localPos.y>.548){
      vec3 cut=localPos-vec3(0.,.603,-.236);
      vec2 rings=vec2(dot(cut.xz,vec2(-.701,.713)),cut.y)+vec2(.042,.069);
      p=vec2(dot(cut.xz,vec2(.713,.701)),length(rings))+vec2(-.171,.491);
    }
    if(exterior)p=localPos.xz+localPos.y*vec2(.287,-.468);
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
    float sharp=1.-smoothstep(.0015,.0041,footprint);
    float scale=m>=45&&m<=47?14.36:suede?11.47:m==80?8.08:m==75?8.89:m==0?11.13:9.33;
    vec4 relief=exterior?texture2D(beads,p*1.693):
                         texture2D(hideMap,p*(leather?scale:6.84),-.22);
    float fleck=(relief.a-.5)*grain*(1.-.647*below);
    if(leather){
      // Construct a cotangent frame from eye-relative positions. Bumps follow
      // the moving grip without losing precision near the end of the road.
      vec3 rx=cross(dFdy(ray),N),ry=cross(N,dFdx(ray));
      vec2 dx=dFdx(p),dy=dFdy(p);
      vec3 tanU=rx*dx.x+ry*dy.x,tanV=rx*dx.y+ry*dy.y;
      float invScale=inversesqrt(max(1.e-19,max(dot(tanU,tanU),dot(tanV,tanV))));
      vec2 crease=(relief.rg-.5)*(suede?.128:.248);
      float height=relief.b-.742;
      if(suede){
        // The apparent shade of brushed microfibre reverses when it
        // is viewed against the nap, over a much larger scale than a pore.
        vec2 nap=texture2D(fields,p*vec2(4.21,3.54)).rg-.5;
        float brush=.62*nap.x+.38*nap.y;
        float tilt=dot(V,tanV)*invScale;
        base*=1.+fleck*.918+.155*height+brush*((m==50||m==15?.33:.72)-.35*tilt);
        smoothness=.169+.09*brush;
        spec=.06*(1.+.47*fleck+.51*brush);
        crease+=.107*nap;
      }else{
        base*=1.+fleck*.36+height*(m==80?.539:.348);
        smoothness=(m==35?.322:m==0?.489:.384)+.129*height;
        spec=(m==35?.068:.078)*(1.+.584*height+.308*fleck);
      }
      if(m==75){
        // Polished leather at nine and three, a subtler burnish over the crown.
        float wear=smoothstep(.621,.944,abs(localPos.x)/max(.01,length(localPos.xy)));
        float patina=texture2D(fields,p*vec2(1.924,4.311)).b-.5;
        smoothness+=.198+wear*.091+.096*patina;
        spec*=1.564+.431*wear+.59*patina;
        crease*=.826-.179*wear;
        base*=.889+wear*.101+.364*patina;
      }else if(m==80){
        smoothness-=.067;
        spec*=.759;
        crease*=1.13;
      }
      // Tumbled solid hides share the fine grain field. Vary their nap
      // with use, avoiding regular punched marks on the glove and bolster.
      if(m==47||m==59){
        smoothness+=m==59?.054:.037;
        crease*=.667;
        spec*=m==59?.83:.916;
      }else if(m==69){
        smoothness=.264;
        spec*=.43;
      }
      N=safeNorm(N+(tanU*crease.x+tanV*crease.y)*invScale);
      R=reflect(-V,N);
      nv=sat(dot(V,N));
      fr=fifth(1.-nv);
    }else if(m==9){
      // A fine 2/2 twill under clear resin. Soften the anisotropic thread
      // contrast before the weave gets small enough to alias in motion.
      vec2 uv=mat2(.806,-.592,.592,.806)*p*396.;
      vec2 frac=fract(uv);
      float crosswise=mod(floor(uv.x)+floor(uv.y),4.);
      float woven=sin((crosswise<2.?frac.x:frac.y)*3.14159);
      float sheen=(crosswise<2.?.706:1.192)*(.72+.28*woven);
      float focus=1.-smoothstep(.00081,.00226,footprint);
      vec2 xx=dFdx(uv),yy=dFdy(uv);
      float skew=2.*abs(xx.x*yy.y-xx.y*yy.x)/max(.000001,dot(xx,xx)+dot(yy,yy));
      focus*=smoothstep(.106,.693,skew)*(1.-.325*below);
      base*=mix(.895,sheen,focus);
      spec*=mix(1.,.704+.336*sheen,focus);
    }else if(m==13||m==65){
      // Fibres follow the figure of the walnut, with buried latewood
      // bands and a long satin reflection from the clear surface above it.
      vec2 figure=textureLod(fields,p*vec2(1.37,1.94),3.7).rg-.5;
      vec2 flow=p+vec2(.036*figure.x,.0136*figure.y+.0114*figure.x);
      vec2 ribbon=texture2D(fields,flow*vec2(1.088,13.3)).ba-.5;
      float phase=flow.y*198.+.754*ribbon.x+1.41*figure.y+1.227*figure.x;
      float band=1.-smoothstep(.032,.197,abs(fract(phase)-.5));
      band=mix(.22,band,1.-smoothstep(.151,.493,fwidth(phase)));
      float pore=texture2D(hideMap,flow*vec2(.748,5.86)).a-.5;
      float timber=1.+dot(figure,vec2(.849,.537))+dot(ribbon,vec2(.554,.399));
      float tone=timber+.321*sharp*pore-(.141+.167*ribbon.y)*band;
      base*=clamp(mix(1.,tone,classic?1.:.74),.394,1.704);
      base.gb*=1.+.107*figure.x-.084*band;
      spec*=.857+.173*ribbon.x+.101*pore;
    }else if(m==16||m==36||m==66){
      vec2 g=st*(m==66?vec2(22.,20.):classic?vec2(29.,16.):vec2(23.,20.));
      // Preserve the mean open area of the grille as the individual holes
      // get too small to resolve. A hex punch distinguishes the track bezel.
      float width=max(length(dFdx(g)),length(dFdy(g)));
      float focus=1.-smoothstep(.243,.682,width);
      g.x+=mod(floor(g.y),2.)*.5;
      vec2 q=abs(fract(g)-.5);
      float d=track&&m==16?max(q.x,dot(q,vec2(.5,.866))):length(q);
      float gap=mix(.309,1.-smoothstep(.194,.422,d),focus);
      float radial=length(st-.5);
      float rings=.834+(m==66?.166:.041)*focus*cos(109.*radial);
      base*=(1.-gap*.873)*rings;
      spec*=1.-gap*.948;
    }else if(m==29){
      vec2 cut=abs(fract(vec2(p.x+p.y,p.x-p.y)*307.)-.5);
      float diamond=smoothstep(.02,.337,min(cut.x,cut.y));
      base*=.774+sharp*.483*diamond;
      spec*=.675+sharp*.569*diamond;
    }else if(brushed){
      // Low-amplitude directional scuffing. A wrapped microtexture is
      // prefiltered by the texture unit, including at a grazing angle.
      float ordinate=p.y+.049*abs(p.x)+p.x*p.x*.187;
      // The centre casting on the classic is turned on a lathe, unlike
      // the lengthwise brushing on the stamped spokes around it.
      if(classic&&abs(localPos.z)<.061&&length(localPos.xy)<.0525)
        ordinate=length(localPos.xy);
      vec2 cut=vec2(p.x*.894,ordinate*7.7);
      float grainLine=texture2D(hideMap,cut*vec2(2.83,1.21),-.19).a-.5;
      float abrasion=.219*fleck+.337*sharp*grainLine;
      base*=1.+abrasion*.827;
      spec*=1.+abrasion*1.379;
    }else base*=1.+fleck*.149;

    float drip=relief.b*max(damp,rainRate);
    if(exterior){
      vec3 A=safeNorm(cross(N,abs(N.y)<.8?vec3(0,1,0):vec3(1,0,0)));
      N=safeNorm(N+(A*(relief.r-.5)+cross(N,A)*(relief.g-.5))*drip*.72);
      R=reflect(-V,N);
      base*=1.-drip*.17;
    }
    vec3 toSun=carInverse*sun;
    vec3 toSky=carInverse*R;
    float thru=exterior?1.:glazingLight(trimPos,toSun);
    float nl=max(dot(N,sun),0.);
    float trans=1.;
    if(!exterior&&thru>.001&&sunlight>.003)trans=sunThroughTrim(trimPos,carInverse*N,nl);
    float lit=sunlight*(exterior?1.:.032+thru*.933*trans);
    float nh=sat(dot(N,safeNorm(sun+V)));
    float shine=pow(nh,10.+128.*smoothness)*.44+pow(nh,32.+840.*smoothness*smoothness)*(.16+.96*smoothness);
    vec3 glint=seen(R,5.37-4.987*smoothness).rgb;
    vec3 ambient=ambientLight(N,worldPos);
    float cabinLustre=0.;
    if(!exterior){
      // Only a small part of the overhead world probe is visible from
      // the driver’s seat. Clip it against the actual window openings in
      // car space. Satin metal gets a soft return from the surround while
      // polished edges retain a sharper, much brighter reflection.
      float spread=.024+.226*sq(1.-smoothness)+(leather?.143:brushed?.057:0.);
      vec3 aperture=reflectedOpenings(trimPos,toSky,spread);
      float skyWindow=aperture.x;
      float rise=smoothstep(-.074,.304,toSky.y);
      float day=1.-under*.918;
      vec3 luminous=mix(mist,mix(mist,keyLight,.35),.42);
      vec3 lining=tones[1];
      vec3 roofReturn=mix(lining,vec3(.086,.082,.078),smoothstep(.15,.83,toSky.y));
      glint=glint*(.043+skyWindow*(.754+.131*rise));
      float windowReturn=(.115+.221*rise)*skyWindow+.152*aperture.z;
      float rail=(leather?.045:brushed?.29:.563)*aperture.y;
      glint+=day*(roofReturn*(1.-skyWindow)+luminous*(windowReturn+rail));
      if(brushed){
        // The roughened grain spreads the image of the sky across a
        // narrow facet. The lower edge takes a little of the warm trim.
        float lower=1.-smoothstep(-.426,.301,toSky.y);
        vec3 fill=mix(luminous*.139,lining*1.63,lower);
        glint+=day*fill*(.733+.327*abs(toSky.x));
        glint*=mix(vec3(.741,.762,.794),vec3(.938,.901,.857),lower);
      }
      if(m==58)glint*=vec3(1.,.817,.526);
      if(m==65||m==13)glint*=vec3(.953,.872,.789);
      vec3 localN=carInverse*N;
      float left=sat(dot(localN,normalize(vec3(-.808,.521,.26))));
      float fill=sat(dot(localN,normalize(vec3(.163,.86,-.607))));
      float right=sat(dot(localN,normalize(vec3(.848,.418,.14))));
      float depth=smoothstep(.513,.946,trimPos.y);
      float driver=1.-smoothstep(-.44,.453,trimPos.x);
      float nearSide=mix(right,left,driver);
      float farSide=mix(left,right,driver);
      ambient*=.614+.192*nl+.87*nearSide+.487*fill+.337*depth+.328*farSide;
      ambient+=mix(bounce*vec3(.2,.16,.13)+vec3(.012),mist*.17,nearSide)*(.69+.291*nearSide)*day;
      ambient*=mix(vec3(1.),vec3(1.071,1.,.934),day*(1.-.542*rainCloud));
      // The left door insert and right side of the tunnel return a little of
      // their colour into the lower dash. Both die away under the top pad.
      float bounce=sat(.39-.69*localN.y)*(.24+.87*abs(localN.x))*(1.-.821*under);
      ambient+=bounce*tones[1]*1.7;
      if(m==78)ambient*=.49;
      if(leather){
        float volume=.565*nearSide+.454*fill+.294*farSide;
        float sheen=sq(1.-nv)*(.604+.396*volume);
        float reflected=skyWindow*(.244+.756*volume);
        float rollover=sq(max(nearSide,.724*farSide))*sqrt(max(.0,1.-nv));
        float gloss=suede?.089:m==75?.103:m==80?.062:.057;
        if(suede)reflected*=.23;
        // The soft image of the sky at the top of the windscreen catches
        // the raised profile of a rolled hide. Use its angular size to
        // soften the hot spot, leaving only a grazing sheen on suede.
        vec3 localV=carInverse*V;
        vec3 pole=normalize(vec3(-.338,.535,-.775));
        float nhGlass=sat(dot(localN,safeNorm(localV+pole)));
        float specGlass=sq(sq(sq(sq(nhGlass))));
        float polish=m==75?.264:suede?.038:m==0?.113:.089;
        float bloom=mix(specGlass,sq(sq(specGlass)),.585);
        bloom*=.712+.611*sat(1.-nv);
        float wind=smoothstep(-.116,.168,toSky.y)*(1.-smoothstep(.324,.795,toSky.y));
        wind*=smoothstep(.237,.891,-toSky.z)*(.237+.763*skyWindow);
        bloom+=wind*(suede?.56:1.04);
        ambient+=luminous*(.287*bloom+.098*sq(nearSide))*day;
        if(m==45){
          // Supple top leather around the joints catches a narrow return
          // from the side window. The adjacent suede saddle stays matte.
          gloss=.102;
          reflected*=.69+.67*max(left,right);
        }
        cabinLustre=gloss*(1.249*sheen+.738*reflected+1.374*rollover)*(1.-.862*under);
        cabinLustre+=polish*bloom*(.64+.47*depth)*day*(1.-.289*rainCloud);
        ambient*=.846+.281*volume+.127*depth;
      }
    }
    float coat=mix(spec,exterior?.917:max(.18+.614*smoothness,metal),fr);
    vec3 col=base*(ambient+keyLight*nl*lit)*(1.-metal*.526);
    col+=glint*coat+keyLight*lit*spec*shine;
    if(leather)col=(col+mist*cabinLustre)*(1.+fleck*.155);
    if(m==11||m==12||m==57)col+=base*.161;
    if(m==48||m==49)col+=base*.083;
    if(m==60&&!classic)col+=tones[2]*(.6+.6*under+.3*dusk);
    if(exterior){
      col+=keyLight*(pow(nh,720.)*1.5+drip*pow(nh,146.)*2.9)*lit;
      col*=1.-(.14+.237*relief.a)*smoothstep(.237,.91,bent);
    }
    if(!exterior){
      // The centre tunnel leaves a channel of sky between the seats.
      // Its edges and the deep return under the dash cut that bounce
      // before it reaches the pedal box, especially at the bulkhead.
      float across=abs(trimPos.x);
      float well=smoothstep(.103,.263,across)*(1.-smoothstep(.37,.612,trimPos.y));
      float toe=1.-smoothstep(-.794,-.164,trimPos.z);
      float pad=smoothstep(.61,.837,across)*smoothstep(.341,.621,trimPos.y);
      float lap=.147*below+.129*(1.-smoothstep(.184,.433,trimPos.y));
      col*=1.-lap-.347*toe*well-.081*pad;
      float knees=1.-smoothstep(.024,.621,length(vec2(across-.392,trimPos.z+.485)*vec2(1.61,.91)));
      float underGlow=well*knees*(.071+.298*dusk+.133*under+.066*rainCloud);
      vec3 lightBar=tones[2];
      col+=underGlow*lightBar*(base+.046)*(.591+.277*max(.0,N.y));
      float night=max(under,.407*dusk);
      if(night>.004){
        vec3 n=carInverse*N;
        vec3 cluster=vec3(-.345,classic?.800:.812,-.583);
        vec3 centre=classic?vec3(.084,.752,-.467):track?vec3(.182,.733,-.509):vec3(.126,.749,-.502);
        float dialLight=panelBounce(cluster-trimPos,n,.136);
        float mapLight=panelBounce(centre-trimPos,n,.079);
        vec3 light=classic?vec3(1.,.693,.337)*(dialLight+.574*mapLight):
                    vec3(.823,.892,.932)*dialLight+vec3(.471,.665,.733)*mapLight;
        col+=light*night*.064*(base+.179);
      }
      vec3 heat=crashLight.xyz-worldPos;
      col+=vec3(.921,.322,.076)*(base+.126)*crashLight.w/(2.4+dot(heat,heat));
    }
    if(under>.01){
      // Tunnel lamps are centred four metres into each eight-metre bay.
      float station=odometer+dot(worldPos-playerPos,playerDir);
      float lamp=.5-.5*cos(.7853981634*station);
      float facing=sat(.49+.51*N.y);
      vec3 glow=tunnelHue*under;
      col+=glow*base*(.188+.349*lamp)*(.43+.61*facing)*(exterior?1.18:.683);
      if(R.y>.1&&coat>.079){
        vec3 spot=worldPos-playerPos+R*((6.28+playerPos.y-worldPos.y)/R.y);
        float side=abs(dot(spot,vec3(-playerDir.z,0.,playerDir.x)));
        float d=abs(mod(odometer+dot(spot,playerDir),8.)-4.);
        float intensity=exp(-2.39*abs(side-2.42)-1.44*max(.0,d-1.));
        col+=glow*intensity*coat*smoothstep(.113,.365,R.y)*(exterior?1.48:.384);
      }
    }
    float cavity=m>=45&&m<=53?.299:m==78?.083:.166;
    col*=mix(cavity,1.,occ);
    gl_FragColor=vec4(max(col,vec3(.0015)),1.);
  }
  void main(){
    paint();
    bool lit=surface==20||surface==21||surface==23||(surface>=54&&surface<=56)||(surface>=70&&surface<=73)||surface==39;
    gl_FragColor=vec4(gl_FragColor.rgb*(lit?screenGain:gain),tag);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,Bx=`
  uniform float gain, glassFilm;
  varying vec4 dashReturn;
  void main(){
    vec3 V=-safeNorm(ray),N=safeNorm(worldNormal);
    if(dot(V,N)<0.)N=-N;
    float nv=sat(dot(V,N)),fr=.021+.62*fifth(1.-nv);
    vec3 col=seen(reflect(-V,N),1.6);
    float a=fr*glassFilm;
    if(dashReturn.w>.0001){
      vec2 p=abs(dashReturn.xy);
      float slot=smoothstep(.035,.084,p.x)*(1.-smoothstep(.589,.647,p.x))*(1.-smoothstep(.006,.032,p.y));
      col=mix(col,bounce*.3*dashReturn.z*(1.-.741*slot),dashReturn.w/(a+dashReturn.w));
      a+=dashReturn.w;
    }
    // Ceramic border along the edge of the laminate.
    vec2 e=min(st,1.-st);
    float band=surface==26?1.-smoothstep(.012,.026,min(e.x*1.6,e.y)):0.;
    col=mix(col,vec3(.004),band);a=mix(a,.97,band);
    gl_FragColor=vec4(col*gain,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,xl={light:{vertexShader:`#define CABIN_DEPTH
`+vl,fragmentShader:"void main(){gl_FragColor=vec4(0.);}"},trim:{vertexShader:vl,fragmentShader:Mc+ju+Yu+Nx+kx},glass:{vertexShader:`#define CABIN_PANE
`+vl,fragmentShader:Mc+ju+Yu+Bx}},{sin:zr,cos:Hr,abs:ca,exp:Ff}=Math,bc=Hr(.164),ha=zr(.164),Sc=Hr(.257),ua=zr(.257),zx=Math.hypot(.171*(1-bc),.178*ha,.003*ha),Hx=Math.hypot(.171*(1-Sc),.178*ua,.003*ua);function Us(i,e,t,n){if(i===1){const r=t<0?.135:.149,o=(ca(e/.166)**3.52+ca(t/r)**3.52)**(-1/3.52);return n.set(o*e,o*t+(t<0?.008:.015)*t*t,.002*t)}let s=.178*t;return i===0&&s<-.126&&(s=-.126-(1-Ff((s+.126)/.018))*.018),n.set((i===0?.171:.178)*e,s,(i===0?-.003:-.006)*t)}function Vx(){const i=[new Bt,new Bt],e=new D(0,0,1),t=new Bt,n=new Bt,s=[new D,new D],r=[new Bt,new Bt],o=new ze(1,1,1,1),a=new D,l=new D,c=new D,u=new D,h=new D,d=new D;function f(y,M,v,A,w){if(Us(y,bc*v+M*ha*A,bc*A-M*ha*v,d),Us(y,Sc*v-M*ua*A,Sc*A+M*ua*v,w),y===0&&(d.y<-.126||w.y<-.126)){const T=eo.smoothstep(-Math.min(d.y,w.y),.126,.133),C=.164*(1+T*(zx/d.distanceTo(h)-1)),E=.257*(1+T*(Hx/w.distanceTo(h)-1)),b=Hr(C),P=zr(C),O=Hr(E),H=zr(E);Us(y,b*v+M*P*A,b*A-M*P*v,d),Us(y,O*v-M*H*A,O*A+M*H*v,w)}return w.sub(d).normalize()}const g=[0,1,2].map(y=>[-1,1].map(M=>{const v=f(y,M,M,0,new D),A=d.x-Us(y,M,0,h).x;return{tangent:v,arc:A}})),_=new Pe;function m(y,M){const v=ca(M)<.8?M:Math.sign(M)*(.8+.286*(1-Ff((.8-ca(M))/.286))),A=v-M,w=Hr(A),T=zr(A);t.setFromAxisAngle(e,v),n.setFromAxisAngle(e,M);for(let C=0;C<2;C++){const E=C?1:-1,b=E*w,P=E*T;if(Us(y,b,P,h),o.setComponent(C*2,h.x),o.setComponent(C*2+1,h.y),A===0)i[C].copy(t),_.setComponent(C,0);else{const H=g[y][C];c.copy(H.tangent).applyQuaternion(t),f(y,E,b,P,u).applyQuaternion(n),i[C].setFromUnitVectors(c,u).multiply(t),c.set(1,0,0).applyQuaternion(i[C]);const W=d.sub(h).applyQuaternion(n).dot(c)-H.arc;_.setComponent(C,eo.clamp(W*.86,-.009,.009))}a.set(E*.214,-.054,.074),l.set(E*.294,-.29,.138);const O=s[C].set(E*.043,-.054,.074).applyQuaternion(i[C]);O.add(h.applyQuaternion(n)),c.subVectors(l,a).normalize(),u.subVectors(l,O).normalize(),r[C].setFromUnitVectors(c,u)}}function p(){o.setScalar(1)}return{uniforms:{gripCurve:{value:_},palms:{value:i},sleeves:{value:r},wrists:{value:s},gripShade:{value:o}},pose:m,release:p}}function Of(i){let e=i|0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Gx(){const t=Of(13979910),n=new Float32Array(256*256),s=new Float32Array(256*256),r=new Float32Array(8192);for(let c=0;c<r.length;c++)r[c]=.08+.84*t();function o(c,u,h){const d=Math.floor(c),f=Math.floor(u);let g=9,_=9;for(let y=f-1;y<=f+1;y++)for(let M=d-1;M<=d+1;M++){const v=2*((y&h-1)*64+(M&h-1)),A=c-M-r[v],w=u-y-r[v+1],T=A*A+w*w;T<g?(_=g,g=T):T<_&&(_=T)}const m=Math.sqrt(_)-Math.sqrt(g),p=Math.min(1,m*6.67);return p*(2-p)*.65+.35*(1-g)}for(let c=0;c<256;c++)for(let u=0;u<256;u++){const h=2*Math.PI*u/256,d=2*Math.PI*c/256,f=.54*Math.sin(3*h+2*d)+.17*Math.sin(9*d-5*h),g=u*.125+.12*Math.sin(11*d+f)+.059*(t()-.5),_=c*.125+.148*Math.sin(8*h)+.067*(t()-.5)+f*.34,m=Math.abs(Math.sin(7*d+f*2.36+1.348*Math.sin(4*h-3*d))),p=Math.max(0,1-7.64*m)*Math.max(0,.817*Math.sin(3*h-d)+.246),y=o(g,_,32),M=o(2*g+.25,2*_+.33,64);n[c*256+u]=y*.533+M*.307+t()*.16-p*.219;const v=.437*Math.sin(2*h-3*d+Math.sin(7*h+d))+.31*Math.cos(4*h+5*d+1.38*Math.sin(3*d));s[c*256+u]=.5+.26*(y-.79)+.049*f+.058*v+.461*(t()-.5)-.313*p}const a=new Uint8ClampedArray(256*256*4);for(let c=0;c<256;c++)for(let u=0;u<256;u++){const h=(c*256+u)*4;a[h]=128+232*(n[c*256+(u-1&255)]-n[c*256+(u+1&255)]),a[h+1]=128+232*(n[(c-1&255)*256+u]-n[(c+1&255)*256+u]),a[h+2]=255*n[c*256+u],a[h+3]=255*s[c*256+u]}const l=new Ta(new Uint8Array(a.buffer),256,256,Qt,xn);return l.name="Cabin | milled hide grain",l.generateMipmaps=!0,l.minFilter=Ln,l.magFilter=Ot,l.anisotropy=2,l.wrapS=l.wrapT=Xi,l.needsUpdate=!0,l}function Wx(){const e=Of(5352247),t=new Uint8Array(16384*4);for(let s=0;s<4;s++){const r=new Float32Array(16384);for(let l=32,c=1;l>=4;l/=2,c*=.56){const u=128/l,h=Float32Array.from({length:u*u},e);for(let d=0;d<128;d++)for(let f=0;f<128;f++){const g=f/l,_=d/l,m=g|0,p=_|0,y=g-m,M=_-p,v=y*y*(3-2*y),A=M*M*(3-2*M),w=(T,C)=>h[C%u*u+T%u];r[d*128+f]+=c*((w(m,p)*(1-v)+w(m+1,p)*v)*(1-A)+(w(m,p+1)*(1-v)+w(m+1,p+1)*v)*A)}}let o=9,a=0;for(const l of r)o=Math.min(o,l),a=Math.max(a,l);r.forEach((l,c)=>{t[c*4+s]=255*(l-o)/(a-o)})}const n=new Ta(t,128,128,Qt,xn);return n.name="Cabin | soft noise",n.generateMipmaps=!0,n.minFilter=Ln,n.magFilter=Ot,n.wrapS=n.wrapT=Xi,n.needsUpdate=!0,n}const da={0:[68,"M34 0 C55 0 64 14 64 35 L64 65 C64 86 55 100 34 100 C13 100 4 86 4 65 L4 35 C4 14 13 0 34 0 Z"],1:[68,"M9 22 L38 1 L41 1 L41 105"],2:[68,"M4 28 C6 10 18 0 35 0 C53 0 64 10 64 26 C64 38 57 45 45 56 L4 94 L4 99 L68 99"],3:[68,"M5 24 C7 9 17 0 34 0 C53 0 63 10 63 24 C63 40 51 48 36 48 L23 48 M36 48 C53 48 65 56 65 74 C65 90 53 100 34 100 C15 100 4 90 3 74"],4:[68,"M47 -2 L2 68 L2 72 L71 72 M53 32 L53 105"],5:[68,"M63 1 L10 1 L6 48 C12 42 21 38 33 38 C54 38 65 50 65 68 C65 89 53 100 34 100 C17 100 5 92 3 77"],6:[68,"M61 20 C58 7 48 0 35 0 C15 0 4 14 4 42 L4 64 C4 87 15 100 35 100 C53 100 65 88 65 69 C65 52 53 39 35 39 C18 39 5 50 4 65"],7:[68,"M0 1 L65 1 L65 4 L21 102"],8:[68,"M34 47 C52 47 65 57 65 73 C65 89 53 100 34 100 C15 100 3 89 3 73 C3 57 16 47 34 47 Z M34 47 C51 47 61 38 61 23 C61 9 50 0 34 0 C18 0 7 9 7 23 C7 38 17 47 34 47 Z"],9:[68,"M7 80 C10 93 20 100 33 100 C53 100 64 86 64 58 L64 36 C64 13 53 0 33 0 C15 0 3 12 3 31 C3 48 15 61 33 61 C50 61 63 50 64 35"],A:[73,"M0 100 L35 0 L38 0 L73 100 M12 70 L61 70"],B:[65,"M3 1 L3 99 L35 99 C55 99 63 91 63 73 C63 56 54 48 36 48 L3 48 M36 48 C52 48 60 40 60 24 C60 9 51 1 36 1 L3 1"],C:[67,"M64 28 C62 9 52 0 34 0 C14 0 3 10 3 36 L3 64 C3 89 13 100 34 100 C53 100 62 92 64 72"],D:[69,"M3 1 L3 99 L31 99 C55 99 66 88 66 62 L66 38 C66 12 55 1 31 1 Z"],E:[58,"M58 1 L3 1 L3 99 L58 99 M3 48 L53 48"],F:[58,"M58 1 L3 1 L3 100 M3 48 L50 48"],G:[69,"M64 26 C62 9 52 0 34 0 C14 0 3 11 3 37 L3 63 C3 89 13 100 34 100 C56 100 65 88 65 67 L65 54 L35 54"],H:[69,"M3 0 L3 100 M3 48 L66 48 M66 0 L66 100"],I:[10,"M5 0 L5 100"],J:[53,"M0 79 C3 95 11 100 23 100 C42 100 50 90 50 71 L50 0"],K:[68,"M3 0 L3 100 M65 0 L3 67 M29 39 L68 100"],L:[57,"M3 0 L3 99 L57 99"],M:[87,"M3 100 L3 1 L6 1 L43 74 L44 74 L81 1 L84 1 L84 100"],N:[70,"M3 100 L3 0 L5 0 L65 100 L67 100 L67 0"],O:[69,"M34 0 C57 0 66 11 66 36 L66 64 C66 89 57 100 34 100 C12 100 3 89 3 64 L3 36 C3 11 12 0 34 0 Z"],P:[65,"M3 100 L3 1 L33 1 C53 1 62 9 62 30 C62 50 53 59 33 59 L3 59"],Q:[70,"M34 0 C57 0 66 11 66 36 L66 64 C66 89 57 100 34 100 C12 100 3 89 3 64 L3 36 C3 11 12 0 34 0 Z M43 76 L72 104"],R:[67,"M3 100 L3 1 L33 1 C53 1 62 9 62 29 C62 48 53 56 33 56 L3 56 M36 56 L66 100"],S:[64,"M60 19 C54 5 45 0 31 0 C13 0 4 8 4 24 C4 39 11 44 32 49 C54 54 61 59 61 74 C61 92 51 100 32 100 C14 100 6 94 1 81"],T:[67,"M0 1 L67 1 M33.5 1 L33.5 100"],U:[68,"M3 0 L3 67 C3 89 13 100 34 100 C55 100 65 89 65 67 L65 0"],V:[70,"M0 0 L34 100 L36 100 L70 0"],W:[100,"M0 0 L23 100 L25 100 L49 8 L51 8 L75 100 L77 100 L100 0"],X:[68,"M1 0 L67 100 M67 0 L1 100"],Y:[68,"M0 0 L34 56 L68 0 M34 56 L34 100"],Z:[63,"M1 1 L61 1 L61 4 L2 96 L2 99 L62 99"],a:[56,"M5 46 C7 34 15 28 29 28 C44 28 52 35 52 49 L52 103 M52 58 L29 58 C11 58 3 66 3 80 C3 92 11 100 24 100 C41 100 52 91 52 79"],b:[59,"M4 -4 L4 103 M4 55 C4 39 14 28 29 28 C46 28 55 40 55 60 L55 69 C55 89 46 100 29 100 C14 100 4 89 4 73"],c:[54,"M51 51 C49 36 41 28 28 28 C12 28 3 40 3 60 L3 68 C3 89 12 100 28 100 C41 100 49 92 51 77"],d:[59,"M55 -4 L55 103 M55 55 C55 39 45 28 30 28 C13 28 4 40 4 60 L4 69 C4 89 13 100 30 100 C45 100 55 89 55 73"],e:[57,"M53 81 C50 94 42 100 29 100 C12 100 3 88 3 69 L3 58 C3 39 13 28 29 28 C45 28 54 40 54 58 L54 64 L4 64"],f:[36,"M12 104 L12 18 C12 5 18 -1 31 -1 L38 -1 M-2 30 L36 30"],g:[59,"M55 25 L55 98 C55 117 45 126 29 126 C17 126 8 122 5 111 M55 55 C55 39 45 28 30 28 C13 28 4 40 4 60 L4 67 C4 86 13 97 30 97 C45 97 55 86 55 70"],h:[58,"M4 -4 L4 104 M4 55 C4 39 16 28 31 28 C46 28 54 38 54 54 L54 104"],i:[11,"M5.5 -4 L5.5 9 M5.5 25 L5.5 104"],j:[14,"M8 -4 L8 9 M8 25 L8 103 C8 119 2 126 -15 126"],k:[54,"M4 -4 L4 104 M53 26 L4 74 M23 55 L55 102"],l:[13,"M6 -4 L6 104"],m:[89,"M4 25 L4 104 M4 52 C4 38 14 28 26 28 C38 28 45 36 45 50 L45 104 M45 52 C45 38 55 28 67 28 C79 28 85 36 85 50 L85 104"],n:[58,"M4 25 L4 104 M4 55 C4 39 16 28 31 28 C46 28 54 38 54 54 L54 104"],o:[58,"M29 28 C46 28 55 39 55 59 L55 69 C55 89 46 100 29 100 C12 100 3 89 3 69 L3 59 C3 39 12 28 29 28 Z"],p:[59,"M4 25 L4 130 M4 55 C4 39 14 28 29 28 C46 28 55 40 55 60 L55 69 C55 89 46 100 29 100 C14 100 4 89 4 73"],q:[59,"M55 25 L55 130 M55 55 C55 39 45 28 30 28 C13 28 4 40 4 60 L4 69 C4 89 13 100 30 100 C45 100 55 89 55 73"],r:[36,"M4 25 L4 104 M4 57 C4 38 16 28 35 28"],s:[51,"M47 46 C45 35 38 28 25 28 C12 28 4 35 4 46 C4 55 11 60 26 63 C42 66 49 71 49 82 C49 94 39 100 25 100 C12 100 3 94 2 81"],t:[37,"M13 5 L13 82 C13 94 18 99 30 99 L37 99 M-1 30 L36 30"],u:[58,"M54 25 L54 103 M54 73 C54 89 42 100 27 100 C12 100 4 90 4 74 L4 25"],v:[54,"M0 26 L26 99 L28 99 L54 26"],w:[83,"M0 26 L18 99 L21 99 L40 30 L43 30 L62 99 L65 99 L83 26"],x:[52,"M1 26 L51 102 M51 26 L1 102"],y:[55,"M1 26 L28 99 M54 26 L25 107 C19 123 13 126 0 126"],z:[51,"M1 29 L48 29 L48 31 L3 96 L3 99 L51 99"],"°":[35,"M17 0 C38 0 38 31 17 31 C-4 31 -4 0 17 0 Z"],"%":[87,"M17 0 C38 0 38 35 17 35 C-4 35 -4 0 17 0 Z M70 65 C91 65 91 100 70 100 C49 100 49 65 70 65 Z M9 100 L78 0"],".":[12,"M6 85 L6 100"],":":[12,"M6 24 L6 39 M6 75 L6 90"],"'":[14,"M10 0 L5 26"],"/":[42,"M0 108 L42 -8"],"+":[60,"M0 50 L60 50 M30 20 L30 80"],"-":[53,"M0 52 L53 52"],"!":[13,"M6 0 L6 69 M6 86 L6 100"],"(":[26,"M24 -7 C7 10 3 29 3 50 C3 71 7 90 24 107"],")":[26,"M2 -7 C19 10 23 29 23 50 C23 71 19 90 2 107"],"×":[57,"M3 29 L54 80 M54 29 L3 80"]," ":[28,""]},Pr={0:[79,"M24 1 L55 1 C68 1 74 7 74 20 L74 80 C74 93 68 99 55 99 L24 99 C11 99 5 93 5 80 L5 20 C5 7 11 1 24 1 Z"],1:[79,"M8 25 L42 1 L51 1 L51 106"],2:[79,"M4 23 L4 19 C4 7 11 1 24 1 L56 1 C68 1 75 6 75 18 L75 29 C75 39 70 44 59 50 L16 72 C8 76 4 80 4 90 L4 99 L80 99"],3:[79,"M3 1 L56 1 C68 1 74 7 74 18 L74 29 C74 41 68 48 54 48 L24 48 M54 48 C69 48 75 55 75 68 L75 80 C75 93 68 99 55 99 L1 99"],4:[79,"M51 -2 L4 64 L4 72 L84 72 M58 33 L58 106"],5:[79,"M77 1 L9 1 L5 46 L53 46 C68 46 75 53 75 66 L75 79 C75 93 68 99 53 99 L1 99"],6:[79,"M70 1 L27 1 C11 1 5 9 5 26 L5 78 C5 93 11 99 26 99 L54 99 C68 99 75 93 75 79 L75 64 C75 51 68 45 54 45 L26 45 C13 45 5 52 5 65"],7:[79,"M0 1 L74 1 L74 10 L24 104"],8:[79,"M25 47 L54 47 C69 47 75 54 75 66 L75 80 C75 93 68 99 54 99 L25 99 C11 99 4 93 4 80 L4 66 C4 54 10 47 25 47 Z M25 47 C12 47 6 41 6 29 L6 18 C6 7 12 1 25 1 L54 1 C67 1 73 7 73 18 L73 29 C73 41 67 47 54 47"],9:[79,"M8 99 L52 99 C68 99 74 91 74 74 L74 22 C74 7 68 1 53 1 L25 1 C11 1 4 7 4 21 L4 36 C4 49 11 55 25 55 L53 55 C66 55 74 48 74 35"],N:[83,"M4 106 L4 1 L14 1 L69 99 L79 99 L79 -6"],R:[81,"M5 106 L5 1 L56 1 C69 1 75 7 75 20 L75 36 C75 49 69 55 56 55 L5 55 M43 55 L79 103"]},Xx={0:[59,"M29.5 0 C48 0 56 18 56 50 C56 82 48 100 29.5 100 C11 100 3 82 3 50 C3 18 11 0 29.5 0 Z"],1:[59,"M8 19 C18 16 26 9 31 1 L34 1 L34 99 M10 99 L56 99"],2:[59,"M4 28 C6 10 15 0 30 0 C46 0 55 11 55 25 C55 46 40 56 16 83 L3 98 L3 99 L59 99"],3:[59,"M4 24 C6 8 16 0 29 0 C44 0 54 9 54 23 C54 38 44 46 28 47 L21 47 M28 47 C46 48 56 57 56 73 C56 89 45 100 29 100 C13 100 4 89 2 74"],4:[59,"M46 104 L46 1 L43 1 L2 68 L2 71 L63 71"],5:[59,"M55 1 L10 1 L5 47 C12 40 21 37 29 37 C46 37 56 50 56 68 C56 88 46 100 29 100 C15 100 5 91 3 77"],6:[59,"M49 -1 C28 14 4 39 4 66 C4 87 13 100 30 100 C46 100 56 87 56 69 C56 51 46 38 30 38 C18 38 7 47 4 64"],7:[59,"M0 1 L56 1 L56 4 C37 33 23 71 19 104"],8:[59,"M29 47 C45 47 56 58 56 74 C56 89 45 100 29 100 C14 100 3 89 3 74 C3 58 14 47 29 47 Z M29 47 C43 47 53 37 53 23 C53 10 43 0 29 0 C15 0 6 10 6 23 C6 37 15 47 29 47 Z"],9:[59,"M10 101 C31 86 55 61 55 34 C55 13 46 0 29 0 C13 0 3 13 3 31 C3 49 13 62 29 62 C41 62 52 53 55 36"]},kf=i=>String(i).replace(/[–−]/g,"-").replace(/’/g,"'"),Ku=new Map,Bf={standard:da,race:Pr,classic:Xx},zf=(i,e)=>e[i]??da[i]??da[" "];function qx(i,e=22,t="standard"){const n=kf(i),s=Bf[t]??da;let r=0;for(let o=0;o<n.length;o++)r+=zf(n[o],s)[0]+(o?e:0);return r}function le(i,e,t,n,s,r="#f4f3ec",o=500,a="center",l="",c=999){const u=l==="race"||l==="classic"?l:"standard",h=Bf[u],d=String(o).startsWith("italic")||h===Pr,f=parseInt(String(o).replace("italic ",""),10)||500,g=s<24,_=9.4+(f-400)*.021+(g?2.45:0),m=l==="wide"?32:h===Pr?22:g?23:19,p=s*(h===Pr?.721:.699)/100,y=kf(e),M=qx(y,m,u),v=d?.137:0,A=.5*(_+v*100),w=Math.min(p,c/(M+2*A)),T=a==="center"?-M*.5:a==="right"?-M-A:A;if(typeof Path2D>"u"||typeof i.transform!="function"){i.lettering={family:u,tracking:m,stroke:_,origin:T,shear:v,width:w/s,height:p/s},i.textAlign=a,i.textBaseline="middle",i.font=(d?"italic ":"")+f+" "+s+"px Officina",i.fillStyle=r,i.fillText(String(e),t,n,c);return}i.save(),i.translate(t,n),i.transform(w,0,-v*w,p,0,0),i.translate(T,-50),i.lineCap="butt",i.lineJoin=h===Pr?"miter":"round",i.miterLimit=2.2,i.strokeStyle=r,i.lineWidth=_;for(let C=0;C<y.length;C++){const[E,b]=zf(y[C],h);if(b){let P=Ku.get(b);P||(P=new Path2D(b),Ku.set(b,P)),i.stroke(P)}i.translate(E+m,0)}i.restore()}const{PI:Xn,sin:li,cos:ci,round:jx,min:Yx}=Math,Fi=2*Xn,Ec=Xn*.716,Tc=Xn*2.284,Ke="#edece7",gt="#afb7ba",fa="#ffb551",Jt="#ff442b",io=[Xn*1.122,Xn*1.878],Kx=[Xn*.852,Xn*2.15];function ea(i,e){const t=document.createElement("canvas");return t.width=i,t.height=e,t.getContext("2d",{alpha:!1})}function wc(i,e){const t=new sh(i.canvas);return t.name=e,t}function an(i,e,t,n,s,r=Ke,o=1){i.strokeStyle=r,i.lineWidth=o,i.beginPath(),i.moveTo(e,t),i.lineTo(n,s),i.stroke()}function jt(i,e,t,n,s,r,o=0,a=0){i.beginPath(),i.roundRect(e,t,n,s,o),a?(i.lineWidth=a,i.strokeStyle=r,i.stroke()):(i.fillStyle=r,i.fill())}function We(i,e,t,n,s,r,o=Ke,a=1,l=!1){i.beginPath(),i.arc(e,t,n,s,r),l?(i.fillStyle=o,i.fill()):(i.strokeStyle=o,i.lineWidth=a,i.stroke())}function rr(i,e,t,n,s,r){const o=i.createLinearGradient(e,t,n,s);return r.forEach(([a,l])=>o.addColorStop(a,l)),o}function Dr(i,e,t,n,s=!1){const r=i.createRadialGradient(e-.13*n,t+.27*n,.08*n,e,t,n);r.addColorStop(0,s?"#211e18":"#182128"),r.addColorStop(.52,s?"#161513":"#101619"),r.addColorStop(.73,s?"#1f1b16":"#1b2024"),r.addColorStop(.92,s?"#100e0c":"#0a0d11"),r.addColorStop(1,"#050505"),We(i,e,t,n,0,Fi,r,0,!0);const o=s?.535:.558,a=rr(i,e,t-n*o,e,t+n*o,[[0,"#060709"],[.56,s?"#161511":"#111417"],[1,s?"#25201a":"#1b2025"]]);We(i,e,t,n*o,0,Fi,a,0,!0),We(i,e,t,n*o,0,Fi,s?"#3a3229":"#31393c",1.22),We(i,e,t,n*o+1.25,0,Fi,"#080909",1.18)}function $u(i,e,t,n){function s(r,o=8,a=!1){i.beginPath(),i.moveTo(t+r[0][0],n+r[0][1]);for(let l=1;l<r.length;l++)i.lineTo(t+r[l][0],n+r[l][1]);a?(i.fillStyle=Ke,i.fill()):(i.strokeStyle=Ke,i.lineWidth=o,i.stroke())}if(e===5)for(const r of[-1,1])s([[r*13,-18],[r*36,0],[r*13,18],[r*13,-18]],8);else if(e===6)s([[-33,23],[-22,-22],[0,-29],[22,-22],[33,23],[0,17],[-33,23]],6),s([[0,17],[16,-18]],7);else if(e===15)We(i,t,n+7,29,Xn*.79,Xn*2.21,Ke,8),s([[-6,14],[16,-8]],9);else if(e===16)for(const r of[-23,0,23])s([[-31,r],[31,r]],10);else if(e===18||e===19||e===26||e===27){const r=e===18||e===26?-1:1;s([[-r*12,-27],[r*14,0],[-r*12,27]],13)}else if(e===22)s([[0,-32],[31,0],[0,32],[-31,0],[0,-32]],7),s([[0,-14],[14,0],[0,14],[-14,0]],0,!0);else if(e===30)s([[-36,-10],[-18,-10],[8,-29],[8,29],[-18,10],[-36,10],[-36,-10]],7),We(i,t+10,n,13,-1,1,Ke,6),We(i,t+10,n,26,-1,1,Ke,6);else if(e===34){for(let r=0;r<4;r++){const o=Xn*.5*r;s([[4,-6],[8,-23],[17,-36],[31,-33],[34,-16],[25,-7],[10,3]].map(([a,l])=>[.69*(a*ci(o)-l*li(o)),a*li(o)+l*ci(o)]),0,!0)}We(i,t,n,6,0,Fi,Ke,0,!0)}else if(e===35)s([[0,-34],[31,27],[-31,27],[0,-34]],9),s([[0,-7],[10,13],[-10,13],[0,-7]],4);else if(e===46)s([[-33,23],[-22,-23],[33,-23],[22,23],[-33,23]],8),s([[-19,8],[18,8]],7);else if(e===47)We(i,t,n+4,30,-1.03,4.17,Ke,9),s([[0,-35],[0,5]],10);else if(e===51||e===52){s(e===51?[[-36,-19],[-21,-27],[0,-30],[21,-27],[36,-19],[26,19],[-26,19],[-36,-19]]:[[-33,-26],[33,-26],[33,19],[-33,19],[-33,-26]],5.8);for(const r of[-15,0,15])s([[r,34],[r+2,18],[r-2,7],[r,-8]],5.8),s([[r-6,-6],[r,-16],[r+6,-6]],0,!0)}else if(e===13||e===14||e===28||e===29||e===31||e===32)s([[-27,0],[27,0]],7.2),(e===13||e===29||e===32)&&s([[0,-27],[0,27]],7.2);else return!1;return!0}function $x(){const i=typeof Path2D>"u"?1:2,e=ea(768*i,768*i);e.scale(i,i),["DRIFT","V8","RACE","CLASSIC","AIRBAG","↔","◒","PIT","RS","TC","ABS","M","SPORT","+","–","◉","≡","LIM","‹","›","SET","RES","◈","TEL","SRC","OK","‹","›","−","+","◁","−","+","AUTO","◌","△","A/C","SYNC","MAX","ABS","TC","BRAKE","RAIN","4","5","6","▰","◴"].forEach((n,s)=>{const r=s%8*96+48,o=Math.floor(s/8)*96+48;if($u(e,s,r,o))return;const a=s>=39&&s<=42,l=a?1.28:n.length===1?1:s<5?1.6:s<11?1.55:s<33?1.72:1.51;e.save(),e.translate(r,o),e.scale(1,l),le(e,n,0,0,n.length>1?a?39:32:57,Ke,570,"center",s<4?"wide":"",82),e.restore()});for(let n=0;n<3;n++){const s=48+96*n,r=624;if(n===0){for(let o=0;o<60;o++){const a=o*Fi/60,l=o%5===0?38:42;an(e,s+l*ci(a),r+l*li(a),s+45*ci(a),r+45*li(a),Ke,o%5===0?2:1)}for(const[o,a,l]of[["60",0,-29],["30",0,29],["15",27.5,0],["45",-27.5,0]])le(e,o,s+a,r+l,12.7,Ke,507);We(e,s,r,18,0,Fi,"#656565",.8),We(e,s,r,20,0,Fi,"#404040",.45)}else{const[o,a]=Kx;for(let l=0;l<=16;l++){const c=o+(a-o)*l/16,u=l%4===0?35:39;an(e,s+u*ci(c),r+u*li(c),s+44*ci(c),r+44*li(c),Ke,l%4===0?2:1),l%4===0&&le(e,n===1?l*6.25:(l-8)/4,s+27*ci(c),r+27*li(c),11.7,Ke,540,"center","classic")}le(e,n===1?"Load %":"Lat. g",s,r+20.5,11.5,Ke,500)}}for(let n=51;n<=52;n++)$u(e,n,48+96*(n%8),624);return wc(e,"Wheel | engraving masks")}function yl(i,e,t,n,s,r,o,a,l,c=!1,u=[Ec,Tc]){Dr(i,e,t,n,c);const[h,d]=u,f=d-h,g=u===io,_=!g&&s>=180,m=n<82,p=n*.935;if(a>0){const y=h+f*Yx(.999,a),M=h+f*a*(g?1:.92);We(i,e,t,n*.894,M,d,c?"#91422c":"#af291d",n*.098),We(i,e,t,n*.94,M,d,c?"#e08e62":"#ff623f",1.72),g||We(i,e,t,n*.894,y,d,c?"#bd5833":"#f14829",n*.097)}for(let y=0;y<=r*o;y++){const M=y/(r*o),v=h+f*M,A=ci(v),w=li(v),T=y%o===0,C=T?.815:.893,E=T?l:c?"#bbb099":"#9fa8af",b=T?m?2.16:c?2.87:3.26:m?1.13:1.55;if(T&&!m&&an(i,e+A*p+1,t+w*p+2,e+A*n*C+1,t+w*n*C+2,"#090905",b+1.25),an(i,e+A*p,t+w*p,e+A*n*C,t+w*n*C,E,b),!T)continue;const P=n*(g?m?.189:.153:_?c?.154:.165:.18),O=n*(g?.595:_?.661:.672),H=c&&_?M===0?.08:M===1?-.08:0:0,W=!c&&!_&&!g?n*.029:0,j=g?n*.386:_?n*.274:99;le(i,jx(s*M),e+ci(v+H)*O,t+li(v+H)*O-W,P,l,c?464:498,"center",c?"classic":"",j)}}const{PI:pt,cos:Li,sin:Pi,min:Zx,max:Hf,round:fn}=Math,mt=pt*2,Ft=(i,e=0,t=1)=>Hf(e,Zx(t,i)),Cn=(i,e,t)=>i+(e-i)*t,Bn=(i,e,t,n="#0b0d10",s="#040506")=>{i.fillStyle=rr(i,0,0,0,t,[[0,n],[1,s]]),i.fillRect(0,0,e,t)},En=(i,e,t,n,s,r="#ff4a26",o=5,a=-.16)=>{i.save(),i.translate(e,t),i.rotate(s),i.shadowColor="rgba(0,0,0,.8)",i.shadowBlur=7,i.shadowOffsetX=5,i.shadowOffsetY=6,i.beginPath(),i.moveTo(a*n,-o*.8),i.lineTo(n*.2,-o*.7),i.lineTo(n*.95,-1.1),i.lineTo(n*.95,1.1),i.lineTo(n*.2,o*.7),i.lineTo(a*n,o*.8),i.closePath(),i.fillStyle=r,i.fill(),i.restore(),We(i,e,t,n*.115,0,mt,rr(i,e,t-n*.12,e,t+n*.12,[[0,"#454b50"],[.5,"#17191c"],[1,"#050506"]]),0,!0),We(i,e,t,n*.115,0,mt,"#5a6167",1.4)},un=(i,e,t,n,s,r,o,a,l,{tone:c=Ke,limit:u=2,size:h=.17,long:d=.13,at:f=.7,hot:g=Jt}={})=>{for(let _=0;_<=o*a;_++){const m=_/(o*a),p=Cn(s,r,m),y=_%a===0,M=n*(y?1-d:1-d*.5),v=m>=u?g:y?c:"#8b949b";if(an(i,e+Li(p)*n*.985,t+Pi(p)*n*.985,e+Li(p)*M,t+Pi(p)*M,v,y?n*.024:n*.011),y&&l){const A=l(_/a);A!==""&&le(i,A,e+Li(p)*n*f,t+Pi(p)*n*f,n*h,m>=u?g:c,540)}}},oi=[pt*.75,pt*2.25],is=(i,e=oi)=>Cn(e[0],e[1],Ft(i)),Ei=(i,e,t,n,s,r,o,a="#1c2126")=>{jt(i,e,t,n,s,a,s/2),r>.02&&jt(i,e,t,Hf(s,n*Ft(r)),s,o,s/2)},Zu=(i,e,t,n,s,r=24,o=Ke)=>{le(i,e,n,s-r*.95,r*.62,gt,480),le(i,t,n,s,r,o,560)},Ti=(i,e,t,n,s=52)=>{const r=[[e.hand>.1,"(P)",Jt],[e.abs>.05,"ABS",fa],[e.tcs>.05,"TC",fa],[e.damage>.45,"SVC",Jt]].filter(o=>o[0]);r.forEach(([,o,a],l)=>le(i,o,t+(l-(r.length-1)/2)*s,n,20,a,620))},Jx={daytona:{w:1400,h:398,limit:9500,plate(i,e,t,n){Bn(i,e,t,"#0c0a0b","#020202"),We(i,700,204,186,0,mt,rr(i,0,18,0,390,[[0,"#e9b91c"],[1,"#a97a06"]]),0,!0),We(i,700,204,176,0,mt,"#0a0a0b",0,!0),Dr(i,700,204,170),un(i,700,204,170,...oi,10,5,s=>s,{limit:.92,size:.17}),le(i,"RPM ×1000",700,300,16,gt,480);for(const s of[-1,1]){const r=700+s*430;an(i,r-190,336,r+190,336,"#5b2320",2.2)}le(i,n,270,250,25,gt,500),le(i,"OIL",985,113,18,gt),le(i,"WATER",985,193,18,gt),le(i,"TYRES",985,273,18,gt)},draw(i,e){le(i,e.v,270,176,118,"#fbf7ee",560,"center","race",330),En(i,700,204,164,is(e.rpm/1e4),"#ff3a22",6),jt(i,664,230,72,64,"#0a0a0b",9),le(i,e.gear,700,262,54,e.hot?Jt:"#ffd23b",700,"center","race");const t=[[Ft(.42+e.warm*.35),113,fn(72+e.warm*34)],[Ft(.45+e.warm*.2),193,fn(70+e.warm*24)],[Ft(.3+e.grip*.6),273,fn(38+e.grip*52)]];for(const[n,s,r]of t)Ei(i,1040,s-6,190,11,n,n>.9?Jt:"#d9dde0"),le(i,r+"°",1272,s,26,Ke,560);Ti(i,e,270,318)}},aventador:{w:1280,h:466,limit:8500,plate(i,e,t,n){Bn(i,e,t,"#0a0c0a","#020302");for(let s=0;s<9;s++)an(i,0,60+s*48,e,60+s*48,"rgba(210,255,90,.035)",1.2);Dr(i,640,250,208),un(i,640,250,208,...oi,9,5,s=>s,{limit:.93,size:.15,at:.72}),We(i,640,250,216,...oi,"#c7f03a",3.2),We(i,640,250,120,0,mt,"#5b6a2a",2),le(i,"x1000 rpm",640,418,20,gt,480),le(i,n,210,290,30,gt,480);for(const[s,r]of[[130,"WATER"],[220,"OIL"],[310,"FUEL"]])le(i,r,930,s,20,gt,500,"left");le(i,"CORSA",210,122,26,"#c7f03a",620,"center","wide")},draw(i,e){En(i,640,250,202,is(e.rpm/9e3),"#ff4b1f",6),We(i,640,250,82,0,mt,"#0a0c0b",0,!0),We(i,640,250,82,0,mt,"#48521f",2.4),le(i,e.gear,640,252,104,e.hot?Jt:"#eaf6c5",700,"center","race"),le(i,e.v,210,220,122,"#f7f9ee",560,"center","race",310),Ei(i,1010,124,190,12,.35+e.warm*.35,"#dfe4d2"),Ei(i,1010,214,190,12,.4+e.warm*.3,"#dfe4d2"),Ei(i,1010,304,190,12,e.fuel,"#c7f03a"),Ti(i,e,1010,380)}},porsche:{w:1360,h:430,limit:7200,plate(i,e,t,n){Bn(i,e,t,"#0b0c0e","#040405");for(const[s,r]of[[168,104],[418,132],[942,132],[1192,104]])We(i,s,215,r,0,mt,"#07090b",0,!0),We(i,s,215,r,0,mt,"#30363b",2.4);Dr(i,680,215,198),un(i,680,215,196,...oi,8,5,s=>s,{limit:.9,size:.19,at:.68}),le(i,"1/min x1000",680,132,17,gt,480),un(i,418,215,126,...oi,6,3,s=>s*(n==="mph"?40:60),{size:.14,at:.7,long:.11}),le(i,n,418,278,18,gt,480),un(i,942,215,126,pt*.9,pt*2.1,4,4,()=>"",{long:.1}),le(i,"G-FORCE",942,300,17,gt,480);for(const[s,r]of[[168,"OIL"],[1192,"FUEL"]])un(i,s,215,98,pt*1.1,pt*1.9,4,2,()=>""),le(i,r,s,270,18,gt,520)},draw(i,e){En(i,418,215,120,is(e.v/(e.imperial?240:360)),"#f3f4f2",4),We(i,418,215,46,0,mt,"#0a0c0e",0,!0),le(i,e.v,418,216,48,Ke,580,"center","",86),En(i,168,215,92,Cn(pt*1.1,pt*1.9,.35+e.warm*.3),"#f3f4f2",3.4),En(i,1192,215,92,Cn(pt*1.1,pt*1.9,e.fuel),"#f3f4f2",3.4),We(i,942,215,70,0,mt,"#2f3a40",1.6),We(i,942,215,35,0,mt,"#2f3a40",1.2),an(i,872,215,1012,215,"#2f3a40",1.2),an(i,942,145,942,285,"#2f3a40",1.2),We(i,942+Ft(e.gx,-1.4,1.4)*50,215+Ft(e.gz,-1.4,1.4)*50,8,0,mt,"#ff5a30",0,!0),En(i,680,215,192,is(e.rpm/8e3),"#ff3322",5.4),jt(i,622,286,116,72,"#07080a",10),le(i,e.gear,680,322,58,e.hot?Jt:Ke,640),Ti(i,e,680,392)}},nocturne:{w:1200,h:480,limit:7e3,plate(i,e,t,n){Bn(i,e,t,"#0a0b0e","#020203"),i.save(),i.beginPath(),i.moveTo(0,t),i.lineTo(300,0),i.lineTo(340,0),i.lineTo(40,t),i.closePath(),i.fillStyle="rgba(190,20,30,.32)",i.fill(),i.restore(),We(i,600,246,220,0,mt,"#1a1d22",10),Dr(i,600,246,212),un(i,600,246,208,...oi,8,5,s=>s,{limit:.86,size:.17,at:.7}),le(i,n,210,312,30,gt,480),le(i,"SPORT",210,110,28,"#ff3b3b",620,"center","wide");for(const[s,r]of[[140,"BOOST"],[240,"OIL"],[340,"FUEL"]])le(i,r,900,s-22,20,gt,500,"left")},draw(i,e){En(i,600,246,200,is(e.rpm/8e3),"#ff2f2f",6),We(i,600,246,88,0,mt,"#090a0c",0,!0),We(i,600,246,88,0,mt,e.hot?Jt:"#50575e",3),le(i,e.gear,600,248,108,e.hot?Jt:Ke,680,"center","race"),le(i,e.v,210,232,126,Ke,540,"center","race",310),Ei(i,900,142,220,13,e.gas,"#ff3b3b"),Ei(i,900,242,220,13,.4+e.warm*.35,"#d5dade"),Ei(i,900,342,220,13,e.fuel,"#d5dade"),Ti(i,e,1010,418)}},carbon:{w:1080,h:405,limit:8250,plate(i,e,t,n){Bn(i,e,t,"#07090b","#010202");for(let s=0;s<=16;s++){const r=pt*(1.13+.74*s/16),o=s>14;an(i,540+Li(r)*470,560+Pi(r)*470,540+Li(r)*(s%2?448:436),560+Pi(r)*(s%2?448:436),o?Jt:"#93a0a8",s%2?2:4),s%2===0&&le(i,s/2,540+Li(r)*408,560+Pi(r)*408,27,o?Jt:Ke,540)}le(i,n,540,346,28,gt,480),le(i,"WATER",140,300,18,gt),le(i,"OIL",940,300,18,gt)},draw(i,e){const t=pt*(1.13+.74*Ft(e.rpm/8e3));We(i,540,560,488,pt*1.13,pt*1.87,"#1b2227",20),We(i,540,560,488,pt*1.13,t,e.hot?Jt:"#f0b840",20),le(i,e.v,540,254,132,Ke,520,"center","race",330),le(i,e.gear,836,250,86,e.hot?Jt:"#f0b840",640,"center","race"),le(i,fn(e.rpm/50)*50,246,250,46,Ke,520,"center","race",150),le(i,fn(70+e.warm*24)+"°",140,338,32,Ke),le(i,fn(74+e.warm*34)+"°",940,338,32,Ke),Ti(i,e,540,388)}},amg:{w:1e3,h:451,limit:7600,plate(i,e,t,n){Bn(i,e,t,"#050607","#050607");const s=(r,o,a,l,c,u="#232a2f")=>{jt(i,r,o,a,l,u,5,2),le(i,c,r+a/2,o+17,16,gt,520)};s(16,92,232,108,"SPEED"),s(16,210,232,108,"RPM"),s(752,92,232,108,"WATER"),s(752,210,232,108,"OIL"),s(16,328,150,108,"ABS"),s(176,328,150,108,"TC"),s(674,328,150,108,"BRAKE BIAS"),s(834,328,150,108,"FUEL"),jt(i,262,92,476,226,"#0d1114",8)},draw(i,e){const n=Ft((e.rpm/7600-.55)/.42)*16;for(let s=0;s<16;s++){const r=s<6?"#22d16b":s<11?"#ffb21f":"#ff2a1f";We(i,60+s*58.6,46,19,0,mt,s<n?r:"#161b1f",0,!0)}le(i,e.gear,500,208,190,e.hot?Jt:"#ffe14a",760,"center","race"),le(i,e.v,132,156,64,Ke,600,"center","race"),le(i,fn(e.rpm/10)*10,132,274,52,Ke,600,"center","race",210),le(i,fn(74+e.warm*22)+"°",868,156,56,"#7fe0ff",600,"center","race"),le(i,fn(80+e.warm*34)+"°",868,274,56,"#ffb21f",600,"center","race");for(const[s,r,o]of[[91,e.abs>.05?"ON":"5",e.abs>.05?fa:Ke],[251,e.tcs>.05?"ON":"4",e.tcs>.05?fa:Ke],[749,"56.4",Ke],[909,fn(e.fuel*100),Ke]])le(i,r,s,392,44,o,600,"center","race");i.fillStyle="#ffe14a",i.fillRect(340,346,320*Ft(e.gas),30),i.fillStyle="#ff3a2a",i.fillRect(340,392,320*Ft(e.brake),30),jt(i,340,346,320,30,"#2b3338",2,2),jt(i,340,392,320,30,"#2b3338",2,2)}},zonda:{w:1200,h:402,limit:8e3,plate(i,e,t,n){Bn(i,e,t,"#17191b","#08090a");const s=(o,a)=>{We(i,o,201,a,0,mt,rr(i,0,201-a,0,201+a,[[0,"#d8cfba"],[.55,"#efe7d3"],[1,"#c4baa3"]]),0,!0),We(i,o,201,a*.6,0,mt,"rgba(80,60,30,.35)",1.5)};s(189,168),s(600,192),s(1011,168);const r={tone:"#1d1a15",hot:"#a81c12"};un(i,189,201,164,...oi,8,5,o=>o*(n==="mph"?30:50),{...r,size:.13,at:.72}),le(i,n,189,292,20,"#3a3227",540),un(i,600,201,188,...oi,9,5,o=>o,{...r,limit:.89,size:.18,at:.7}),le(i,"giri x1000",600,122,17,"#3a3227",520),un(i,1011,201,164,pt*.8,pt*1.42,4,2,o=>60+o*20,{...r,size:.1,at:.72}),un(i,1011,201,164,pt*1.58,pt*2.2,4,2,o=>["E","","1/2","","F"][o],{...r,size:.1,at:.72}),le(i,"OIL °C",940,290,16,"#3a3227",540),le(i,"FUEL",1082,290,16,"#3a3227",540)},draw(i,e){En(i,189,201,158,is(e.v/(e.imperial?240:400)),"#a81c12",5),En(i,1011,201,130,Cn(pt*.8,pt*1.42,Ft((74+e.warm*34-60)/80)),"#a81c12",4),En(i,1011,201,130,Cn(pt*1.58,pt*2.2,e.fuel),"#a81c12",4),En(i,600,201,182,is(e.rpm/9e3),"#a81c12",6),jt(i,562,262,76,58,"#15120d",8),le(i,e.gear,600,291,46,e.hot?"#ff5a3a":"#f3e7c8",640,"center","classic"),Ti(i,e,600,350,60)}},hybrid:{w:1300,h:462,limit:6400,plate(i,e,t,n){Bn(i,e,t,"#0c1213","#040607"),le(i,n,300,322,32,gt,470),le(i,"POWER",300,400,18,gt),le(i,"LEAN",800,404,18,gt),le(i,"CLIMB",1090,404,18,gt);for(const s of[800,1090])We(i,s,220,130,0,mt,"#0a0f10",0,!0),We(i,s,220,130,0,mt,"#2c3a3c",2.4),un(i,s,220,126,pt,mt,6,2,r=>Math.abs(r-3)*15,{size:.13,at:.74})},draw(i,e){le(i,e.v,300,208,176,Ke,440,"center","",440),le(i,e.gear,566,206,86,"#ff9c3c",600),Ei(i,110,426,380,13,e.gas,"#ff9c3c");for(const[t,n]of[[800,Ft(e.lean,-.7,.7)],[1090,Ft(e.climb,-.7,.7)]])i.save(),i.translate(t,220),i.rotate(n),i.strokeStyle="#ff9c3c",i.lineWidth=5,i.beginPath(),i.moveTo(-84,0),i.lineTo(84,0),i.stroke(),jt(i,-34,-34,68,30,"#e6ebec",8),jt(i,-40,-8,14,20,"#8b979a",3),jt(i,26,-8,14,20,"#8b979a",3),i.restore();Ti(i,e,566,330)}},fastback:{w:960,h:360,limit:6500,plate(i,e,t,n){i.fillStyle="#0c0c0b",i.fillRect(0,0,e,t);const s="#dfe6d8";yl(i,329,180,137,n==="mph"?160:240,8,5,0,s,!0),yl(i,631,180,137,8,8,5,.8,s,!0),le(i,n,329,142,19,s,481),le(i,"RPM ×1000",631,142,16.3,s,466,"center","classic");for(const[r,o,a,l]of[[94,"E","F","FUEL"],[866,"C","H","TEMP"]]){yl(i,r,180,71,1,1,8,0,"rgba(0,0,0,0)",!0,io);for(let c=0;c<=4;c++){const u=Cn(...io,c/4);an(i,r+Li(u)*66,180+Pi(u)*66,r+Li(u)*54,180+Pi(u)*54,s,2.4)}le(i,o,r-42,176,17,s,520,"center","classic"),le(i,a,r+42,176,17,s,520,"center","classic"),le(i,l,r,214,15,s,500,"center","classic")}for(const r of[329,631])jt(i,r-(r<400?41:22)-2,236,(r<400?82:43)+4,48,"#4c4030",3),jt(i,r-(r<400?41:22),238,r<400?82:43,44,"#0a0a08",2)},draw(i,e){le(i,e.v,329,260,45,"#f4efdc",589,"center","classic",76),le(i,e.gear,631,260,45,"#f4efdc",589,"center","classic",36),Ti(i,e,480,52)}}},Qx=(i,e,t,n,s,r)=>{Bn(i,e,t,"#10171c","#05080a");const o=r?e/2:e*.27;le(i,n.world,o,t*(r?.1:.2),r?34:32,Ke,560,"center","",e*(r?.86:.48)),le(i,n.clock,o,t*(r?.19:.41),r?56:58,s,460),Zu(i,n.imperial?"TRIP mi":"TRIP km",(n.trip*(n.imperial?.621371:1)).toFixed(1),o-(r?100:58),t*(r?.33:.7),30),Zu(i,n.imperial?"AVG mph":"AVG km/h",fn(n.avg*(n.imperial?.621371:1)),o+(r?100:58),t*(r?.33:.7),30);const a=r?e/2:e*.755,l=r?t*.66:t*.47,c=r?e*.32:t*.36;i.fillStyle="rgba(255,255,255,.02)",We(i,a,l,c,0,mt,"#0a1013",0,!0);for(const u of[1,.66,.33])We(i,a,l,c*u,0,mt,"#304048",1.6);an(i,a-c,l,a+c,l,"#304048",1.4),an(i,a,l-c,a,l+c,"#304048",1.4),We(i,a+Ft(n.gx/1.5,-1,1)*c,l+Ft(n.gz/1.5,-1,1)*c,r?13:10,0,mt,s,0,!0),le(i,Math.hypot(n.gx,n.gz).toFixed(1)+" g",a,l+c+(r?34:20),r?28:21,gt,520)},ey=(i,e,t,n)=>{Bn(i,e,t,"#1a1814","#0e0d0b"),le(i,"TRIP",84,86,30,"#cfd5c4",520,"center","wide"),le(i,"CLOCK",84,178,30,"#cfd5c4",520,"center","wide",110);const s=(r,o)=>[...r].forEach((a,l)=>{const c=170+l*62;jt(i,c,o-37,58,74,rr(i,0,o-37,0,o+37,[[0,"#070706"],[.4,"#2e2b25"],[.6,"#24211c"],[1,"#070706"]]),3),le(i,a,c+29,o,56,"#efe8d2",548,"center","classic")});s((n.trip*10|0).toString().padStart(5,"0").slice(-5),82),s(n.clock.replace(":","-").padStart(5,"0"),178)};function ty(i,e){const t=Jx[i],n=ea(t.w,t.h),s=ea(t.w,t.h),r=i==="carbon",o=r?480:512,a=r?640:256,l=ea(o,a);let c;const u=wc(s,"Cabin | instruments"),h=wc(l,"Cabin | centre display"),d=$x();u.anisotropy=4,h.anisotropy=2,d.anisotropy=4;let f=-1,g=-1,_;function m(y,M){y.v=fn(y.imperial?y.kmh*.621371:y.kmh),c!==(y.imperial?"mph":"km/h")&&(c=y.imperial?"mph":"km/h",n.clearRect(0,0,t.w,t.h),t.plate(n,t.w,t.h,c),M=!0),(M||y.time-f>.032||y.gear!==_)&&(f=y.time,_=y.gear,s.drawImage(n.canvas,0,0),t.draw(s,{...y,hot:y.rpm>t.limit*.94}),u.needsUpdate=!0),(M||y.time-g>.15)&&(g=y.time,(i==="fastback"?ey:Qx)(l,o,a,y,e,r),h.needsUpdate=!0)}function p(y,M){return M.set(Cn(Ec,Tc,Ft(y.rpm/8e3)),Cn(Ec,Tc,Ft(y.imperial?y.kmh*.621371/160:y.kmh/240)),Cn(...io,y.fuel),Cn(...io,.3+y.warm*.35))}return{main:u,screen:h,stamps:d,update:m,hands:p,limit:t.limit,dispose(){u.dispose(),h.dispose(),d.dispose()}}}const ii=0,zo=2,ny=10,iy=13,Ju=14,si=15,Ns=35,sy=45,Sr=58,ss=59,Fs=65,Ho=67,ry=75,rs=80,Ml=[.052,.052,.055],oy={carbon:{paint:[.03,.03,.031],model:0,hoop:0,eye:[.95,.07],accent:"#f0b840",tones:[[.8,.5,.09],[.05,.046,.042],[.8,.5,.14]],skin:{[ss]:[.056,.055,.057],[rs]:[.075,.074,.076],[ii]:[.06,.058,.06],[Sr]:[.85,.55,.13],[Ns]:Ml,[Fs]:[.1,.105,.11],[si]:[.12,.115,.11]}},fastback:{paint:[.009,.009,.0095],model:2,hoop:2,eye:[1.09,.16],accent:"#e8a24a",tones:[[.62,.12,.07],[.045,.038,.032],[.6,.32,.14]],skin:{[ii]:[.05,.049,.049],[Ju]:[.058,.056,.056],[Ns]:[.055,.053,.052],[ss]:[.3,.03,.024],[si]:[.2,.19,.18],[ry]:[.34,.15,.06],[iy]:[.4,.2,.095],[zo]:[.05,.05,.05],[sy]:[.24,.13,.07],[Sr]:[.72,.73,.74]}},zonda:{paint:[.1,.1,.104],model:0,hoop:0,eye:[.9,-.1],accent:"#e6c27a",tones:[[.75,.55,.24],[.05,.036,.026],[.7,.42,.16]],skin:{[ss]:[.21,.075,.032],[ii]:[.16,.06,.028],[rs]:[.05,.048,.047],[Ho]:[.055,.052,.05],[Fs]:[.1,.1,.1],[Sr]:[.83,.57,.2],[si]:[.09,.08,.07]}},nocturne:{paint:[.011,.012,.015],model:0,hoop:2,eye:[1.02,.12],accent:"#ff4141",tones:[[.7,.05,.045],[.04,.034,.034],[.75,.08,.07]],skin:{[ss]:[.25,.018,.02],[ii]:Ml,[rs]:[.062,.062,.065],[Ns]:[.055,.055,.058],[Fs]:[.13,.135,.14],[si]:[.1,.1,.105]}},aventador:{paint:[.013,.014,.017],model:0,hoop:0,eye:[.92,.04],accent:"#c7f03a",tones:[[.62,.78,.08],[.034,.034,.03],[.5,.72,.1]],skin:{[ss]:[.045,.045,.047],[ii]:[.05,.05,.052],[rs]:[.055,.055,.057],[Ho]:[.06,.06,.062],[Ns]:Ml,[Fs]:[.09,.09,.09],[zo]:[.04,.04,.042],[si]:[.06,.06,.062]}},amg:{paint:[.011,.017,.055],model:1,hoop:1,eye:[1,.5],accent:"#ffe14a",tones:[[.8,.72,.08],[.036,.036,.038],[.55,.6,.66]],skin:{[Ho]:[.05,.05,.052],[ii]:[.05,.05,.052],[zo]:[.038,.038,.04],[ny]:[.34,.355,.37],[si]:[.055,.055,.058],[rs]:[.06,.06,.06]}},hybrid:{paint:[.014,.03,.027],model:0,hoop:2,eye:[1.3,.17],accent:"#ff9c3c",tones:[[.85,.32,.05],[.09,.084,.075],[.95,.45,.12]],skin:{[ss]:[.27,.235,.19],[ii]:[.1,.102,.1],[rs]:[.13,.13,.125],[Ns]:[.12,.12,.115],[Fs]:[.23,.24,.235],[Sr]:[.85,.33,.06],[si]:[.36,.345,.31]}},daytona:{paint:[.13,.009,.014],model:1,hoop:1,eye:[.93,.05],accent:"#ffd23b",tones:[[.7,.07,.05],[.036,.03,.032],[.72,.1,.05]],skin:{[Ho]:[.058,.055,.057],[zo]:[.02,.045,.15],[ii]:[.05,.048,.05],[Ju]:[.022,.05,.16],[si]:[.055,.052,.054],[Sr]:[.68,.67,.66]}},porsche:{paint:[.25,.255,.265],model:0,hoop:2,eye:[1.06,.12],accent:"#ff6a3a",tones:[[.5,.46,.42],[.05,.03,.028],[.7,.3,.16]],skin:{[ss]:[.2,.026,.024],[ii]:[.065,.062,.062],[rs]:[.075,.072,.072],[Ns]:[.06,.058,.058],[Fs]:[.2,.2,.205],[si]:[.13,.125,.12]}}},ay={alpine:{},garage:{sky:.5,sun:.8,mist:[.15,.145,.14]},celestial:{sky:1.9,mirrors:!1},glitch:{sky:1.7},desert:{sky:1.05},sand:{sky:1.05},paper:{sky:1.2},wilds:{sky:1.45,tint:[1,1.02,.8],mist:[.2,.25,.17],tag:.04,mirrors:!1}},Ac=new URLSearchParams(globalThis.location?.search),Vf=typeof window<"u"&&parent!==window&&Ac.has("journey")&&Ac.has("arrival");Vf&&addEventListener("message",i=>{i.source===parent&&i.origin===Ac.get("journey")&&/^dimension:(hurry|enter)$/.test(i.data?.type)});const Qu=typeof MessageChannel>"u"?null:new MessageChannel,ly=[];Vf&&Qu&&(Qu.port1.onmessage=()=>ly.shift()?.());Promise.resolve();let cy=null,hy=1;const uy=()=>({map:cy,level:hy}),{clamp:dn,damp:os,lerp:dy}=eo,Os=[-.345,1.105,.18];let ta="./cabins/";function fy(i){ta=i}const Vo=new Map;async function py(i){const e=await fetch(typeof ta=="function"?ta(i):ta+i+".bin");if(!e.ok)throw Error("No cabin for "+i);let t=await e.arrayBuffer();new Uint8Array(t)[0]===31&&(t=await new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());const n=new DataView(t);if(n.getUint32(0)!==1129009203)throw Error("Not a cabin: "+i);const s=[4,8,12,16].map(a=>n.getFloat32(a,!0));let r=20;const o=()=>{const a=n.getUint32(r,!0),l=n.getUint32(r+4,!0);r+=8;const c=new Float32Array(3*a),u=new Int8Array(3*a),h=new Float32Array(2*a),d=new Float32Array(3*a);for(let g=0;g<a;g++,r+=16){for(let m=0;m<3;m++)c[g*3+m]=n.getInt16(r+2*m,!0)/12e3,u[g*3+m]=n.getInt8(r+6+m);const _=n.getUint8(r+9);d[g*3]=_,d[g*3+1]=n.getUint8(r+14)/255,d[g*3+2]=n.getUint8(r+15),h[g*2]=n.getInt16(r+10,!0)/8192,h[g*2+1]=n.getInt16(r+12,!0)/(_===12||_===57?64:8192)}const f=new tn;return f.setAttribute("position",new wt(c,3)),f.setAttribute("normal",new wt(u,3,!0)),f.setAttribute("uv",new wt(h,2)),f.setAttribute("finish",new wt(d,3)),f.setIndex(new wt(new Uint16Array(t.slice(r,r+l*2)),1)),r+=l*2,f};return{pivot:s,body:o(),wheel:o(),glass:o(),gloves:o()}}function my(i){return Vo.has(i)||Vo.set(i,py(i).catch(e=>{throw Vo.delete(i),e})),Vo.get(i)}let ed,gy;const Rc=new _n({colorWrite:!1,depthWrite:!1,depthTest:!1});Rc.name="Body seen from inside";let Go;function _y(i,e,t="garage"){const n=oy[e],s=ay[t]||{};if(!n)return null;const r=new ui;r.name="DriverCabin",r.visible=!1,r.position.set(0,n.eye[0]-Os[1],n.eye[1]-Os[2]);const o=J=>({value:J}),a=Vx(),l=ty(e,n.accent);l.main.colorSpace=l.screen.colorSpace=Ct;const c=Array.from({length:81},()=>new ze(0,0,0,0));for(const[J,$]of Object.entries(n.skin))c[J].set(...$,1);const u=new qn(384,110,{type:Yi,minFilter:Ot}),h={sun:o(new D(.4,.7,.2)),keyLight:o(new Ce(1,1,1)),bounce:o(new Ce(.3,.3,.3)),mist:o(new Ce(.5,.5,.5)),playerPos:o(new D),playerDir:o(new D(0,0,-1)),dusk:o(0),clock:o(0),under:o(0),rainCloud:o(0),shade:o(1),fields:o(gy??=Wx()),beads:o(ed??=Gx()),hideMap:o(ed),...a.uniforms,wingRig:o([new ze(1,0,0,0),new ze(1,0,0,0)]),wingRise:o(new Pe),foldA:o(new ze(0,0,0,0)),foldB:o(new ze(0,0,0,0)),sweep:o(0),carInverse:o(new Ve),modelID:o(n.model),cabinEye:o(new D(...Os)),brakeIndicators:o(new D),paintRGB:o(new Ce(.3,.3,.3)),revs:o(0),rearView:o(u.texture),rearOn:o(s.mirrors===!1?0:s.mirror??1),chronoTime:o(0),driveLoad:o(0),lateralG:o(0),rainRate:o(0),damp:o(0),odometer:o(0),tunnelHue:o(new D(1,.7,.4)),crashLight:o(new ze(0,0,0,0)),dialAngle:o(new ze(0,0,0,0)),shiftPull:o(new Pe),controls:o(new ze(0,0,0,0)),clutch:o(0),cabinStep:o(0),cabinShadow:o(null),cabinVP:o(new Fe),instruments:o(l.main),navigation:o(l.screen),engraving:o(l.stamps),skin:o(c),tones:o(n.tones.map(J=>new D(...J))),gain:o(1),screenGain:o(1),glassFilm:o(.6),near0:o(1),tag:o(s.tag??1),worldMap:o(null),worldLevel:o(1)},d=gn,f=new yn({...xl.trim,uniforms:h,side:d}),g=new yn({...xl.glass,uniforms:h,side:d,transparent:!0,depthWrite:!1,forceSinglePass:!0,blending:Wd,blendSrc:na,blendDst:ia,blendSrcAlpha:Xd,blendDstAlpha:qd});f.name="Cabin",g.name="Cabin glass";const _=new tn,m=new yt(_,f),p=new yt(_,f),y=new yt(_,f),M=new yt(_,g),v=new ui;v.add(p,y),r.add(m,v,M),i.add(r),y.renderOrder=-16,p.renderOrder=-15,m.renderOrder=-14,M.renderOrder=40;for(const J of[m,p,y,M])J.frustumCulled=!1,J.userData.cabin=!0;const A=new Fx(h,xl.light,m,v,p,y),w={kmh:0,rpm:900,gear:1,gas:0,brake:0,hand:0,abs:0,tcs:0,damage:0,time:0,trip:0,avg:0,warm:0,fuel:.92,grip:.5,gx:0,gz:0,lean:0,climb:0,world:"",clock:"0:00",hot:!1};let T=!1,C=!1,E,b,P=[],O=[],H=0,W=null,j=0,X=0,ie=-1,V=-1,oe=null;const de=new Map,Te=[],ke=new Bt,nt=new Nn(0,0,0,"YXZ"),rt=new D,$e=new D,q=new Fe,K=new Ce,fe=new D,Ae=new zt(33,384/110,.3,900);function Se(){return E??=my(e).then(J=>{m.geometry=J.body,p.geometry=J.wheel,y.geometry=J.gloves,M.geometry=J.glass,v.position.set(J.pivot[0],J.pivot[1],J.pivot[2]),v.rotation.x=J.pivot[3],h.paintRGB.value.setRGB(...n.paint),l.update(w,!0),T=!0}).catch(J=>{E=null,console.warn(J)})}function je(){let J=i;for(;J.parent;)J=J.parent;b=J,P=[],O=[],J.traverse($=>{$.isDirectionalLight?P.push($):($.isHemisphereLight||$.isAmbientLight)&&O.push($)}),P.sort(($,be)=>(be.castShadow-$.castShadow)*3+be.intensity-$.intensity)}function It(){const J=P[0],$=h.bounce.value.setRGB(.02,.02,.022);J&&(J.getWorldPosition(rt),J.target.getWorldPosition($e),h.sun.value.subVectors(rt,$e).normalize(),h.keyLight.value.copy(J.color).multiplyScalar(J.visible?J.intensity/Math.PI*(s.sun??1):0));for(const x of O)K.copy(x.color),x.groundColor&&K.lerp(x.groundColor,.35),$.add(K.multiplyScalar(x.intensity/Math.PI));for(const x of P.slice(1))$.add(K.copy(x.color).multiplyScalar(x.intensity/Math.PI*.2));$.multiplyScalar(s.sky??1),s.tint&&($.r*=s.tint[0],$.g*=s.tint[1],$.b*=s.tint[2]),b.fog?h.mist.value.copy(b.fog.color):h.mist.value.copy($).multiplyScalar(1.6),s.mist&&h.mist.value.setRGB(...s.mist);const be=uy();h.shade.value=dn(be.level,0,1.4),h.worldLevel.value=be.level*(s.reflect??1);const at=b.environment?.mapping===306?b.environment:null,Qe=at,R=Qe?.mapping===306&&He.cube_uv_reflection_fragment?Qe:null;if(R!==oe){oe=R;for(const x of[f,g]){const F=R?.image?.height;if(F){const G=Math.log2(F)-2;x.defines={ENVMAP_TYPE_CUBE_UV:"",CUBEUV_TEXEL_WIDTH:1/(3*Math.max(2**G,112)),CUBEUV_TEXEL_HEIGHT:1/F,CUBEUV_MAX_MIP:G.toFixed(1)}}else x.defines={};x.needsUpdate=!0}h.worldMap.value=R}s.each?.(h,w)}m.onBeforeRender=(J,$,be)=>{if(r.updateWorldMatrix(!0,!1),h.carInverse.value.setFromMatrix4(q.extractRotation(r.matrixWorld)).transpose(),h.cabinEye.value.setFromMatrixPosition(be.matrixWorld),r.worldToLocal(h.cabinEye.value),h.playerPos.value.setFromMatrixPosition(i.matrixWorld),ie===w.time)return;ie=w.time;const at=J.shadowMap.autoUpdate;if(J.shadowMap.autoUpdate=!1,A.update(J,1024,!1,w.kmh>4),s.mirrors!==!1&&(w.time-V>.1||w.time<V)){V=w.time,Ae.position.set(0,1.05,2.6).applyMatrix4(i.matrixWorld),Ae.quaternion.setFromRotationMatrix(q.extractRotation(i.matrixWorld)).multiply(ke.setFromEuler(nt.set(-.05,Math.PI,0,"YXZ"))),Ae.far=be.far,Ae.layers.mask=be.layers.mask,Ae.updateProjectionMatrix(),Ae.updateMatrixWorld();const Qe=J.getRenderTarget(),R=r.visible;r.visible=!1,J.setRenderTarget(u),J.clear(),J.render($,Ae),J.setRenderTarget(Qe),r.visible=R}J.shadowMap.autoUpdate=at};function L(J){J?i.traverse($=>{$.isMesh&&!$.userData.cabin&&!$.userData.outside&&!de.has($)?(de.set($,$.material),$.material=Rc):$.isSprite&&$.visible&&($.visible=!1,Te.push($))}):(de.forEach(($,be)=>{be.material===Rc&&(be.material=$)}),de.clear(),Te.splice(0).forEach($=>{$.visible=!0}))}function ot(J){if(J!==C){if(J&&!T){Se();return}C=J,r.visible=J,L(J),t!=="garage"&&!Go&&(Go=document.createElement("style"),Go.textContent="#cluster{transition:opacity .35s}body[data-seated] #cluster{opacity:0}",document.head.append(Go)),t!=="garage"&&document.body.toggleAttribute("data-seated",J&&!/unfinished|paper|pencil/.test(t)),J&&je()}}function Oe({speed:J=0,rpm:$=900,gear:be=1,turnBy:at=0,gas:Qe=0,brake:R=0,hand:x=0,abs:F=0,tcs:G=0,damage:Z=0,dt:z=0,name:Ee="",imperial:se=!1,each:xe}={}){if(w.time+=z,w.kmh=Math.round(Math.abs(J)*3.6),w.rpm=os(w.rpm,$||900,18,z),w.gear=be===-1?"R":be||"N",Object.assign(w,{imperial:se,gas:Qe,brake:R,hand:x,abs:F,tcs:G,damage:Z,world:Ee}),z>0){w.trip+=Math.abs(J)*z/1e3,Math.abs(J)>1&&(j+=z),w.avg=j?w.trip/j*3600:0,w.warm=os(w.warm,dn($/7500,0,1),.03,z),w.fuel=Math.max(.06,.92-w.trip/260),w.grip=os(w.grip,dn(Math.abs(w.gx)*.7+.3,0,1),.2,z);const _e=rt.set(0,0,-1).applyQuaternion(i.getWorldQuaternion(ke)),Q=Math.atan2(_e.x,-_e.z),ce=W===null?0:Math.atan2(Math.sin(Q-W),Math.cos(Q-W))/z;w.gx=os(w.gx,dn(-ce*J/9.81,-2,2),7,z),w.gz=os(w.gz,dn((J-H)/z/9.81,-2,2),7,z),w.climb=-_e.y,w.lean=$e.set(1,0,0).applyQuaternion(ke).y,W=Q,H=J,w.clock=(w.time/60|0)+":"+String(w.time%60|0).padStart(2,"0")}X=at,C&&(p.rotation.z=dn(at,-4.4,4.4),a.pose(n.hoop,p.rotation.z),h.clock.value=h.chronoTime.value=w.time,h.driveLoad.value=Qe,h.lateralG.value=w.gx,h.revs.value=dn($/l.limit,0,1.1),h.controls.value.set(Qe,R,0,be<0?-.018:.018),h.brakeIndicators.value.set(F,G,R),l.hands(w,h.dialAngle.value),l.update(w),It(),xe?.(h,w))}function De(J,{look:$=0,nod:be=0,dt:at=1/60,wide:Qe=0}={}){if(ot(!0),!C)return!1;h.near0.value=J.near,i.updateWorldMatrix(!0,!1),fe.x=os(fe.x,dn(w.gx,-1.4,1.4)*.011,9,at),fe.z=os(fe.z,dn(w.gz,-1.4,1.4)*.016,9,at);const R=dn(Math.abs(w.kmh)/300,0,1)*.0011;J.position.set(Os[0]+r.position.x+fe.x,Os[1]+r.position.y+Math.sin(w.time*47)*R,Os[2]+r.position.z+fe.z).applyMatrix4(i.matrixWorld),J.quaternion.copy(i.getWorldQuaternion(ke)).multiply(ke.setFromEuler(nt.set(-.065+be-fe.z*.5,$-dn(X,-1.6,1.6)*-.045,fe.x*.55,"YXZ")));const x=dn(2*Math.atan(Math.tan(.875)/Math.max(.6,J.aspect))*180/Math.PI,58,88);return J.fov=dy(x,x+6,Qe),J.updateProjectionMatrix(),J.updateMatrixWorld(),!0}function ge(){ot(!1),i.remove(r),f.dispose(),g.dispose(),u.dispose(),l.dispose(),A.target.dispose()}return{group:r,uniforms:h,state:w,load:Se,show:ot,update:Oe,seat:De,dispose:ge,column:v,get ready(){return T},get seated(){return C}}}const td={type:"change"},dh={type:"start"},Gf={type:"end"},Wo=new ro,nd=new ai,vy=Math.cos(70*eo.DEG2RAD),At=new D,Zt=2*Math.PI,ht={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},bl=1e-6;class xy extends q0{constructor(e,t=null){super(e,t),this.state=ht.NONE,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:qs.ROTATE,MIDDLE:qs.DOLLY,RIGHT:qs.PAN},this.touches={ONE:Ws.ROTATE,TWO:Ws.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new Bt,this._lastTargetPosition=new D,this._quat=new Bt().setFromUnitVectors(e.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new vc,this._sphericalDelta=new vc,this._scale=1,this._panOffset=new D,this._rotateStart=new Pe,this._rotateEnd=new Pe,this._rotateDelta=new Pe,this._panStart=new Pe,this._panEnd=new Pe,this._panDelta=new Pe,this._dollyStart=new Pe,this._dollyEnd=new Pe,this._dollyDelta=new Pe,this._dollyDirection=new D,this._mouse=new Pe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=My.bind(this),this._onPointerDown=yy.bind(this),this._onPointerUp=by.bind(this),this._onContextMenu=Cy.bind(this),this._onMouseWheel=Ty.bind(this),this._onKeyDown=wy.bind(this),this._onTouchStart=Ay.bind(this),this._onTouchMove=Ry.bind(this),this._onMouseDown=Sy.bind(this),this._onMouseMove=Ey.bind(this),this._interceptControlDown=Ly.bind(this),this._interceptControlUp=Py.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(td),this.update(),this.state=ht.NONE}update(e=null){const t=this.object.position;At.copy(t).sub(this.target),At.applyQuaternion(this._quat),this._spherical.setFromVector3(At),this.autoRotate&&this.state===ht.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Zt:n>Math.PI&&(n-=Zt),s<-Math.PI?s+=Zt:s>Math.PI&&(s-=Zt),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(At.setFromSpherical(this._spherical),At.applyQuaternion(this._quatInverse),t.copy(this.target).add(At),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){const a=At.length();o=this._clampDistance(a*this._scale);const l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){const a=new D(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;const c=new D(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=At.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Wo.origin.copy(this.object.position),Wo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Wo.direction))<vy?this.object.lookAt(this.target):(nd.setFromNormalAndCoplanarPoint(this.object.up,this.target),Wo.intersectPlane(nd,this.target))))}else if(this.object.isOrthographicCamera){const o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>bl||8*(1-this._lastQuaternion.dot(this.object.quaternion))>bl||this._lastTargetPosition.distanceToSquared(this.target)>bl?(this.dispatchEvent(td),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Zt/60*this.autoRotateSpeed*e:Zt/60/60*this.autoRotateSpeed}_getZoomScale(e){const t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){At.setFromMatrixColumn(t,0),At.multiplyScalar(-e),this._panOffset.add(At)}_panUp(e,t){this.screenSpacePanning===!0?At.setFromMatrixColumn(t,1):(At.setFromMatrixColumn(t,0),At.crossVectors(this.object.up,At)),At.multiplyScalar(e),this._panOffset.add(At)}_pan(e,t){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;At.copy(s).sub(this.target);let r=At.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(Zt*this._rotateDelta.x/t.clientHeight),this._rotateUp(Zt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Zt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Zt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Zt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Zt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){const t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(Zt*this._rotateDelta.x/t.clientHeight),this._rotateUp(Zt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Pe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){const t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function yy(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function My(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function by(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Gf),this.state=ht.NONE;break;case 1:const e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function Sy(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case qs.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ht.DOLLY;break;case qs.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ht.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ht.ROTATE}break;case qs.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ht.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ht.PAN}break;default:this.state=ht.NONE}this.state!==ht.NONE&&this.dispatchEvent(dh)}function Ey(i){switch(this.state){case ht.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ht.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ht.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Ty(i){this.enabled===!1||this.enableZoom===!1||this.state!==ht.NONE||(i.preventDefault(),this.dispatchEvent(dh),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Gf))}function wy(i){this.enabled!==!1&&this._handleKeyDown(i)}function Ay(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ws.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ht.TOUCH_ROTATE;break;case Ws.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ht.TOUCH_PAN;break;default:this.state=ht.NONE}break;case 2:switch(this.touches.TWO){case Ws.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ht.TOUCH_DOLLY_PAN;break;case Ws.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ht.TOUCH_DOLLY_ROTATE;break;default:this.state=ht.NONE}break;default:this.state=ht.NONE}this.state!==ht.NONE&&this.dispatchEvent(dh)}function Ry(i){switch(this._trackPointer(i),this.state){case ht.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ht.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ht.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ht.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ht.NONE}}function Cy(i){this.enabled!==!1&&i.preventDefault()}function Ly(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Py(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function id(i,e){if(e===rm)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===pc||e===rf){let t=i.getIndex();if(t===null){const o=[],a=i.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)o.push(l);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}const n=t.count-2,s=[];if(e===pc)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}class Dy extends dr{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Oy(t)}),this.register(function(t){return new ky(t)}),this.register(function(t){return new jy(t)}),this.register(function(t){return new Yy(t)}),this.register(function(t){return new Ky(t)}),this.register(function(t){return new zy(t)}),this.register(function(t){return new Hy(t)}),this.register(function(t){return new Vy(t)}),this.register(function(t){return new Gy(t)}),this.register(function(t){return new Fy(t)}),this.register(function(t){return new Wy(t)}),this.register(function(t){return new By(t)}),this.register(function(t){return new qy(t)}),this.register(function(t){return new Xy(t)}),this.register(function(t){return new Uy(t)}),this.register(function(t){return new $y(t)}),this.register(function(t){return new Zy(t)})}load(e,t,n,s){const r=this;let o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){const c=Br.extractUrlBase(e);o=Br.resolveURL(c,this.path)}else o=Br.extractUrlBase(e);this.manager.itemStart(e);const a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new wf(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(u){t(u),r.manager.itemEnd(e)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r;const o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Wf){try{o[qe.KHR_BINARY_GLTF]=new Jy(e)}catch(h){s&&s(h);return}r=JSON.parse(o[qe.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new uM(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){const h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[h.name]=h,o[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){const h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case qe.KHR_MATERIALS_UNLIT:o[h]=new Ny;break;case qe.KHR_DRACO_MESH_COMPRESSION:o[h]=new Qy(r,this.dracoLoader);break;case qe.KHR_TEXTURE_TRANSFORM:o[h]=new eM;break;case qe.KHR_MESH_QUANTIZATION:o[h]=new tM;break;default:d.indexOf(h)>=0&&a[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){const n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}}function Iy(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}const qe={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Uy{constructor(e){this.parser=e,this.name=qe.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let s=t.cache.get(n);if(s)return s;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let c;const u=new Ce(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],Kt);const h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Af(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new I0(u),c.distance=h;break;case"spot":c=new P0(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),zn(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}}class Ny{constructor(){this.name=qe.KHR_MATERIALS_UNLIT}getMaterialType(){return _n}extendParams(e,t,n){const s=[];e.color=new Ce(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],Kt),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Ct))}return Promise.all(s)}}class Fy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class Oy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){const a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Pe(a,a)}return Promise.all(r)}}class ky{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class By{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}}class zy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new Ce(0,0,0),t.sheenRoughness=0,t.sheen=1;const o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){const a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],Kt)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,Ct)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}}class Hy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}}class Vy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;const a=o.attenuationColor||[1,1,1];return t.attenuationColor=new Ce().setRGB(a[0],a[1],a[2],Kt),Promise.all(r)}}class Gy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class Wy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));const a=o.specularColorFactor||[1,1,1];return t.specularColor=new Ce().setRGB(a[0],a[1],a[2],Kt),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,Ct)),Promise.all(r)}}class Xy{constructor(e){this.parser=e,this.name=qe.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}}class qy{constructor(e){this.parser=e,this.name=qe.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Kn}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}}class jy{constructor(e){this.parser=e,this.name=qe.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;const r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}}class Yy{constructor(e){this.parser=e,this.name=qe.EXT_TEXTURE_WEBP}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const o=r.extensions[t],a=s.images[o.source];let l=n.textureLoader;if(a.uri){const c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}}class Ky{constructor(e){this.parser=e,this.name=qe.EXT_TEXTURE_AVIF}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const o=r.extensions[t],a=s.images[o.source];let l=n.textureLoader;if(a.uri){const c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}}class $y{constructor(e){this.name=qe.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){const l=s.byteOffset||0,c=s.byteLength||0,u=s.count,h=s.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,h,d,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){const f=new ArrayBuffer(u*h);return o.decodeGltfBuffer(new Uint8Array(f),u,h,d,s.mode,s.filter),f})})}else return null}}class Zy{constructor(e){this.name=qe.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const s=t.meshes[n.mesh];for(const c of s.primitives)if(c.mode!==pn.TRIANGLES&&c.mode!==pn.TRIANGLE_STRIP&&c.mode!==pn.TRIANGLE_FAN&&c.mode!==void 0)return null;const o=n.extensions[this.name].attributes,a=[],l={};for(const c in o)a.push(this.parser.getDependency("accessor",o[c]).then(u=>(l[c]=u,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{const u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(const g of h){const _=new Fe,m=new D,p=new Bt,y=new D(1,1,1),M=new o0(g.geometry,g.material,d);for(let v=0;v<d;v++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,v),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,v),l.SCALE&&y.fromBufferAttribute(l.SCALE,v),M.setMatrixAt(v,_.compose(m,p,y));for(const v in l)if(v==="_COLOR_0"){const A=l[v];M.instanceColor=new gc(A.array,A.itemSize,A.normalized)}else v!=="TRANSLATION"&&v!=="ROTATION"&&v!=="SCALE"&&g.geometry.setAttribute(v,l[v]);_t.prototype.copy.call(M,g),this.parser.assignFinalMaterial(M),f.push(M)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}}const Wf="glTF",Er=12,sd={JSON:1313821514,BIN:5130562};class Jy{constructor(e){this.name=qe.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Er),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Wf)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const s=this.header.length-Er,r=new DataView(e,Er);let o=0;for(;o<s;){const a=r.getUint32(o,!0);o+=4;const l=r.getUint32(o,!0);if(o+=4,l===sd.JSON){const c=new Uint8Array(e,Er+o,a);this.content=n.decode(c)}else if(l===sd.BIN){const c=Er+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class Qy{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=qe.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(const u in o){const h=Cc[u]||u.toLowerCase();a[h]=o[u]}for(const u in e.attributes){const h=Cc[u]||u.toLowerCase();if(o[u]!==void 0){const d=n.accessors[e.attributes[u]],f=Ks[d.componentType];c[h]=f.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){s.decodeDracoFile(u,function(f){for(const g in f.attributes){const _=f.attributes[g],m=l[g];m!==void 0&&(_.normalized=m)}h(f)},a,c,Kt,d)})})}}class eM{constructor(){this.name=qe.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class tM{constructor(){this.name=qe.KHR_MESH_QUANTIZATION}}class Xf extends ao{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){const r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,u=s-t,h=(n-t)/u,d=h*h,f=d*h,g=e*c,_=g-c,m=-2*f+3*d,p=f-d,y=1-m,M=p-d+h;for(let v=0;v!==a;v++){const A=o[_+v+a],w=o[_+v+l]*u,T=o[g+v+a],C=o[g+v]*u;r[v]=y*A+M*w+m*T+p*C}return r}}const nM=new Bt;class iM extends Xf{interpolate_(e,t,n,s){const r=super.interpolate_(e,t,n,s);return nM.fromArray(r).normalize().toArray(r),r}}const pn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},Ks={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},rd={9728:Ht,9729:Ot,9984:$d,9985:jo,9986:Cr,9987:Ln},od={33071:Ni,33648:sa,10497:Xi},Sl={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Cc={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},wi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},sM={CUBICSPLINE:void 0,LINEAR:Qr,STEP:Jr},El={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function rM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Ci({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:mi})),i.DefaultMaterial}function as(i,e,t){for(const n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function zn(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function oM(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,u=e.length;c<u;c++){const h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);const o=[],a=[],l=[];for(let c=0,u=e.length;c<u;c++){const h=e[c];if(n){const d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;o.push(d)}if(s){const d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;a.push(d)}if(r){const d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){const u=c[0],h=c[1],d=c[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function aM(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function lM(i){let e;const t=i.extensions&&i.extensions[qe.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Tl(t.attributes):e=i.indices+":"+Tl(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Tl(i.targets[n]);return e}function Tl(i){let e="";const t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Lc(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function cM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const hM=new Fe;class uM{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Iy,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){const a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;const l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new R0(this.options.manager):this.textureLoader=new N0(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new wf(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){const a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return as(r,a,s),zn(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(const l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){const o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){const o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const s=n.clone(),r=(o,a)=>{const l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(const[c,u]of o.children.entries())r(u,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const s=e(t[n]);if(s)return s}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let s=0;s<t.length;s++){const r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[qe.KHR_BINARY_GLTF].body);const s=this.options;return new Promise(function(r,o){n.load(Br.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){const t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){const o=Sl[s.type],a=Ks[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new wt(c,o,l))}const r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){const a=o[0],l=Sl[s.type],c=Ks[s.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0;let _,m;if(f&&f!==h){const p=Math.floor(d/f),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count;let M=t.cache.get(y);M||(_=new c(a,p*f,s.count*f/u),M=new t0(_,f/u),t.cache.add(y,M)),m=new eh(M,l,d%f/u,g)}else a===null?_=new c(s.count*l):_=new c(a,d,s.count*l),m=new wt(_,l,g);if(s.sparse!==void 0){const p=Sl.SCALAR,y=Ks[s.sparse.indices.componentType],M=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,A=new y(o[1],M,s.sparse.count*p),w=new c(o[2],v,s.sparse.count*l);a!==null&&(m=new wt(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let T=0,C=A.length;T<C;T++){const E=A[T];if(m.setX(E,w[T*l]),l>=2&&m.setY(E,w[T*l+1]),l>=3&&m.setZ(E,w[T*l+2]),l>=4&&m.setW(E,w[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r];let a=this.textureLoader;if(o.uri){const l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){const s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);const d=(r.samplers||{})[o.sampler]||{};return u.magFilter=rd[d.magFilter]||Ot,u.minFilter=rd[d.minFilter]||Ln,u.wrapS=od[d.wrapS]||Xi,u.wrapT=od[d.wrapT]||Xi,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Ht&&u.minFilter!==Ot,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());const o=s.images[e],a=self.URL||self.webkitURL;let l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(h){c=!0;const d=new Blob([h],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const u=Promise.resolve(l).then(function(h){return new Promise(function(d,f){let g=d;t.isImageBitmapLoader===!0&&(g=function(_){const m=new Lt(_);m.needsUpdate=!0,d(m)}),t.load(Br.resolveURL(h,r.path),g,void 0,f)})}).then(function(h){return c===!0&&a.revokeObjectURL(l),zn(h,o),h.userData.mimeType=o.mimeType||cM(o.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){const r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[qe.KHR_TEXTURE_TRANSFORM]){const a=n.extensions!==void 0?n.extensions[qe.KHR_TEXTURE_TRANSFORM]:void 0;if(a){const l=r.associations.get(o);o=r.extensions[qe.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){const a="PointsMaterial:"+n.uuid;let l=this.cache.get(a);l||(l=new bf,Wn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){const a="LineBasicMaterial:"+n.uuid;let l=this.cache.get(a);l||(l=new Mf,Wn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Ci}loadMaterial(e){const t=this,n=this.json,s=this.extensions,r=n.materials[e];let o;const a={},l=r.extensions||{},c=[];if(l[qe.KHR_MATERIALS_UNLIT]){const h=s[qe.KHR_MATERIALS_UNLIT];o=h.getMaterialType(),c.push(h.extendParams(a,r,t))}else{const h=r.pbrMetallicRoughness||{};if(a.color=new Ce(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){const d=h.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],Kt),a.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",h.baseColorTexture,Ct)),a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=gn);const u=r.alphaMode||El.OPAQUE;if(u===El.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===El.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==_n&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Pe(1,1),r.normalTexture.scale!==void 0)){const h=r.normalTexture.scale;a.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&o!==_n&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==_n){const h=r.emissiveFactor;a.emissive=new Ce().setRGB(h[0],h[1],h[2],Kt)}return r.emissiveTexture!==void 0&&o!==_n&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Ct)),Promise.all(c).then(function(){const h=new o(a);return r.name&&(h.name=r.name),zn(h,r),t.associations.set(h,{materials:e}),r.extensions&&as(s,h,r),h})}createUniqueName(e){const t=st.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[qe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return ad(l,a,t)})}const o=[];for(let a=0,l=e.length;a<l;a++){const c=e[a],u=lM(c),h=s[u];if(h)o.push(h.promise);else{let d;c.extensions&&c.extensions[qe.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=ad(new tn,c,t),s[u]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){const t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){const u=o[l].material===void 0?rM(this.cache):this.getDependency("material",o[l].material);a.push(u)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(l){const c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let f=0,g=u.length;f<g;f++){const _=u[f],m=o[f];let p;const y=c[f];if(m.mode===pn.TRIANGLES||m.mode===pn.TRIANGLE_STRIP||m.mode===pn.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new i0(_,y):new yt(_,y),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===pn.TRIANGLE_STRIP?p.geometry=id(p.geometry,rf):m.mode===pn.TRIANGLE_FAN&&(p.geometry=id(p.geometry,pc));else if(m.mode===pn.LINES)p=new h0(_,y);else if(m.mode===pn.LINE_STRIP)p=new ih(_,y);else if(m.mode===pn.LINE_LOOP)p=new u0(_,y);else if(m.mode===pn.POINTS)p=new d0(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&aM(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),zn(p,r),m.extensions&&as(s,p,m),t.assignFinalMaterial(p),h.push(p)}for(let f=0,g=h.length;f<g;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&as(s,h[0],r),h[0];const d=new ui;r.extensions&&as(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,g=h.length;f<g;f++)d.add(h[f]);return d})}loadCamera(e){let t;const n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new zt(eo.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Ra(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),zn(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){const r=s.pop(),o=s,a=[],l=[];for(let c=0,u=o.length;c<u;c++){const h=o[c];if(h){a.push(h);const d=new Fe;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new th(a,l)})}loadAnimation(e){const t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],u=[];for(let h=0,d=s.channels.length;h<d;h++){const f=s.channels[h],g=s.samplers[f.sampler],_=f.target,m=_.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,y=s.parameters!==void 0?s.parameters[g.output]:g.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",y)),c.push(g),u.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){const d=h[0],f=h[1],g=h[2],_=h[3],m=h[4],p=[];for(let M=0,v=d.length;M<v;M++){const A=d[M],w=f[M],T=g[M],C=_[M],E=m[M];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();const b=n._createAnimationTracks(A,w,T,C,E);if(b)for(let P=0;P<b.length;P++)p.push(b[P])}const y=new M0(r,void 0,p);return zn(y,s),y})}createNodeMesh(e){const t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){const o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){const t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,u=a.length;c<u;c++)o.push(n.getDependency("node",a[c]));const l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){const u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,hM)});for(let f=0,g=h.length;f<g;f++)u.add(h[f]);return u})}_loadNodeShallow(e){const t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let u;if(r.isBone===!0?u=new yf:c.length>1?u=new ui:c.length===1?u=c[0]:u=new _t,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=o),zn(u,r),r.extensions&&as(n,u,r),r.matrix!==void 0){const h=new Fe;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!s.associations.has(u))s.associations.set(u,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){const h=s.associations.get(u);s.associations.set(u,{...h})}return s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],s=this,r=new ui;n.name&&(r.name=s.createUniqueName(n.name)),zn(r,n),n.extensions&&as(t,r,n);const o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let u=0,h=l.length;u<h;u++)r.add(l[u]);const c=u=>{const h=new Map;for(const[d,f]of s.associations)(d instanceof Wn||d instanceof Lt)&&h.set(d,f);return u.traverse(d=>{const f=s.associations.get(d);f!=null&&h.set(d,f)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){const o=[],a=e.name?e.name:e.uuid,l=[];wi[r.path]===wi.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(a);let c;switch(wi[r.path]){case wi.weights:c=nr;break;case wi.rotation:c=ir;break;case wi.translation:case wi.scale:c=sr;break;default:n.itemSize===1?c=nr:c=sr;break}const u=s.interpolation!==void 0?sM[s.interpolation]:Qr,h=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){const g=new c(l[d]+"."+wi[r.path],t.array,h,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=Lc(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const s=this instanceof ir?iM:Xf;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function dM(i,e,t){const n=e.attributes,s=new jn;if(n.POSITION!==void 0){const a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new D(l[0],l[1],l[2]),new D(c[0],c[1],c[2])),a.normalized){const u=Lc(Ks[a.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const a=new D,l=new D;for(let c=0,u=r.length;c<u;c++){const h=r[c];if(h.POSITION!==void 0){const d=t.json.accessors[h.POSITION],f=d.min,g=d.max;if(f!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),d.normalized){const _=Lc(Ks[d.componentType]);l.multiplyScalar(_)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;const o=new Yn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function ad(i,e,t){const n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(const o in n){const a=Cc[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){const o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Ze.workingColorSpace!==Kt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ze.workingColorSpace}" not supported.`),zn(i,e),dM(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?oM(i,e.targets,t):i})}class La extends yt{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.forceUpdate=!1,this.camera=new zt;const n=this,s=t.color!==void 0?new Ce(t.color):new Ce(8355711),r=t.textureWidth||512,o=t.textureHeight||512,a=t.clipBias||0,l=t.shader||La.ReflectorShader,c=t.multisample!==void 0?t.multisample:4,u=new ai,h=new D,d=new D,f=new D,g=new Fe,_=new D(0,0,-1),m=new ze,p=new D,y=new D,M=new ze,v=new Fe,A=this.camera,w=new qn(r,o,{samples:c,type:Yi}),T=new yn({name:l.name!==void 0?l.name:"unspecified",uniforms:pf.clone(l.uniforms),fragmentShader:l.fragmentShader,vertexShader:l.vertexShader});T.uniforms.tDiffuse.value=w.texture,T.uniforms.color.value=s,T.uniforms.textureMatrix.value=v,this.material=T,this.onBeforeRender=function(C,E,b){if(d.setFromMatrixPosition(n.matrixWorld),f.setFromMatrixPosition(b.matrixWorld),g.extractRotation(n.matrixWorld),h.set(0,0,1),h.applyMatrix4(g),p.subVectors(d,f),p.dot(h)>0===!0&&this.forceUpdate===!1)return;p.reflect(h).negate(),p.add(d),g.extractRotation(b.matrixWorld),_.set(0,0,-1),_.applyMatrix4(g),_.add(f),y.subVectors(d,_),y.reflect(h).negate(),y.add(d),A.position.copy(p),A.up.set(0,1,0),A.up.applyMatrix4(g),A.up.reflect(h),A.lookAt(y),A.far=b.far,A.updateMatrixWorld(),A.projectionMatrix.copy(b.projectionMatrix),v.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),v.multiply(A.projectionMatrix),v.multiply(A.matrixWorldInverse),v.multiply(n.matrixWorld),u.setFromNormalAndCoplanarPoint(h,d),u.applyMatrix4(A.matrixWorldInverse),m.set(u.normal.x,u.normal.y,u.normal.z,u.constant);const O=A.projectionMatrix;M.x=(Math.sign(m.x)+O.elements[8])/O.elements[0],M.y=(Math.sign(m.y)+O.elements[9])/O.elements[5],M.z=-1,M.w=(1+O.elements[10])/O.elements[14],m.multiplyScalar(2/m.dot(M)),O.elements[2]=m.x,O.elements[6]=m.y,O.elements[10]=m.z+1-a,O.elements[14]=m.w,n.visible=!1;const H=C.getRenderTarget(),W=C.xr.enabled,j=C.shadowMap.autoUpdate;C.xr.enabled=!1,C.shadowMap.autoUpdate=!1,C.setRenderTarget(w),C.state.buffers.depth.setMask(!0),C.autoClear===!1&&C.clear(),C.render(E,A),C.xr.enabled=W,C.shadowMap.autoUpdate=j,C.setRenderTarget(H);const X=b.viewport;X!==void 0&&C.state.viewport(X),n.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return w},this.dispose=function(){w.dispose(),n.material.dispose()}}}La.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};function fM(i,e){const t=new Ci({color:5262409,roughness:.8}),n=new Ci({color:1513757,roughness:.46}),s=new Ci({color:8881536,metalness:.72,roughness:.27}),r=new Ci({color:8933681,roughness:.5}),o=new _n({color:new Ce(3.5,3.8,4.1)}),a=new _n({color:new Ce(5,2.8,.82)});function l(y,M,v,A,w,T,C){const E=new yt(new cr(w,T,C),y);return E.position.set(M,v,A),i.add(E),E}const c=new Ci({color:1645086,roughness:.59,metalness:.08});l(c,0,-.08,0,32,.14,32),l(n,0,5.16,0,32,.25,32);for(const y of[-1,1]){l(t,0,2.5,9*y,24,5,.24),l(n,10*y,2.5,0,.18,5,18);for(let v=-16;v<=16;v++)l(r,10*y-y*.14,2.48,v*.22,.15,4.96,.136);for(let v=-7;v<=7;v++)l(n,v*1.5,2.5,y*8.85,.035,5,.035),l(n,v*1.5,-.007,0,.009,.005,18),l(n,0,-.007,v*1.5,20,.005,.009);l(a,0,.18,8.78*y,20,.038,.04),l(n,0,.08,8.78*y,20,.14,.06);for(const v of[-1,1]){l(n,v*6,2.5,y*8.45,2.7,5,.68),l(s,v*6,2.25,y*8.1,2.2,4.5,.04);for(let A=0;A<26;A++)l(n,v*6,4.45-A*.168,y*8.07,2.21,.025,.05);l(o,v*4.62,2.5,y*8.26,.065,4.9,.1),l(a,y*9.7,2.5,v*3.7,.1,5,.05)}for(let v=-3;v<=3;v++)l(o,y*9.75,3.2,v*.9,.13,2.5,.84);l(o,y*2.8,4.97,0,.82,.07,12),l(o,0,4.96,y*4,4.76,.09,.15);const M=new Af(y<0?16769983:14807551,2.1);M.position.set(y*5,7,y*3),i.add(M)}i.add(new C0(16775405,11241330,1.1));const u=new vf(512,{type:Yi}),h=new gf(.1,35,u);h.position.set(0,1,0),h.update(e,i);const d=new xc(e);i.environment=d.fromCubemap(u.texture).texture,i.environmentIntensity=1.58,d.dispose(),u.dispose();const f=new La(new wa(4.35,144),{textureWidth:768,textureHeight:512,color:5592154,clipBias:.002});f.rotateX(-Math.PI/2),f.position.y=-.003,i.add(f);for(const[y,M,v]of[[4.35,.14,s],[4.42,.02,a],[4.47,.018,n]]){const A=new yt(new oh(y,y+M,144),v);A.rotateX(-Math.PI/2),i.add(A)}const g=document.createElement("canvas");g.width=g.height=128;const _=g.getContext("2d"),m=_.createRadialGradient(64,64,0,64,64,64);m.addColorStop(0,"#000"),m.addColorStop(.68,"#000b"),m.addColorStop(1,"#0000"),_.fillStyle=m,_.fillRect(0,0,128,128);const p=new yt(new oo(1,1),new _n({map:new sh(g),transparent:!0,depthWrite:!1}));return p.rotateX(-Math.PI/2),p.position.y=.001,i.add(p),p}const pM=""+new URL("amg-0-n0ohlNTC.wav",import.meta.url).href,mM=""+new URL("amg-1-CMChYO51.wav",import.meta.url).href,gM=""+new URL("aventador-0-DUDV6Eiz.wav",import.meta.url).href,_M=""+new URL("aventador-1-R0nlGxdr.wav",import.meta.url).href,vM=""+new URL("carbon-0-Clx6wSQP.wav",import.meta.url).href,xM=""+new URL("carbon-1-BQHGuW-u.wav",import.meta.url).href,yM=""+new URL("daytona-0-Bwn2tbQt.wav",import.meta.url).href,MM=""+new URL("daytona-1-DEoxQCDh.wav",import.meta.url).href,bM=""+new URL("fastback-0-C19bj-fO.wav",import.meta.url).href,SM=""+new URL("fastback-1-SMuHHQJS.wav",import.meta.url).href,EM=""+new URL("hybrid-0-l6i3D8NO.wav",import.meta.url).href,TM=""+new URL("hybrid-1-B32hJElu.wav",import.meta.url).href,wM=""+new URL("nocturne-0-D3aHk2vu.wav",import.meta.url).href,AM=""+new URL("nocturne-1-C-61MEwK.wav",import.meta.url).href,RM=""+new URL("zonda-0-CqeGh3vP.wav",import.meta.url).href,CM=""+new URL("zonda-1-f6z8dBzf.wav",import.meta.url).href,LM={cinema:1,abs:1,traction:1,stability:1,drift:1,steering:1,braking:1,full:1,smooth:1,music:1},PM=()=>Object.fromEntries((globalThis.document?.cookie||"").split("; ").filter(i=>i.startsWith("sp-")).map(i=>{const[e,t]=i.slice(3).split("=");return[e,+t]}));let Vr={},ld=-1e9;function qf(i){const e=globalThis.performance?.now?.()??0;return e-ld>800&&(Vr={...Vr,...PM()},ld=e),Vr[i]??LM[i]}function DM(i,e){Vr[i]=1,globalThis.document&&(document.cookie="sp-"+i+"=1; path=/; max-age=14400; samesite=lax")}function IM(i,e){Vr[i]=+e,globalThis.document&&(document.cookie="sp-"+i+"="+ +e+"; path=/; max-age=31536000; samesite=lax")}const Gr={nocturne:["Toyota Supra A80",1950,3550],carbon:["McLaren P1 twin-turbo V8",2150,4290],fastback:["2021 Mustang Mach 1",1200,2950],amg:["Mercedes-AMG GT · Fi Exhaust",1800,4350],daytona:["Daytona SP3 · NOVITEC exhaust",2650,5650],zonda:["Pagani Huayra V12",1390,3100],hybrid:["2017 Acura NSX hybrid",1600,4180],aventador:["Lamborghini Aventador",1620,3090]},ks=(i,e,t)=>Math.max(e,Math.min(i,t));function UM(i,e,t){if(typeof OfflineAudioContext<"u"&&i instanceof OfflineAudioContext||!Object.hasOwn(Gr,t))return;let n=!1;const s=[],r=new AbortController,o=i.createBiquadFilter();o.type="lowpass",o.Q.value=-3,o.frequency.value=4200,o.connect(e);const a=u=>{if(n||i.state!=="running")return;const h=i.currentTime,d=1.7,f=ks(u.detail||1,0,1),g=i.createBufferSource(),_=i.createBiquadFilter(),m=i.createGain();g.buffer=i.createBuffer(1,Math.ceil(i.sampleRate*d),i.sampleRate);const p=g.buffer.getChannelData(0);for(let y=0;y<p.length;y++)p[y]=Math.random()*2-1;_.type="bandpass",_.Q.value=.8,_.frequency.setValueAtTime(260,h),_.frequency.exponentialRampToValueAtTime(2300,h+.22),_.frequency.exponentialRampToValueAtTime(480,h+d),m.gain.setValueAtTime(1e-4,h),m.gain.exponentialRampToValueAtTime(.5*f,h+.09),m.gain.exponentialRampToValueAtTime(1e-4,h+d),g.connect(_).connect(m).connect(e),g.onended=()=>{g.disconnect(),_.disconnect(),m.disconnect()},g.start()};globalThis.addEventListener?.("sp-whoosh",a);const l=()=>{if(n||i.state!=="running")return;const u=.7,h=i.sampleRate,d=i.createBufferSource(),f=i.createGain();d.buffer=i.createBuffer(1,Math.ceil(h*u),h);const g=d.buffer.getChannelData(0);for(let _=0;_<14;_++){const m=_?Math.random()**1.6*.42:0,p=_?.1+.3*Math.random():1,y=_?160+400*Math.random():38,M=_?900+2600*Math.random():170;for(let v=Math.floor(m*h),A=0;v<g.length;v++,A++){const w=A/h,T=Math.exp(-w*y);if(T<.002)break;g[v]+=p*T*(.55*(Math.random()*2-1)+.45*Math.sin(w*M*6.283))}}f.gain.value=.5,d.connect(f).connect(e),d.onended=()=>{d.disconnect(),f.disconnect()},d.start()};return globalThis.addEventListener?.("sp-smash",l),{pending:Promise.all([0,1].map(async u=>{const h=t+"-"+u,d=await fetch(new URL(Object.assign({"./audio/amg-0.wav":pM,"./audio/amg-1.wav":mM,"./audio/aventador-0.wav":gM,"./audio/aventador-1.wav":_M,"./audio/carbon-0.wav":vM,"./audio/carbon-1.wav":xM,"./audio/daytona-0.wav":yM,"./audio/daytona-1.wav":MM,"./audio/fastback-0.wav":bM,"./audio/fastback-1.wav":SM,"./audio/hybrid-0.wav":EM,"./audio/hybrid-1.wav":TM,"./audio/nocturne-0.wav":wM,"./audio/nocturne-1.wav":AM,"./audio/zonda-0.wav":RM,"./audio/zonda-1.wav":CM})[`./audio/${h}.wav`],import.meta.url),{signal:r.signal});if(!d.ok)throw Error(h+" HTTP "+d.status);return i.decodeAudioData(await d.arrayBuffer())})).then(u=>{if(!(n||i.state==="closed"))for(const h of u){const d=i.createBufferSource(),f=i.createGain();d.buffer=h,d.loop=!0,f.gain.value=0,d.connect(f).connect(o),d.start(),s.push({source:d,gain:f})}}).catch(u=>{n||console.warn("Using original motor for "+t,u)}),get ready(){return s.length===2&&!n},update(u,h,d=1){if(n||s.length!==2)return;const f=ks(Number(u)||900,650,1e4),g=ks(Number(h)||0,0,1),[,_,m]=Gr[t],p=ks((f-_*.82)/(m-_*.82)+.13*g,0,1),y=p*(.83+.17*g)*Math.PI/2;o.frequency.setTargetAtTime(2200+2600*p+6300*g,i.currentTime,.056);const M=(.29+.45*g)*ks(d,0,1);for(const[v,{source:A,gain:w}]of s.entries())A.playbackRate.setTargetAtTime(ks(f/Gr[t][v+1],.5,2.65),i.currentTime,.05),w.gain.setTargetAtTime(M*(v?Math.sin(y):Math.cos(y)),i.currentTime,.035)},stop(){if(!n){n=!0,globalThis.removeEventListener?.("sp-whoosh",a),globalThis.removeEventListener?.("sp-smash",l),r.abort(),s.length||o.disconnect();for(const{gain:u,source:h}of s)u.gain.setTargetAtTime(0,i.currentTime,.01),h.onended=()=>{h.disconnect(),u.disconnect(),o.disconnect()},h.stop(i.currentTime+.08)}}}}const NM=[{id:"nocturne",name:"Toyota GR Supra Widebody",paint:"#222730",accent:"#bb3224",base:2.56,track:1.665,wheel:.706,tyre:.321,height:1.282,body:2.015,length:4.57,belt:.802,sill:.108,dash:-.56,seat:.22},{id:"fastback",name:"1969 Ford Mustang Mach 1",paint:"#454349",accent:"#17191c",base:2.744,track:1.5,wheel:.684,tyre:.255,height:1.29,body:1.82,length:4.76,belt:.835,sill:.17,dash:-.555,seat:.185},{id:"carbon",name:"Koenigsegg Carbon",paint:"#29292b",accent:"#f4c34d",base:2.7,track:1.684,wheel:.71,tyre:.307,height:1.21,body:2.03,length:4.61,belt:.765,sill:.106,dash:-.551,seat:.09},{id:"zonda",name:"Pagani Zonda R",paint:"#191b21",accent:"#c5ad77",base:2.73,track:1.68,wheel:.696,tyre:.312,height:1.14,body:2.054,length:4.434,belt:.75,sill:.105,dash:-.753,seat:-.159}],FM=[{id:"aventador",name:"Lamborghini Aventador Roadster",paint:"#252833",accent:"#d3932d",base:2.7,track:1.7,wheel:.702,tyre:.314,height:1.136,body:2.03,length:4.78,belt:.768,sill:.108,dash:-.72,seat:-.036},{id:"amg",name:"Mercedes-AMG GT3",paint:"#15203a",accent:"#e53027",base:2.63,track:1.71,wheel:.69,tyre:.315,height:1.238,body:2.049,length:4.746,belt:.854,sill:.095,dash:-.203,seat:.456},{id:"hybrid",name:"All-Terrain Hybrid Concept",paint:"#293537",accent:"#f18a1c",base:2.995,track:1.993,wheel:1.01,tyre:.414,height:1.705,body:2.28,length:4.6,belt:1.085,sill:.375,dash:-.614,seat:.13},{id:"daytona",name:"Ferrari Daytona SP3",paint:"#500f16",accent:"#d9a848",base:2.65,track:1.683,wheel:.719,tyre:.306,height:1.142,body:2.05,length:4.686,belt:.744,sill:.102,dash:-.66,seat:-.003}],Fn={carbon:"Koenigsegg Carbon",fastback:"1969 Ford Mustang Mach 1",zonda:"Pagani Zonda R",nocturne:"Toyota GR Supra Widebody",aventador:"Lamborghini Aventador Roadster",amg:"Mercedes-AMG GT3",hybrid:"All-Terrain Hybrid Concept",daytona:"Ferrari Daytona SP3",porsche:"Porsche 911 Turbo S"},OM={mass:1640,power:478,grip:1.17,steer:1.02,brake:12.6,drag:.69,height:.46,hz:1.9,awd:.32},Tr=(i,e,t)=>Math.max(.08,Math.min(1,(i-e)/(t-e)));function jf(i){if(i!=="porsche"&&!uh.includes(i))return null;const e=i==="porsche"?OM:If(i),t={Speed:Tr(Math.cbrt(e.power/e.drag),5.8,11),Acceleration:Tr(Math.sqrt(e.power/e.mass)*(1+.25*e.awd)*Math.sqrt(e.grip),.3,.98),Handling:Tr(e.grip*e.steer-(e.mass-1200)*12e-5,.62,1.7),Braking:Tr(e.brake,6.5,15.4),"Off-road":Tr(e.height*.9+e.awd*1.2-e.hz*.12,.02,1.12)},n=Object.values(t);return{bars:t,power:Math.round(e.power*1.341),mass:e.mass,awd:e.awd>0,rating:Math.round(400+560*(.3*n[0]+.3*n[1]+.25*n[2]+.1*n[3]+.05*n[4]))}}const kM=""+new URL("alpine-CmwdZr7J.jpg",import.meta.url).href,BM=""+new URL("celestial-CJeCz6KG.jpg",import.meta.url).href,zM=""+new URL("desert-D0u9Eoj-.jpg",import.meta.url).href,HM=""+new URL("glitch-BSAP8Foh.jpg",import.meta.url).href,VM=""+new URL("paper-CGkzHgKy.jpg",import.meta.url).href,GM=""+new URL("wilds-DewBTxgz.jpg",import.meta.url).href,Gn=[{id:"alpine",name:"Alpine Pass",line:"24 km of mountain road above the lake",port:5198,env:"VITE_ALPINE_URL",query:""},{id:"celestial",name:"Celestial Divide",line:"Marble causeways over a storm of light",port:5197,env:"VITE_CELESTIAL_URL",query:""},{id:"glitch",name:"Glitched Reality",line:"A broken road through the void",port:5195,env:"VITE_GLITCH_URL",query:""},{id:"paper",name:"Unfinished World",line:"A city on paper, still being drawn in pencil",port:5260,env:"VITE_PAPER_URL",query:"go&tour"},{id:"desert",name:"Lost Ages",line:"Open sand below the pharaohs",port:5196,env:"VITE_LOST_AGES_URL",query:""},{id:"wilds",name:"Living Wilds",line:"Rainforest, rivers and ruins",port:5250,env:"VITE_WILDS_URL",query:"wilds&go"}],Vi=[{name:"You’re Late",number:"one",world:"alpine"},{name:"The Woman Who Never Lost",number:"two",world:"celestial"},{name:"Nine Seconds",number:"three",world:"glitch"},{name:"Don’t Run Out of Paper",number:"four",world:"paper"},{name:"The Man Who Liked It Here",number:"five",world:"desert"},{name:"Breathe",number:"six",world:"wilds"}],Yf=i=>new URL(Object.assign({"./loading/alpine.jpg":kM,"./loading/celestial.jpg":BM,"./loading/desert.jpg":zM,"./loading/glitch.jpg":HM,"./loading/paper.jpg":VM,"./loading/wilds.jpg":GM})[`./loading/${i}.jpg`],import.meta.url).href;function Pc(i,e,t,n={},s=!0,r=""){const o=Gn.find(l=>l.id===i),a=new URL(n[o.env]||"http://127.0.0.1:"+o.port+"/",location.href);for(const l of o.query.split("&").filter(Boolean))a.searchParams.set(l,"1");return a.searchParams.set("vehicle",e),a.searchParams.set("metric",s?"1":"0"),t&&a.searchParams.set("room",t),r&&a.searchParams.set("phone",r),a}const wr={rpm:900,gear:1},Kf=["alpine","celestial","glitch","paper","desert","wilds"],fh="dimension-sp/medals-1",$f=()=>{try{return new Set(JSON.parse(localStorage.getItem(fh))||[])}catch{return new Set}},Oi=$f();function cd(){return[+Oi.has("boost"),+Oi.has("speed"),Kf.filter(i=>Oi.has(i)).length,uh.filter(i=>Oi.has(i)).length]}const WM=new Set([...uh,...Kf,"boost","speed"]);function hd(i){cd();let e=!1;for(const t of i)WM.has(t)&&!Oi.has(t)&&(Oi.add(t),e=!0);if(e){if(!document.body.classList.contains("sp-story"))try{localStorage.setItem(fh,JSON.stringify([...Oi]))}catch{}cd().forEach((t,n)=>{})}}const ph=/^(localhost|127\.0\.0\.1)$/;function XM(i){if(window===top)return;const e=location.ancestorOrigins?.[location.ancestorOrigins.length-1]||new URL(document.referrer||location.href).origin;(e===location.origin||ph.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):5198$/.test(e))&&top.postMessage(i,e)}const qM=i=>(i.origin===location.origin||ph.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):(519[5-8]|5250|5260)$/.test(i.origin))&&(window===top||i.source===top);typeof window<"u"&&(addEventListener("message",i=>{!i.data?.spAwards||!Array.isArray(i.data.spAwards)||i.data.spAwards.length>16||i.origin!==location.origin&&!(ph.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):(519[5-8]|5250|5260)$/.test(i.origin))||window!==top&&i.source!==top||(hd(i.data.spAwards),window===top&&i.source!==window&&i.source?.postMessage({spAwards:[...Oi]},i.origin))}),addEventListener("storage",i=>{i.key===fh&&hd($f())}));typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;Array.from({length:64},(i,e)=>({a:e*2.39996,r:e*.618%1,v:.7+e*.377%1,w:.5+e*.713%1.1}));const ud=[0,[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27]],pa=new Uint8Array(512),Dc=new Uint8Array(256);for(let i=0,e=1;i<255;i++)pa[i]=pa[i+255]=e,Dc[e]=i,e=e<<1^(e>127?285:0);const dd=(i,e)=>i&&e?pa[Dc[i]+Dc[e]]:0;function jM(i,e){let t=[1];for(let s=0;s<e;s++)t=[...t,0].map((r,o)=>r^(o?dd(t[o-1],pa[s]):0));const n=[...i,...Array(e).fill(0)];for(let s=0;s<i.length;s++){const r=n[s];if(r)for(let o=0;o<t.length;o++)n[s+o]^=dd(t[o],r)}return n.slice(i.length)}function YM(i){const e=[...new TextEncoder().encode(i)],t=ud.findIndex((T,C)=>C&&T[1]*T[2]>=e.length+2);if(t<1)throw Error("Link too long for this QR code");const[n,s,r]=ud[t],o=s*r,a=[],l=(T,C)=>{for(;C--;)a.push(T>>C&1)};for(l(4,4),l(e.length,8),e.forEach(T=>l(T,8)),l(0,Math.min(4,o*8-a.length));a.length%8;)a.push(0);const c=[];for(let T=0;T<a.length;T+=8)c.push(parseInt(a.slice(T,T+8).join(""),2));for(let T=0;c.length<o;T++)c.push(T%2?17:236);const u=Array.from({length:s},(T,C)=>c.slice(C*r,C*r+r)),h=u.map(T=>jM(T,n)),d=[];for(let T=0;T<r;T++)for(const C of u)d.push(C[T]);for(let T=0;T<n;T++)for(const C of h)d.push(C[T]);const f=17+4*t,g=Array.from({length:f},()=>Array(f).fill(null)),_=(T,C,E)=>{T>=0&&C>=0&&T<f&&C<f&&(g[T][C]=!!E)};for(const[T,C]of[[0,0],[0,f-7],[f-7,0]])for(let E=-1;E<8;E++)for(let b=-1;b<8;b++){const P=Math.max(Math.abs(b-3),Math.abs(E-3));_(T+E,C+b,P!==2&&P<4)}if(t>1)for(let T=-2;T<3;T++)for(let C=-2;C<3;C++)_(f-7+T,f-7+C,Math.max(Math.abs(C),Math.abs(T))!==1);for(let T=8;T<f-8;T++)g[6][T]??=T%2===0,g[T][6]??=T%2===0;const m=T=>{let C=T<<10;for(let b=4;b>=0;b--)C>>10+b&1&&(C^=1335<<b);C=(T<<10|C)^21522;const E=b=>C>>b&1;for(let b=0;b<15;b++)_(b<6?b:b<8?b+1:f-15+b,8,E(b)),_(8,b<8?f-1-b:b<9?7:14-b,E(b));_(f-8,8,1)};m(0);const p=g.map(T=>T.map(C=>C===null));let y=0;for(let T=f-1,C=!0;T>0;T-=2,C=!C){T===6&&T--;for(let E=0;E<f;E++){const b=C?f-1-E:E;for(const P of[T,T-1])p[b][P]&&(g[b][P]=!!(d[y>>3]>>7-y%8&1),y++)}}const M=[(T,C)=>(T+C)%2,T=>T%2,(T,C)=>C%3,(T,C)=>(T+C)%3,(T,C)=>(T>>1)+Math.floor(C/3)&1,(T,C)=>T*C%2+T*C%3,(T,C)=>(T*C%2+T*C%3)%2,(T,C)=>((T+C)%2+T*C%3)%2],v=g.map(T=>[...T]);let A,w=1e9;return M.forEach((T,C)=>{for(let b=0;b<f;b++)for(let P=0;P<f;P++)g[b][P]=p[b][P]?v[b][P]!==(T(b,P)===0):v[b][P];m(C);const E=KM(g);E<w&&(w=E,A=g.map(b=>[...b]))}),A}function KM(i){const e=i.length,t=i[0].map((r,o)=>i.map(a=>a[o]));let n=0,s=0;for(const r of[i,t])for(const o of r){const a=o.map(Number).join("");for(const l of a.match(/0{5,}|1{5,}/g)||[])n+=l.length-2;for(let l=0;l<e-10;l++)/^(10111010000|00001011101)/.test(a.slice(l,l+11))&&(n+=40)}for(let r=0;r<e;r++)for(let o=0;o<e;o++)s+=i[r][o],r&&o&&i[r][o]===i[r-1][o]&&i[r][o]===i[r][o-1]&&i[r][o]===i[r-1][o-1]&&(n+=3);return n+10*Math.floor(Math.abs(s/e/e*20-10))}function $M(i){const e=YM(i),t=e.length+8;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#fff" d="M0 0h${t}v${t}H0z"/><path fill="#000" d="${e.flatMap((n,s)=>n.map((r,o)=>r?`M${o+4} ${s+4}h1v1h-1z`:"")).join("")}"/></svg>`}const ZM=new Set(["pause","back","ok","up","down","left","right","camera","reset","sound","look"]),wl=(i,e,t)=>Number.isFinite(i)?Math.max(e,Math.min(t,i)):0;function JM(i){return!i||typeof i!="object"?null:typeof i.k=="string"?ZM.has(i.k)?{k:i.k}:null:"s"in i?{s:wl(i.s,-1,1),g:wl(i.g,0,1),b:wl(i.b,0,1),h:i.h?1:0,r:i.r?1:0}:null}const QM=i=>new Promise(e=>setTimeout(e,i));async function fd(i){const e=await fetch("/phone-link",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(i),cache:"no-store",signal:AbortSignal.timeout(6e3)});if(e.status===404)return null;if(!e.ok)throw Error("Link "+e.status);return e.json()}async function eb(i){await i.setLocalDescription();const e=performance.now()+2500;for(;i.iceGatheringState!=="complete"&&performance.now()<e;)await QM(40);return i.localDescription.sdp}const tb=()=>{const i={readyState:0,bufferedAmount:0,onopen:null,onmessage:null,onclose:null};return i.tell=e=>i.onmessage?.({data:typeof e=="string"?e:JSON.stringify(e)}),i},nb=i=>["failed","closed","disconnected"].includes(i.connectionState);function ib(i){const e=tb();let t,n,s="",r=!0,o=null,a=performance.now(),l;const c=()=>{const g=t;t=n=null,g?.close()},u=g=>{g===t&&(c(),a=performance.now(),r&&e.tell({pad:0}))};async function h(g,_){s=_;const m=new RTCPeerConnection;let p=null;m.ondatachannel=y=>{p=y.channel,p.onopen=()=>{c(),t=m,n=p,e.tell({pad:1}),n.send('{"game":1}'),o&&n.send(o)},p.onclose=()=>u(m),p.onmessage=M=>{if(m!==t||typeof M.data!="string"||M.data.length>512)return;let v;try{v=JM(JSON.parse(M.data))}catch{}v&&e.tell(v)}},m.onconnectionstatechange=()=>{nb(m)&&(m===t?u(m):m.close())},await m.setRemoteDescription({type:"offer",sdp:g}),await fd({code:i,side:"game",id:_,answer:await eb(m)}),setTimeout(()=>{m!==t&&m.close()},15e3)}async function d(){let g=0;for(;r;){try{const _=await fd({code:i,side:"game"});if(!r)return;g=0,e.readyState===0&&(e.readyState=1,e.onopen?.(),e.tell({page:location.origin+"/pad/#"+i,pad:0})),_?.offer&&_.id!==s&&await h(_.offer,_.id).catch(()=>{})}catch{if(++g>3)return e.close()}if(!n&&performance.now()-a>6e5)return e.idle=!0,e.close();await new Promise(_=>{l=_,setTimeout(_,n?4e3:f()?900:5e3)})}}const f=()=>!document.hidden;return e.send=g=>{g[0]==="{"&&g.includes('"v"')&&(o=g),n?.readyState==="open"&&n.bufferedAmount<4096&&n.send(g)},e.close=()=>{r&&(r=!1,e.readyState=3,l?.(),c(),removeEventListener("pagehide",e.close),e.onclose?.({code:1e3}))},addEventListener("pagehide",e.close),d(),e}const Je=globalThis.document,sb="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",Di=!Je||window===window.parent,mh=/^(localhost|127\.0\.0\.1)$/.test(globalThis.location?.hostname||""),Ic=!mh&&"direct"||"ws://127.0.0.1:5273",pd={pause:"Escape",back:"Escape",ok:"Enter",up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight",camera:"KeyC",reset:"KeyR",sound:"KeyM",look:"KeyB"};let bt={state:"off",page:"",phone:!1},ki,Ii,Uc,Al=0,wn=null,ma=-1e9,Ir=0,md=0;const Nt={steer:0,gas:0,brake:0,hand:0,back:0},gd=()=>!!Je.getElementById("worlds")&&!!Je.getElementById("strip"),Zf=()=>[...Je.querySelectorAll("dialog[open],.sp-sheet")].some(i=>i.getClientRects().length),Jf=(...i)=>i.includes(Je.body.dataset.mode),Qf=()=>Zf()||Jf("pause","menu","finish","cars")||!!Je.querySelector("#sp-loading.ready")||!!Je.querySelector("#overlay .row")?.getClientRects().length,rb=()=>Jf("loading","standby","transfer")||!!Je.getElementById("sp-loading"),Ur=()=>{const i=Je.activeElement;return i?.tagName==="IFRAME"&&i.clientWidth>200&&i.contentWindow?i:null},gh=i=>new URL(i.src||location.href,location.href).origin,Wr=()=>bt;function ob(){const i=performance.now();if(!wn||i-ma>500||Je.hidden)return Nt.steer=Nt.gas=Nt.brake=Nt.hand=Nt.back=0,Ir=3,null;if((Qf()||rb())&&(Ir=3),Ir>0)return Ir--,Nt.steer=Nt.gas=Nt.brake=Nt.hand=Nt.back=0,Nt;const e=1-Math.exp(-Math.min(80,i-md)/28);return md=i,Nt.steer+=(wn.s-Nt.steer)*e,Nt.gas=wn.g,Nt.brake=wn.b,Nt.hand=wn.h,Nt.back=wn.r?1:0,Nt}const Ar=i=>({value:i,pressed:i>.5,touched:i>0}),Rl=i=>i?Math.sign(i)*(.098+.902*Math.min(1,Math.abs(i))):0;function ab(){let i=[];try{i=[...lb?.()||[]]}catch{}const e=ob();if(!e)return i;const t=Array.from({length:17},()=>Ar(0));return t[0]=Ar(e.hand),t[4]=Ar(e.back),t[6]=Ar(Rl(e.brake)),t[7]=Ar(Rl(e.gas)),[{id:"Drift Delirium phone",index:7,connected:!0,mapping:"standard",timestamp:ma,axes:[Rl(e.steer),0,0,0],buttons:t,vibrationActuator:null},...i]}const lb=globalThis.navigator?.getGamepads?.bind(navigator);if(Je&&navigator)try{Object.defineProperty(navigator,"getGamepads",{value:ab,configurable:!0})}catch{}function cb(i){const e=Je.activeElement&&Je.activeElement!==Je.documentElement?Je.activeElement:Je.body,t=[...Je.querySelectorAll("dialog[open]")].at(-1),n={code:i,key:i.startsWith("Key")?i.slice(3).toLowerCase():i,bubbles:!0,cancelable:!0,composed:!0},s=!e.dispatchEvent(new KeyboardEvent("keydown",n));if(e.dispatchEvent(new KeyboardEvent("keyup",n)),!s&&(i==="Enter"&&e.isConnected&&e.matches("button,a,summary")&&e.click(),i==="Escape"&&t?.open)){const r=new Event("cancel",{cancelable:!0});t.dispatchEvent(r)&&t.close()}}function hb(i){if(i.k){!Je.hidden&&Object.hasOwn(pd,i.k)&&cb(pd[i.k]);return}"s"in i&&(performance.now()-ma>1e3&&(Ir=3),wn=i,ma=performance.now())}function ep(i){const e=Ur();if(!e)return hb(i);wn=null,e.contentWindow.postMessage({spPhone:i},gh(e))}function Nc(){dispatchEvent(new CustomEvent("sp-phone"));for(const i of Je.querySelectorAll("iframe"))i.contentWindow?.postMessage({spPhoneLink:bt},gh(i))}function Gs(i){bt={...bt,...i},Nc()}const tp=()=>Je.cookie.match(/(?:^|; )sp-phone-code=([A-HJ-NP-Z2-9]{10})/)?.[1],np=i=>{Je.cookie="sp-phone-code="+(i||"")+"; path=/; samesite=lax"+(i?"":"; max-age=0")},ub=()=>Je&&tp()||void 0;function ga(){if(clearTimeout(Uc),ki)return;Ii||=Array.from(crypto.getRandomValues(new Uint8Array(10)),e=>sb[e%32]).join(""),np(Ii),bt.state==="off"&&Gs({state:"opening"});const i=ki=Ic==="direct"?ib(Ii):new WebSocket(Ic+"/?game="+Ii);i.onopen=()=>{Al=0},i.onmessage=e=>{let t;try{t=JSON.parse(e.data)}catch{return}typeof t.page=="string"?Gs({state:"ready",page:/^https?:\/\//.test(t.page)?t.page:"",phone:!!t.pad}):"pad"in t?(Gs({phone:!!t.pad}),t.pad||(wn=null)):ep(t)},i.onclose=()=>{if(ki===i&&(ki=null,wn=null,!!Ii)){if(i.idle)return Gs({state:"lost",phone:!1});Gs({state:++Al>2?"lost":"opening",phone:!1}),Uc=setTimeout(ga,Math.min(5e3,400*Al))}}}function ip(){if(!Di)return parent.postMessage({spPhoneUp:{ask:"drop"}},"*");Ii="",np("");const i=ki;ki=null,i?.close(),clearTimeout(Uc),wn=null,Gs({state:"off",page:"",phone:!1})}function db(){Di?ga():parent.postMessage({spPhoneUp:{ask:"open"}},"*")}const fb=()=>[...Je.querySelectorAll("#units,#unit")].find(i=>i.tagName==="SPAN");function Xo(i){if(!Di)return parent.postMessage({spPhoneUp:i},"*");ki?.readyState===1&&ki.send(JSON.stringify(i))}if(Je){if(addEventListener("message",n=>{const s=n.data;if(!(!s||typeof s!="object")){if(s.spPhone&&!Di&&n.source===parent)return ep(s.spPhone);if(s.spPhoneLink&&!Di&&n.source===parent)return bt=s.spPhoneLink,Nc();if(s.spPhoneUp){const r=[...Je.querySelectorAll("iframe")].find(l=>l.contentWindow===n.source);if(!r||n.origin!==gh(r))return;const{ask:o,...a}=s.spPhoneUp;Di?o==="open"?ga():o==="drop"?ip():o==="link"?Nc():r===Ur()&&Xo(a):parent.postMessage({spPhoneUp:s.spPhoneUp},"*")}}}),Di){const n=new URL(location.href),s=n.searchParams.get("phone");s!==null&&(n.searchParams.delete("phone"),history.replaceState(history.state,"",n)),Ii=/^[A-HJ-NP-Z2-9]{10}$/.test(s||"")?s:tp(),Ii&&ga()}else parent.postMessage({spPhoneUp:{ask:"link"}},"*");setInterval(()=>{if(!bt.phone||Ur()||Je.hidden||!Di&&Je.body.dataset.mode==="standby")return;if(gd())return Xo({v:0,g:0,r:0,m:"menu",w:"garage",u:0});const n=performance.now()-(wr.at??-1e9)<400;Xo({v:n?wr.speed:0,g:wr.gear,r:wr.rpm,m:Qf()?"menu":"drive",w:wr.world||"",u:/mph/i.test(fb()?.textContent||"")?1:0})},100);const i=n=>()=>{bt.phone&&!Ur()&&Xo({buzz:n})};addEventListener("sp-whoosh",i(120)),addEventListener("sp-smash",i(180));let e;setInterval(()=>{const n=bt.phone&&!Ur()&&!gd()&&!Zf()&&navigator.userActivation&&!navigator.userActivation.hasBeenActive;n&&!e?(e=Je.createElement("div"),e.setAttribute("role","status"),e.textContent="Click once on this screen for sound and full screen",e.style.cssText="position:fixed;left:50%;bottom:9%;transform:translateX(-50%);z-index:40;padding:10px 18px;border-radius:8px;background:#0b1016d9;color:#fff;font:600 16px system-ui;pointer-events:none",Je.body.append(e)):!n&&e&&(e.remove(),e=null)},700)}const pb=`#sp-phone{border:0;padding:0;margin:auto;width:min(720px,94vw);max-height:94vh;overflow:auto;border-radius:14px;background:#10161d;color:#f3f6f8;font:500 17px/1.45 system-ui;box-shadow:0 30px 90px #000b}
#sp-phone [hidden]{display:none!important}
#sp-phone::backdrop{background:#05080cb8}
#sp-phone>div{display:grid;grid-template-columns:minmax(200px,300px) 1fr;gap:30px;padding:30px;align-items:center}
#sp-phone figure{margin:0;border-radius:10px;overflow:hidden;background:#fff;aspect-ratio:1;display:grid;place-items:center;color:#44505c;text-align:center}
#sp-phone figure svg{width:100%;display:block}
#sp-phone h2{margin:0 0 12px;font:italic 800 40px/1 "Barlow Condensed",system-ui;text-transform:uppercase}
#sp-phone ol{margin:0 0 14px;padding-left:22px}#sp-phone li{margin:5px 0}
#sp-phone small{display:block;color:#a9b6c2;font-size:14px;line-height:1.45}
#sp-phone [role=status]{margin:16px 0;font-weight:700;color:#ffc24b}
#sp-phone .row{display:flex;gap:10px;flex-wrap:wrap}
#sp-phone button{height:auto;min-height:44px;width:auto;white-space:nowrap;padding:0 20px;border:0;border-radius:8px;background:#ffc24b;color:#14181c;font:700 16px system-ui;cursor:pointer}
#sp-phone button+button{background:#2a3540;color:#fff}
#sp-phone button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(max-width:560px){#sp-phone>div{grid-template-columns:1fr;gap:18px;padding:20px}#sp-phone figure{max-width:240px}}`;function sp(){if(Je.getElementById("sp-phone"))return;db();const i=Je.createElement("dialog"),e=Je.activeElement;i.id="sp-phone",i.setAttribute("aria-labelledby","sp-phone-title"),i.innerHTML=`<style>${pb}</style><div><figure></figure><section><h2 id="sp-phone-title">Drive with your phone</h2>
<ol><li>Join the same Wi-Fi as this computer.</li><li>Point your phone’s camera at the code.</li><li>Open the link and tap Start.</li></ol>
<small class="safe">Your phone will warn that the page is not private, because this computer made its own certificate. Choose Advanced or Show details, then continue.</small>
<p role="status"></p><div class="row"><button type="button">Close</button><button type="button" hidden>Disconnect phone</button></div></section></div>`;const[t,n]=i.querySelectorAll(".row button"),s=i.querySelector("figure"),r=i.querySelector("[role=status]");let o="",a=bt.phone;const l=()=>{const c=/^https?:\/\/(\d+\.){3}\d+/.test(bt.page);i.querySelector(".safe").hidden=!c||!bt.page.startsWith("https"),i.querySelector("li").hidden=!c&&Ic!=="direct",bt.page!==o&&(o=bt.page,s.innerHTML=o?$M(o):"Preparing the code"),r.textContent=bt.phone?"Phone connected. It is driving now.":bt.state==="lost"?"The phone link is not running on this computer.":bt.state==="ready"?bt.page?"Waiting for your phone":"This computer is not on a network.":"Preparing the code",n.hidden=!bt.phone,bt.phone&&!a&&setTimeout(()=>i.close(),1300),a=bt.phone};t.onclick=()=>i.close(),n.onclick=()=>{ip(),i.close()},addEventListener("sp-phone",l),i.onclose=()=>{removeEventListener("sp-phone",l),i.remove(),e?.isConnected&&e.focus({preventScroll:!0})},i.addEventListener("keydown",c=>{c.code.startsWith("Arrow")&&(c.preventDefault(),c.stopPropagation(),(Je.activeElement===t&&!n.hidden?n:t).focus())}),Je.body.append(i),l(),i.showModal(),t.focus()}const mb="Drift Delirium",Bs=i=>["s",i],zs=i=>["f",i],gb={D:[62,Bs("M9.5 9.5H27A25.5 25.5 0 0 1 52.5 35V65A25.5 25.5 0 0 1 27 90.5H9.5Z")],E:[55,Bs("M55 9.5H9.5V90.5H55"),zs("M18 41H49V59H18Z")],F:[53,Bs("M53 9.5H9.5V100"),zs("M18 43H47V61H18Z")],I:[19,zs("M0 0H19V100H0Z")],L:[51,Bs("M9.5 0V90.5H51")],M:[80,zs("M0 100V0H22L40 46 58 0H80V100H61.5V46L46 84H34L18.5 46V100Z")],R:[60,Bs("M9.5 100V9.5H35A13.5 13.5 0 0 1 48.5 23V43A13.5 13.5 0 0 1 35 56.5H9.5"),zs("M23 60H43.5L60 100H39Z")],T:[58,zs("M0 0H58V19H38.5V100H19.5V19H0Z")],U:[62,Bs("M9.5 0V77A13.5 13.5 0 0 0 23 90.5H39A13.5 13.5 0 0 0 52.5 77V0")]};let _b=0;function rp(i,e){let t=0,n="";return[...i].forEach((s,r)=>{const[o,...a]=gb[s];n+=`<g transform="translate(${t} 0)">`+a.map(([l,c])=>l==="s"?`<path d="${c}" fill="none" stroke="${e}" stroke-width="19"/>`:`<path d="${c}" fill="${e}"/>`).join("")+"</g>",t+=o+(r<i.length-1?s+i[r+1]==="FT"?3:9:0)}),[n,t]}function vb(i,e,t,n,s,r){const o="dd"+_b++,a=-60,l=e+60;return`<clipPath id="${o}a"><path d="M${a} -9H${l}V${t-r}L${a} ${t+r}Z"/></clipPath><clipPath id="${o}b"><path d="M${a} ${t+r+s}L${l} ${t-r+s}V109H${a}Z"/></clipPath><g transform="translate(${n} 0)"><g clip-path="url(#${o}a)">${i}</g></g><g clip-path="url(#${o}b)">${i}</g>`}const _d=(i,e=0,t=0,n=1)=>`<g transform="translate(${e} ${t}) scale(${n}) skewX(-12)">${i}</g>`,xb=(i,e,t="")=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${i}" role="img" aria-label="${mb}"${t}>${e}</svg>`,yb={ink:"currentColor",road:"var(--brand,#ffbd40)"},Mb=(i,e=15,t=5)=>{const[n,s]=rp("DELIRIUM",i);return[vb(n,s,48,e,t,11),s]};function bb({ink:i,road:e}=yb){const[t,n]=rp("DRIFT",i),[s,r]=Mb(e,10,4);return xb(`0 0 ${n+r+66} 100`,_d(t,22)+_d(s,n+44))}const vd=9.5;function Sb(i=!1){let e=0,t=0,n=[],s=16.7,r=0,o=0,a=0;return{get slow(){return i},get refresh(){return s},tick(l,c=!0){const u=l-e;return e=l,u>0&&u<200?(n.push(u),n.length>90&&n.shift(),(n.length>=30&&n.length%15===0||n.length===90&&++a%30===0)&&(s=[...n].sort((h,d)=>h-d)[Math.floor(n.length*.15)])):r=o=0,s>vd?(t=l,!0):i?l-t<vd?!1:(t=l,!0):(c&&u<200?(o++,u>s*1.5&&r++,o>=240&&(r>o*.05&&(i=!0),r=o=0)):r=o=0,t=l,!0)}}}function Eb(i=globalThis,e=()=>!document.hidden&&!document.getElementById("sp-loading")&&!/loading|standby|transfer/.test(document.body?.dataset.mode||"")){if(!i.requestAnimationFrame||i.__beat)return i.__beat;const t=i.requestAnimationFrame.bind(i),n=Sb(!!qf("calm"));let s=new Map,r=1,o=!1;const a=()=>{o||(o=!0,t(l))};function l(c){o=!1;const u=n.slow;if(!n.tick(c,e())){s.size&&a();return}n.slow&&!u&&DM("calm");const h=s;s=new Map;for(const[,d]of h)try{d(c)}catch(f){reportError(f)}s.size&&a()}return i.requestAnimationFrame=c=>{const u=r++;return s.set(u,c),a(),u},i.cancelAnimationFrame=c=>{s.delete(c)},i.__beat=n}const Tb={BASE_URL:"./",DEV:!1,MODE:"production",PROD:!0,SSR:!1,VITE_ALPINE_URL:"/alpine/",VITE_CELESTIAL_URL:"/celestial/",VITE_GARAGE_URL:"/",VITE_GLITCH_URL:"/glitch/",VITE_LOST_AGES_URL:"/desert/",VITE_PAPER_URL:"/paper/",VITE_PHONE_RELAY:"direct",VITE_WILDS_URL:"/wilds/"};typeof document<"u"&&Eb();const Cl=["Drive over a glowing strip for a burst of speed.","Drifting, boosting and top speed build one skill chain. Stay clean to bank it.","A heavy hit loses your skill chain. Bank it before a tricky section.","Every world hides two speed traps. Three stars need a full boost.","Press C to change camera. The driver view shows working dials.","Tap Space to swing the car round a tight bend.","Pause at any time to swap cars or travel to another world.","Heavy cars take longer to stop. Brake before the bend, not in it.","Your stars and driver level follow you through every world."],op=()=>new URL(""+new URL("film-BUL3amR4.mp4",import.meta.url).href,import.meta.url).href,wb=2.4;function Ab(i,e){if(matchMedia("(prefers-reduced-motion:reduce)").matches||navigator.connection?.saveData)return;const t=document.createElement("video");return t.muted=t.loop=t.playsInline=!0,t.preload="auto",t.disableRemotePlayback=!0,t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.addEventListener("loadedmetadata",()=>{t.currentTime=e*wb,t.play().catch(()=>{})},{once:!0}),t.addEventListener("playing",()=>t.classList.add("on"),{once:!0}),t.addEventListener("error",()=>t.remove(),{once:!0}),t.src=op(),i.querySelector(".sp-l-still").after(t),t}const cs=i=>document.querySelector(i),Rb=(i,e,t)=>Math.min(t,Math.max(e,i)),xd={alpine(){const i=cs("#load");return{done:i.hidden||i.classList.contains("done"),failed:i.classList.contains("error"),value:Number(i.style.getPropertyValue("--loaded"))||null}},stage(){const i=cs("#loadMessage")?.textContent||"";return{done:!["loading","standby"].includes(document.body.dataset.mode),failed:/unavailable|could not/i.test(i),value:Number(cs("#loading progress")?.value)/100||null}},cover(){const i=cs("#start");return{done:cs("#cover,#setup").hidden,ready:!i.disabled,failed:/unavailable|failed|could not/i.test(i.textContent+(cs("#note")?.textContent||"")),value:null}}};function ap(i,e,t=0){const n=Gn.find(h=>h.id===i),s=Gn.indexOf(n),r=document.createElement("div");r.id="sp-loading",r.dataset.world=i,r.setAttribute("role","status"),r.innerHTML='<img class="sp-l-still" alt=""><div class="sp-l-shade"></div><div class="sp-l-brand">'+bb()+'</div><div class="sp-l-car"><img alt=""><div><strong></strong><span></span></div></div><div class="sp-l-title"><strong><b></b><b aria-hidden="true"></b></strong><p></p></div><div class="sp-l-foot"><p class="sp-l-tip"></p><button type="button" hidden>Press any key to drive</button><span class="sp-l-count">0%</span><ol></ol></div>';const o=h=>r.querySelector(h);o(".sp-l-still").src=Yf(i);for(const h of r.querySelectorAll(".sp-l-title b"))h.textContent=Vi[t-1]?.name??n.name;if(o(".sp-l-title strong").toggleAttribute("data-long",o(".sp-l-title b").textContent.length>18),o(".sp-l-title p").textContent=Vi[t-1]?"Story, chapter "+Vi[t-1].number:n.line,Gn.forEach((h,d)=>{const f=document.createElement("li");f.innerHTML="<i></i><span></span>",f.querySelector("span").textContent=h.name,f.className=d<s?"past":d===s?"here":"",d===s&&f.setAttribute("aria-current","step"),o("ol").append(f)}),Object.hasOwn(Fn,e)){o(".sp-l-car img").src=new URL(Object.assign({"./previews/amg-hero.jpg":Ud,"./previews/aventador-hero.jpg":Nd,"./previews/carbon-hero.jpg":Fd,"./previews/daytona-hero.jpg":Od,"./previews/fastback-hero.jpg":kd,"./previews/hybrid-hero.jpg":Bd,"./previews/nocturne-hero.jpg":zd,"./previews/porsche-hero.jpg":Hd,"./previews/zonda-hero.jpg":Vd})[`./previews/${e}-hero.jpg`],import.meta.url).href,o(".sp-l-car strong").textContent=Fn[e];const h=jf(e);h&&(o(".sp-l-car span").textContent=h.power+" hp, "+(h.awd?"all-wheel drive":"rear-wheel drive"))}else o(".sp-l-car").hidden=!0;document.body.append(r);const a=Ab(r,s);let l=Math.floor(Math.random()*Cl.length);const c=()=>{o(".sp-l-tip").textContent=Cl[l++%Cl.length]};c();const u=setInterval(c,5200);return{root:r,q:o,fill(h){o(".here i").style.setProperty("--fill",h.toFixed(4)),o(".sp-l-count").textContent=Math.round(h*100)+"%"},close(){clearInterval(u),r.classList.add("leaving"),setTimeout(()=>{a&&(a.pause(),a.removeAttribute("src"),a.load()),r.remove()},620)}}}function Cb(i){const e=new URLSearchParams(location.search),t=xd[i==="alpine"?"alpine":i==="paper"||i==="wilds"?"cover":"stage"],n=t===xd.cover,s=e.has("go");if(n&&!s)return;const r=ap(i,e.get("vehicle"),i==="alpine"&&e.has("story")?1:Vi[e.get("story")-1]?.world===i?+e.get("story"):0),{root:o,q:a}=r;document.documentElement.classList.add("sp-booting");const l=performance.now();let c=0,u=!1,h=!1,d=l;function f(){if(!h){h=!0,document.documentElement.classList.remove("sp-booting");for(const M of["keydown","pointerdown"])removeEventListener(M,m,!0);r.close(),requestAnimationFrame(()=>requestAnimationFrame(()=>{removeEventListener("keyup",_,!0);for(const[M,v]of g)(document.activeElement||document.body).dispatchEvent(new KeyboardEvent("keydown",{code:M,key:v,bubbles:!0}))}))}}const g=new Map,_=M=>g.delete(M.code);addEventListener("keyup",_,!0);function m(M){M.type==="keydown"&&/^(Key[WASD]|Arrow)/.test(M.code)&&g.set(M.code,M.key),!(!u||M.repeat&&!g.has(M.code)||["Tab","Shift","Control","Alt","Meta"].includes(M.key))&&(M.preventDefault(),M.stopImmediatePropagation(),u=!1,a("button").hidden=!0,cs("#start").click())}if(n)for(const M of["keydown","pointerdown"])addEventListener(M,m,!0);let p=!1;function y(M){if(h)return;const v=t(),A=Math.min(.1,(M-d)/1e3);if(d=M,v.failed||v.done)return f();const w=1-Math.exp(-(M-l)/5200),T=v.ready?1:Rb(v.value??w*.94,0,.99);c=Math.max(c,c+(T-c)*(1-Math.exp(-A*(v.ready?14:5)))),r.fill(c),v.ready&&!p&&(p=u=!0,o.classList.add("ready"),a("button").hidden=!1),requestAnimationFrame(y)}requestAnimationFrame(y)}const _a=document.documentElement.dataset.spWorld;_a&&(window===top||!new URLSearchParams(location.search).has("journey"))&&Cb(_a);_a&&_a!=="alpine"&&window===top&&addEventListener("message",i=>{const{type:e,vehicle:t,metric:n}=i.data||{},s=Tb;e!=="dimension:circuit"||i.origin!==Pc("wilds","","",s).origin||Object.hasOwn(Fn,t)&&location.replace(Pc("alpine",t,new URLSearchParams(location.search).get("room"),s,n!==!1))});const yd=i=>{const e=document.createElement("video");return Object.assign(e,{muted:!0,loop:!0,playsInline:!0,disableRemotePlayback:!0,tabIndex:-1,preload:"auto",src:i}),e.setAttribute("aria-hidden","true"),e},Rr=i=>{i&&(i.pause(),i.removeAttribute("src"),i.load(),i.remove())},Lb=(i,e=innerWidth*devicePixelRatio)=>e>=2300&&i<4e3;function Pb(i){if(matchMedia("(prefers-reduced-motion:reduce)").matches||navigator.connection?.saveData)return()=>{};const e=performance.now();let t=!1,n=0,s=yd(op()),r=null;s.addEventListener("playing",()=>s?.classList.add("on"),{once:!0}),s.addEventListener("error",()=>s?.remove(),{once:!0}),i.after(s),s.play().catch(()=>{});function o(){t||(r=yd(new URL(""+new URL("film-4k-DumazWT8.mp4",import.meta.url).href,import.meta.url).href),r.addEventListener("error",()=>{Rr(r),r=null},{once:!0}),r.addEventListener("canplaythrough",()=>{t||!s||(s.after(r),r.currentTime=s.currentTime+.12,r.addEventListener("seeked",()=>r.play().then(()=>{const l=()=>{t||!r||(r.classList.add("on"),n=setTimeout(a,4e3))};r.requestVideoFrameCallback?r.requestVideoFrameCallback(l):l()}).catch(()=>{Rr(r),r=null}),{once:!0}))},{once:!0}),r.load())}function a(){if(t||!r)return;const l=r.getVideoPlaybackQuality?.();!document.hidden&&l&&l.totalVideoFrames>40&&l.droppedVideoFrames/l.totalVideoFrames>.2?(r.classList.remove("on"),s.play().catch(()=>{}),Rr(r),r=null):s.pause()}return s.addEventListener("canplaythrough",()=>{Lb(performance.now()-e)&&o()},{once:!0}),()=>{t=!0,clearTimeout(n),Rr(s),Rr(r),s=r=null}}const Ll=.5,Db=7680/132,Ib=.5,Ub=new URL(""+new URL("home-DrjPyoBy.m4a",import.meta.url).href,import.meta.url).href;let mn,Bi,Ui,or=!1,Md;const ar=()=>qf("music")!==0,Nb=()=>or&&ar()&&mn?.state!=="running",fs=()=>dispatchEvent(new CustomEvent("sp-music")),_h=()=>{or&&ar()&&!document.hidden&&mn?.resume().then(fs).catch(()=>{})};function lp(i,e){const t=mn.currentTime;Bi.gain.cancelScheduledValues(t),Bi.gain.setValueAtTime(Bi.gain.value,t),Bi.gain.linearRampToValueAtTime(i,t+e)}async function Fb(){const i=await fetch(Ub);if(!i.ok)throw Error("No song");return mn.decodeAudioData(await i.arrayBuffer())}async function cp(){if(or=!0,!ar())return fs();try{mn||(mn=new AudioContext({latencyHint:"playback"}),Bi=mn.createGain(),Bi.gain.value=0,Bi.connect(mn.destination),mn.onstatechange=fs),fs();const i=await(Md??=Fb());if(!or||!ar())return;Ui||(Ui=mn.createBufferSource(),Object.assign(Ui,{buffer:i,loop:!0,loopStart:Ll,loopEnd:Ll+Db}),Ui.connect(Bi),Ui.start(0,Ll)),lp(Ib,.12),_h()}catch{Md=null}}function hp(i=.35){if(or=!1,!Ui)return fs();const e=Ui;Ui=null,lp(0,i),e.stop(mn.currentTime+i+.02),fs()}function bd(){const i=!ar();IM("music",i),i?cp():(hp(.15),or=!0),fs()}const Sd=ar;for(const i of["pointerdown","keydown"])addEventListener(i,_h,!0);document.addEventListener("visibilitychange",()=>{document.hidden?mn?.suspend():_h()});const Ed=(()=>{const i=document.createElement("canvas").getContext("webgl2");if(!i)return"This browser cannot draw 3D. Update it, or turn on graphics acceleration in its settings.";const e=i.getExtension("WEBGL_debug_renderer_info"),t=String(i.getParameter(e?e.UNMASKED_RENDERER_WEBGL:i.RENDERER));return i.getExtension("WEBGL_lose_context")?.loseContext(),/swiftshader|llvmpipe|softpipe|basic render|software/i.test(t)?"The game will be slow: this browser is not using your graphics chip. Turn on graphics acceleration in its settings, then restart it.":""})();let Td=!1,wd,Ad,Fc=()=>{};const Rt=i=>document.querySelector(i),Tn=Rt("#title"),Pa=()=>!Tn.hidden;function up(){Tn.hidden||(Tn.hidden=!0,hp(),Fc())}function Ob({story:i,next:e=1,tour:t,world:n,car:s}){Tn.hidden=!1,Rt("#noChip").textContent=Ed,Rt("#noChip").hidden=!Ed,cp(),Fc(),Fc=Pb(Tn.querySelector("img")),Rt("#titleCar").textContent=s,e>1&&(Rt("#goStory small").textContent=`chapter ${Vi[e-1].number}: ${Vi[e-1].name}`,Rt("#goStart").hidden=!1);const r=[...Tn.querySelectorAll("nav button")].filter(d=>!d.hidden),o=[...Tn.querySelectorAll("[role=radio]")];Rt("#goStory").onclick=()=>i(e),Rt("#goStart").onclick=()=>i(1),Rt("#goTour").onclick=t,Rt("#goWorld").onclick=n,Rt("#goGarage").onclick=()=>{up(),Rt("#solo").focus({preventScroll:!0})};const a=d=>{o.forEach(f=>{const g=f.dataset.with==="phone"===d;f.setAttribute("aria-checked",g),f.tabIndex=g?0:-1}),Rt("#keysHelp").hidden=d,Rt("#phoneHelp").hidden=!d},l=()=>{(r.find(d=>d.classList.contains("lit"))||r[0]).focus({preventScroll:!0}),sp()},c=()=>{const d=Wr().phone;d&&a(!0),Rt("#phoneSays").textContent=d?"Connected. Tilt to steer.":"Tilt your phone to steer.",Rt("#showCode").textContent=d?"Phone settings":"Show the code"};o.forEach(d=>d.onclick=()=>{const f=d.dataset.with==="phone";a(f),f&&!Wr().phone&&l()}),Rt("#showCode").onclick=l,Tn.querySelector("[data-with=phone]").hidden=!1;const u=()=>{const d=Rt("#tune");d.setAttribute("aria-pressed",Sd()),d.textContent=Sd()?Nb()?"Press any key for sound":"Sound on":"Sound off"};Rt("#tune").onclick=bd,Td||(Td=!0,addEventListener("sp-phone",()=>wd()),addEventListener("sp-music",()=>Ad()),addEventListener("keydown",d=>{!Tn.hidden&&document.activeElement===document.body&&Tn.onkeydown(d)})),wd=c,Ad=u,u(),a(Wr().phone),c(),Tn.onkeydown=d=>{if(d.code==="KeyM"&&!d.repeat)return bd();const f=r.includes(document.activeElement)?r:o.includes(document.activeElement)?o.filter(m=>!m.hidden):null,g={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[d.key];if(!g)return;if(d.preventDefault(),!f||f!==r&&/Up|Down/.test(d.key))return(r.find(m=>m.classList.contains("lit"))||r[0]).focus();f[(f.indexOf(document.activeElement)+g+f.length)%f.length].focus()};const h=d=>r.forEach(f=>f.classList.toggle("lit",f===d));for(const d of r)d.onfocus=()=>h(d),d.onpointerenter=()=>d.focus({preventScroll:!0});r[0].focus({preventScroll:!0}),h(r[0])}const Xr="sp-journal",Oc=["alpine","celestial","glitch","paper","desert","wilds"],vh=2,xh=2,lo=5,dp=(vh+xh)*3,kb={alpine:[150,190,230],celestial:[180,220,255],glitch:[180,220,255],paper:[170,205,240],desert:[110,140,170],wilds:[120,155,190]},Bb={alpine:[150,350,700],celestial:[300,700,1200],glitch:[300,700,1200],paper:[300,700,1200],desert:[300,700,1200],wilds:[300,700,1200]},zb=(i,e)=>Bb[i].filter(t=>e>=t).length,Hb=(i,e)=>kb[i].filter(t=>e>=t).length,Vb=i=>1+Math.floor(Math.sqrt(i/1500)),Rd=i=>1500*(i-1)**2;function hi(i){const e={xp:0,traps:{},drifts:{},boards:{}};if(!i||typeof i!="object")return e;Number.isFinite(i.xp)&&(e.xp=Math.max(0,Math.min(1e8,Math.floor(i.xp))));for(const t of Oc)for(let n=0;n<vh;n++){const s=i.traps?.[t+n];Number.isFinite(s)&&s>0&&(e.traps[t+n]=Math.min(600,Math.round(s)))}for(const t of Oc){for(let s=0;s<xh;s++){const r=i.drifts?.[t+s];Number.isFinite(r)&&r>=1&&(e.drifts[t+s]=Math.min(99999,Math.round(r)))}const n=i.boards?.[t];Number.isInteger(n)&&n>0&&n<1<<lo&&(e.boards[t]=n)}return e}function Gb(i,e){const t=hi(i);Number.isFinite(e?.xp)&&(t.xp+=Math.max(0,Math.min(6e4,Math.floor(e.xp))));const{trap:n,speed:s,drift:r,score:o,world:a,board:l}=e||{};return typeof n=="string"&&Number.isFinite(s)&&(t.traps[n]=Math.max(t.traps[n]||0,s)),typeof r=="string"&&Number.isFinite(o)&&(t.drifts[r]=Math.max(t.drifts[r]||0,o)),Oc.includes(a)&&Number.isInteger(l)&&l>=0&&l<lo&&(t.boards[a]|=1<<l),hi(t)}function yh(){let i,e;try{i=hi(JSON.parse(localStorage.getItem(Xr)))}catch{i=hi()}try{e=hi(JSON.parse(decodeURIComponent(document.cookie.split("; ").find(s=>s.startsWith(Xr+"="))?.slice(Xr.length+1)||"null")))}catch{e=hi()}const t=(s,r)=>Object.fromEntries([...new Set([...Object.keys(s),...Object.keys(r)])].map(o=>[o,Math.max(s[o]||0,r[o]||0)])),n={...i.boards};for(const[s,r]of Object.entries(e.boards))n[s]|=r;return hi({xp:Math.max(i.xp,e.xp),traps:t(i.traps,e.traps),drifts:t(i.drifts,e.drifts),boards:n})}const kc=typeof window>"u"||window===top;let gi=typeof window>"u"?hi():yh();function Wb(){const i=JSON.stringify(gi);if(!globalThis.document?.body?.classList.contains("sp-story")){try{localStorage.setItem(Xr,i)}catch{}document.cookie=Xr+"="+encodeURIComponent(i)+"; path=/; max-age=31536000; samesite=lax"}}const Xb=new Set,Cd=()=>Xb.forEach(i=>i(gi)),Mh=()=>kc&&typeof window<"u"?gi=yh():gi,fp=(i,e=gi)=>{let t=0;for(let n=0;n<vh;n++)t+=Hb(i,e.traps[i+n]||0);for(let n=0;n<xh;n++)t+=zb(i,e.drifts[i+n]||0);return t},qb=(i,e,t=gi)=>!!((t.boards[i]||0)>>e&1),pp=(i,e=gi)=>Array.from({length:lo},(t,n)=>+qb(i,n,e)).reduce((t,n)=>t+n);typeof window<"u"&&(addEventListener("message",i=>{!i.data||!(i.data.spGain||i.data.spJournal||i.data.spAsk)||!qM(i)||(kc?(i.data.spGain&&(gi=Gb(yh(),i.data.spGain),Wb(),Cd()),i.source?.postMessage({spJournal:Mh()},i.origin)):i.source===top&&i.data.spJournal&&(gi=hi(i.data.spJournal),Cd()))}),kc||XM({spAsk:1}));const jb={BASE_URL:"./",DEV:!1,MODE:"production",PROD:!0,SSR:!1,VITE_ALPINE_URL:"/alpine/",VITE_CELESTIAL_URL:"/celestial/",VITE_GARAGE_URL:"/",VITE_GLITCH_URL:"/glitch/",VITE_LOST_AGES_URL:"/desert/",VITE_PAPER_URL:"/paper/",VITE_PHONE_RELAY:"direct",VITE_WILDS_URL:"/wilds/"},Me=i=>document.querySelector(i);Object.fromEntries([...NM,...FM].map(i=>[i.id,i]));let Hs,qr,mp,va,pi;fy("/cabins/");const ds={look:0,nod:0},lr={rpm:900,gear:0,name:"Garage"};function Gi(){clearInterval(mp),va?.(0,0,0),lr.rpm=900,lr.gas=0,Un=!0,qr?.stop(),qr=null,Me("#hear").setAttribute("aria-pressed","false"),Me("#hear").textContent="Listen"}Me("#hear").onclick=async()=>{if(qr)return Gi();Hs??=new AudioContext,Hs.resume();const i=qr=UM(Hs,Hs.destination,ps);if(Me("#hear").textContent="Stop",Me("#hear").setAttribute("aria-pressed","true"),await i.pending,i!==qr)return;if(!i.ready){Gi(),Da.value="Recording unavailable";return}const e=Hs.currentTime;mp=setInterval(()=>{const t=Hs.currentTime-e;if(t>=5.5)return Gi();const n=Math.max(0,Math.min(1,(t-.6)/2.5,(5-t)/1.9));va?.(0,1e3+n*4600,0,.032),lr.rpm=1e3+n*4600,lr.gas=n,Un=!0,i.update(1e3+n*4600,t<3.1?n:0)},32)};addEventListener("pagehide",Gi);document.addEventListener("visibilitychange",()=>{document.hidden&&Gi()});const vn=new URLSearchParams(location.search);let Bc=vn.get("metric")!=="0";try{vn.has("metric")?localStorage.setItem("sp-metric",Bc?"1":"0"):Bc=localStorage.getItem("sp-metric")!=="0"}catch{}const _i=new Cx({canvas:Me("canvas"),antialias:!0});_i.toneMapping=Yd;_i.toneMappingExposure=1.08;const xa=new xf,Et=new zt(37,1,.015,45),St=new xy(Et,_i.domElement);St.maxPolarAngle=Math.PI*.493;St.enableDamping=!0;St.enablePan=!1;const Yb=fM(xa,_i),Kb=new Dy,gp=Me("#boot");let zc;function Ld(i,e){gp.style.setProperty("--amount",i),Me("#percent").textContent=Math.round(i*100)+"%",Me("#phase").textContent=e}function $b(){clearTimeout(zc);const i=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1250;zc=setTimeout(()=>gp.classList.add("done"),Math.max(0,i-performance.now()))}const $s=Object.keys(Fn),bh=matchMedia("(prefers-reduced-motion: reduce)").matches,Zb=i=>new URL(Object.assign({"../series/previews/amg-hero.jpg":Ud,"../series/previews/aventador-hero.jpg":Nd,"../series/previews/carbon-hero.jpg":Fd,"../series/previews/daytona-hero.jpg":Od,"../series/previews/fastback-hero.jpg":kd,"../series/previews/hybrid-hero.jpg":Bd,"../series/previews/nocturne-hero.jpg":zd,"../series/previews/porsche-hero.jpg":Hd,"../series/previews/zonda-hero.jpg":Vd})[`../series/previews/${i}-hero.jpg`],import.meta.url).href,Jb=$s.map(i=>{const e=document.createElement("button");return e.type="button",e.dataset.car=i,e.innerHTML='<img alt="" loading="lazy"><span></span>',e.querySelector("img").src=Zb(i),e.querySelector("span").textContent=Fn[i],e.onclick=()=>Ia(i),Me("#strip").append(e),e});function _p(){const i=Mh(),e=Vb(i.xp),t=Rd(e),n=Rd(e+1);Me("#level").textContent="Level "+e,Me("#driverCard i").style.transform="scaleX("+((i.xp-t)/(n-t)).toFixed(3)+")",Me("#starCount").textContent="★ "+Gn.reduce((s,r)=>s+fp(r.id,i),0)+" / "+Gn.length*dp+"   ◆ "+Gn.reduce((s,r)=>s+pp(r.id,i),0)+" / "+Gn.length*lo,Me("#starCount").title="Stars from speed traps and drift zones, and hidden boards found"}_p();function vp(i){const e=jf(i),t=Me("#spec dl");if(t.replaceChildren(),Me("#spec .rating b").textContent=e?e.rating:"—",Me("#facts").textContent=e?e.power+" hp  ·  "+e.mass.toLocaleString("en")+" kg  ·  "+(e.awd?"All-wheel drive":"Rear-wheel drive"):"",e)for(const[n,s]of Object.entries(e.bars)){const r=document.createElement("dt"),o=document.createElement("dd"),a=document.createElement("i");r.textContent=n,o.setAttribute("aria-label",Math.round(s*100)+" out of 100"),a.style.setProperty("--v",s.toFixed(3)),o.append(a),t.append(r,o)}for(const n of Jb){const s=n.dataset.car===i;if(n.setAttribute("aria-current",String(s)),s){const r=Me("#strip");r.scrollTo({left:n.offsetLeft-(r.clientWidth-n.offsetWidth)/2,behavior:bh?"auto":"smooth"})}}}const In=Me("select"),ji=Me("input"),Da=Me("output");for(const[i,e]of Object.entries(Fn))In.add(new Option(e,i));ji.value=(vn.get("room")||"").slice(0,16);ji.value="",ji.hidden=Me("#join").hidden=!0;let kt,Pd,ya,Nr,ps,qo=0,ms="orbit",jr=!1,Un=!0;function Sh(i){if(kt){ms=i,document.body.dataset.view=i,Et.fov=i==="driver"?Math.max(59,Math.min(90,2*Math.atan(1.2/Et.aspect)*180/Math.PI)):37,Et.updateProjectionMatrix(),St.minAzimuthAngle=-1/0,St.maxAzimuthAngle=1/0,St.minPolarAngle=0;for(const e of["orbit","wheel","cabin","driver"])Me("#"+e).setAttribute("aria-pressed",String(e===i));St.maxDistance=8.5,St.minDistance=.28,St.maxPolarAngle=Math.PI*.495;for(const e of kt.children)e.visible=i!=="cabin"||e.name==="Cockpit";if(St.enabled=i!=="driver",i!=="driver"&&pi?.show(!1),i==="driver")ds.look=ds.nod=0,pi.load().then(()=>{ms==="driver"&&(pi.show(!0),Un=!0)});else if(i==="cabin")Et.position.set(.86,Nr*1.4,1.46),St.target.set(0,Nr*.43,-.12);else if(i==="wheel"){const e=kt.getObjectByName("WheelFL").getWorldPosition(new D);St.target.copy(e),Et.position.copy(e).add(new D(-1.67,.22,-.46).multiplyScalar(e.y/.35))}else{const e=Math.max(ya*.84/Et.aspect,1.93)*1.98,t=Math.min(7.6,Math.max(e,ya*1.34));e>t&&(Et.fov=2*Math.atan(Math.tan(37*Math.PI/360)*e/t)*180/Math.PI,Et.updateProjectionMatrix()),Et.position.set(-.684,.264,-.73).normalize().multiplyScalar(t),Et.position.y+=Nr*.43,St.target.set(0,Nr*.25,0)}i!=="driver"&&St.update(),Qb(),Un=!0}}function Qb(){ms==="orbit"&&Et.aspect>1.25?Et.setViewOffset(innerWidth,innerHeight,-innerWidth*.105,innerHeight*.055,innerWidth,innerHeight):Et.clearViewOffset()}let Ai=0,Hc=0;const xp=new D,Vs=new vc;function eS(){bh||(xp.copy(Et.position).sub(St.target),Ai=1)}St.addEventListener("start",()=>{Ai=0,Hc=performance.now()});function tS(i){if(Ai>0){Ai=Math.max(0,Ai-i/1.15);const e=Ai**3;Vs.setFromVector3(xp),Vs.theta+=.85*e,Vs.radius=Math.min(8.5,Vs.radius*(1+.32*e)),Vs.phi-=.16*e,Et.position.setFromSpherical(Vs).add(St.target),Un=!0,Ai||(Hc=performance.now())}St.autoRotate=!bh&&!Ai&&ms==="orbit"&&performance.now()-Hc>4500&&!document.querySelector("dialog[open]"),St.autoRotateSpeed=.55}function yp(){kt&&(kt.traverse(i=>{i.material?.name==="Head"&&(i.material.emissiveIntensity=jr?6:.03),i.material?.name==="Tail"&&(i.material.emissiveIntensity=jr?5:.24)}),Me("#light").setAttribute("aria-pressed",String(jr)),Un=!0)}function Dd(i){const e=new Set;i.traverse(t=>{if(t.isMesh){e.add(t.geometry);for(const n of[t.material].flat()){e.add(n);for(const s of Object.values(n))s?.isTexture&&e.add(s)}}});for(const t of e)t.dispose();i.removeFromParent()}async function Ia(i){Gi(),Me("#listen").hidden=!0,Me("#driver").disabled=!0;const e=++qo;In.value=i,Me("#spec h1").textContent=Fn[i],vp(i),Me("#index").textContent=[$s.indexOf(i)+1,$s.length].map(n=>String(n).padStart(2,"0")).join("  /  "),Da.value="",Me("#loading").hidden=!1,Me("#label").textContent="Bringing in the "+Fn[i];const t=Me("progress");t.hidden=!1,t.value=0,Me("#solo").disabled=Me("#join").disabled=!0;try{const{scene:n}=await Kb.loadAsync("/"+i+".glb",r=>{e===qo&&r.total&&(t.value=.9*r.loaded/r.total,Ld(t.value,r.loaded===r.total?"Lighting the garage":"Opening the garage"))});if(e!==qo){Dd(n);return}kt&&(pi?.dispose(),Dd(kt)),kt=n,pi=_y(kt,i,"garage"),va=Ix(kt,i),va?.(0,0,0),xa.add(kt),ps=i,Me("#driver").disabled=!pi,Gr[i]&&(Me("#listen").hidden=!1,Me("#credit").textContent=(i==="aventador"||i==="daytona"?"Recording · ":"Proxy · ")+Gr[i][0]);const s=new jn().setFromObject(kt).getSize(new D);Pd=s.x,Nr=s.y,ya=s.z,Yb.scale.set(Pd*1.48,ya*1.32,1),Me("#cabin").disabled=!kt.getObjectByName("Cockpit"),Me("#wheel").disabled=!kt.getObjectByName("WheelFL"),kt.traverse(r=>{r.material?.map&&(r.material.map.anisotropy=4)}),Sh("orbit"),eS(),yp(),_i.render(xa,Et),t.value=1,document.body.dataset.vehicle=i,Me("#solo").disabled=Me("#join").disabled=!1,Me("#loading").hidden=!0,Ld(1,"Ready"),$b();try{localStorage.setItem("sp-selection",i)}catch{}}catch(n){if(e!==qo)return;Me("#boot").classList.add("done"),console.error(n),Me("#label").textContent="Vehicle unavailable. Select another car.",t.hidden=!0}}function Ma(i){Ia($s[(In.selectedIndex+i+$s.length)%$s.length])}Me("#next").onclick=()=>Ma(1);Me("#back").onclick=()=>Ma(-1);In.onchange=()=>Ia(In.value);for(const i of["orbit","wheel","cabin","driver"])Me("#"+i).onclick=()=>Sh(i);Me("#light").onclick=()=>{jr=!jr,yp()};addEventListener("keydown",i=>{if(!(Pa()||i.target.matches("select,input")||Wi.open||document.getElementById("sp-phone"))){if(i.key==="Enter"&&!i.target.matches("button,a"))return Ua();if(i.key==="Escape")return Ep();i.key==="ArrowRight"&&Ma(1),i.key==="ArrowLeft"&&Ma(-1)}});let ba=!1;function so(i,e,t=0){if(ba||!Pa()&&(!kt||ps!==In.value))return;ba=!0,e??="alpine",clearTimeout(zc),Gi(),Wi.open&&Wi.close(),ap(e,In.value,t),up();const n=Pc(e,In.value,i,jb,Bc,ub());t&&n.searchParams.set("story",t),requestAnimationFrame(()=>requestAnimationFrame(()=>location.assign(n)))}const co=()=>{const i=ji.value.trim().toUpperCase();return!i||mh||i.startsWith("NET-")?i:("NET-"+i).slice(0,16)},Wi=Me("#worlds"),nS=Me("#cards"),Vc=Gn.map((i,e)=>{const t=document.createElement("button");return t.type="button",t.dataset.world=i.id,t.innerHTML='<img alt=""><small></small><strong></strong><span></span><em></em>',t.querySelector("img").src=Yf(i.id),t.querySelector("small").textContent=e+1,t.querySelector("strong").textContent=i.name,t.querySelector("span").textContent=i.line,t.onclick=()=>so(co(),i.id),nS.append(t),t});function Ua(){if(Wi.open||!Pa()&&(!kt||ps!==In.value))return;const i=Mh();Wi.querySelector(".top p").textContent="Driving the "+Fn[In.value]+(ji.value.trim()?" in room "+co():""),Vc.forEach((e,t)=>{const n=Gn[t].id,s=fp(n,i);e.querySelector("em").textContent=("★ "+s+" / "+dp+" stars").replaceAll(" "," ")+"  "+("◆ "+pp(n,i)+" / "+lo+" boards").replaceAll(" "," ")}),Wi.showModal(),Vc[0].focus()}Me("#solo").onclick=Ua;Me("#phone").hidden=!1;Me("#phone").onclick=sp;addEventListener("sp-phone",()=>{Me("#phone").setAttribute("aria-pressed",String(Wr().phone)),Me("#phone span").textContent=Wr().phone?"Phone connected":"Phone"});Me("#tour").onclick=()=>so(co(),"alpine");Me("#closeWorlds").onclick=()=>Wi.close();Wi.addEventListener("keydown",i=>{const e=Vc.filter(s=>!s.disabled),t=e.indexOf(document.activeElement),n={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[i.key];!n||!e.length||(i.preventDefault(),e[(Math.max(0,t)+n+e.length)%e.length].focus())});ji.oninput=()=>{const i=ji.value.trim();Da.value=i?!mh||/^NET-/i.test(i)?"Online room: friends join with the same code.":"This computer only. Start the code with NET- to play online.":""};Me("form").onsubmit=i=>{i.preventDefault();const e=co();if(!e){ji.focus(),Da.value="Enter a shared room code.";return}so(e)};function Mp(){Et.aspect=innerWidth/innerHeight,Et.updateProjectionMatrix(),_i.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(24e5/innerWidth/innerHeight))),_i.setSize(innerWidth,innerHeight,!1),Sh(ms),ps&&vp(ps),Un=!0}addEventListener("resize",Mp);Mp();St.addEventListener("change",()=>Un=!0);Me("canvas").addEventListener("pointermove",i=>{ms!=="driver"||!i.buttons||(ds.look=Math.max(-1.5,Math.min(1.5,ds.look+i.movementX*.0028)),ds.nod=Math.max(-.75,Math.min(.5,ds.nod+i.movementY*.0022)))});let Id=0;_i.setAnimationLoop(i=>{const e=Math.min(.05,(i-Id)/1e3);if(Id=i,tS(e),ms==="driver"){if(!pi?.ready)return;pi.update({...lr,dt:e,rpm:lr.rpm+Math.sin(i*.004)*9}),pi.seat(Et,{...ds,dt:e}),Un=!0}else St.update(e);Un&&(Un=!1,_i.render(xa,Et))});let Gc=vn.get("vehicle");try{Gc||=localStorage.getItem("sp-selection")}catch{}const bp=Object.hasOwn(Fn,Gc)?Gc:"carbon";Ia(bp).then(()=>{vn.has("worlds")&&ps&&Ua()});let Fr=Number(vn.get("chapter"))||0;try{const i=JSON.parse(localStorage.getItem("drift-delirium/story"));Fr>(i?.chapter||0)&&localStorage.setItem("drift-delirium/story",JSON.stringify({...i,chapter:Fr})),Fr=Math.max(Fr,i?.chapter||0)}catch{}const Sp=i=>Ob({car:Fn[i],next:Math.min(Fr+1,Vi.length),story:e=>so("",Vi[e-1].world,e),tour:()=>so(co(),"alpine"),world:Ua});(vn.has("home")||!["vehicle","worlds","garage"].some(i=>vn.has(i)))&&Sp(bp);if(vn.has("home")){for(const i of["home","vehicle","chapter"])vn.delete(i);history.replaceState(history.state,"",location.pathname+(vn.size?"?"+vn:""))}function Ep(){Pa()||ba||(Gi(),Sp(In.value))}Me("#home").onclick=Ep;addEventListener("pageshow",i=>{i.persisted&&(ba=!1,document.getElementById("sp-loading")?.remove(),Me("#boot").classList.add("done"),_p())});
