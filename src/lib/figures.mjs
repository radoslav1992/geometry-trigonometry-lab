// The drawings that stand for tools, shapes and formula guides in lists. Each one shows its own subject:
// the law of cosines is a triangle with a square on every side, the slope guide is a rise over a run.
// They are built from the same parts and colours as the tools, on a 320 × 210 sheet with a shared ground line.
import {RED,BLUE,YELLOW,BLACK,QUIET,wedge,picture} from './notation.mjs';
import {f,shape,bar,dashed,dot,mid,label,framed,squareOn,cornerC} from './draw.mjs';
import {circleFigure} from './circle-figure.mjs';
import {shapeFigure} from './shape-figure.mjs';
import {netFigure} from './net-figures.mjs';
import {SHAPES} from './math.mjs';
const W=320,H=210,G=202;
// One of the eight shapes, standing on the ground line and at most w × h.
const solid=(kind,cx=160,w=230,h=186,thick=10)=>{
 const [a,b,c]=SHAPES[kind].defaults;
 const tall={rectangle:()=>b*Math.min(w/a,h/b),triangle:()=>b*Math.min(w/a,h/b),trapezoid:()=>c*Math.min(w/a,h/c),cuboid:()=>(b+c*.42)*Math.min(w/(a+c*.62),h/(b+c*.42)),cylinder:()=>(b+.6*a)*Math.min(w/2/a,h/(b+.6*a))}[kind]?.()??h;
 return shapeFigure(kind,SHAPES[kind].defaults,{cx,cy:G-tall/2,w,h,thick});
};
// A triangle from its sides, standing on side c at the ground line.
const triangle=(a,b,c,s,left=null,ground=G)=>{const [x,y]=cornerC(a,b,c),l=left??W/2-c*s/2;return{A:[l,ground],B:[l+c*s,ground],C:[l+x*s,ground-y*s]}};
const sides=[BLACK,RED,BLUE]; // AB = c, BC = a, CA = b
function squares(a,b,c,height){
 // Squares on all three sides, scaled to the sheet; side c faces up and to the left.
 const angle=Math.acos((a*a+b*b-c*c)/(2*a*b)),C=[0,0],A=[-b,0],B=[-a*Math.cos(angle),-a*Math.sin(angle)];
 const sq=[[squareOn(B,C,A),RED],[squareOn(C,A,B),BLUE],[squareOn(A,B,C),BLACK]],all=sq.flatMap(([p])=>p),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 const s=height/(Math.max(...ys)-Math.min(...ys)),ox=W/2-s*(Math.max(...xs)+Math.min(...xs))/2,oy=G-s*Math.max(...ys),at=([x,y])=>[ox+x*s,oy+y*s];
 return{body:sq.map(([p,fill])=>shape(p.map(at),fill)).join(''),A:at(A),B:at(B),C:at(C),s};
}
const net=(kind,scale)=>{const n=netFigure(kind);return`<g transform="translate(${f(W/2-(n.x+n.width/2)*scale)} ${f(G-(n.y+n.height)*scale)}) scale(${scale})">${n.body}</g>`};
const wave=(fn,color,width,amp=1,freq=1,shift=0,k=0)=>`<polyline points="${Array.from({length:121},(_,i)=>{const x=i/120*4*Math.PI;return`${f(16+i*2.4)},${f(106-(amp*Math[fn](freq*(x-shift))+k)*62)}`}).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const arrow=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];return bar(p,[q[0]-u[0]*12,q[1]-u[1]*12],BLACK,5)+shape([q,[q[0]-u[0]*17-u[1]*9,q[1]-u[1]*17+u[0]*9],[q[0]-u[0]*17+u[1]*9,q[1]-u[1]*17-u[0]*9]],BLACK)};
const draw={
 solver(){const t=triangle(7,8,9,26);return framed([t.A,t.B,t.C],sides,11,YELLOW)},
 sandbox(){const t=triangle(6.6,8,8.6,25),all=[t.A,t.B,t.C],g=[0,1].map(i=>(t.A[i]+t.B[i]+t.C[i])/3);return shape([t.B,t.C,g],RED)+shape([t.C,t.A,g],BLUE)+shape([t.A,t.B,g],YELLOW)+dot(g,8,'#fff',BLACK,4)+all.map(p=>dot([p[0],p[1]-3],11)).join('')},
 centroid(){const t=triangle(6.6,8,8.6,25),all=[t.A,t.B,t.C],g=[0,1].map(i=>(t.A[i]+t.B[i]+t.C[i])/3);return shape([t.B,t.C,g],RED)+shape([t.C,t.A,g],BLUE)+shape([t.A,t.B,g],YELLOW)+all.map((p,i)=>bar(p,mid(all[(i+1)%3],all[(i+2)%3]),BLACK,3)).join('')+dot(g,9,'#fff',BLACK,4)},
 pythagoras(){return squares(3,4,5,196).body},
 cosines(){const q=squares(6,8,7.211,196);return q.body+wedge(...q.C,q.s*2.6,120,180)},
 sines(){const t=triangle(7.4,8.4,9.4,25);return shape([t.A,t.B,t.C],'#fff')+wedge(...t.A,66,0,Math.atan2(t.A[1]-t.C[1],t.C[0]-t.A[0])*180/Math.PI,RED)+wedge(...t.B,66,180-Math.atan2(t.B[1]-t.C[1],t.B[0]-t.C[0])*180/Math.PI,180,BLUE)+wedge(...t.C,66,180+Math.atan2(t.A[1]-t.C[1],t.C[0]-t.A[0])*180/Math.PI,360-Math.atan2(t.B[1]-t.C[1],t.B[0]-t.C[0])*180/Math.PI,BLACK)+framed([t.A,t.B,t.C],sides,11,'none')},
 heron(){const s=15.5,t=triangle(5,6,7,24,76,166),y=196,x=W/2-9*s;return framed([t.A,t.B,t.C],sides,10,YELLOW)+bar([x,y],[x+5*s,y],RED,11)+bar([x+5*s,y],[x+11*s,y],BLUE,11)+bar([x+11*s,y],[x+18*s,y],BLACK,11)},
 graphs(){return bar([16,106],[304,106],BLACK,2.5)+wave('cos',BLUE,9)+wave('sin',RED,9)},
 waves(){return bar([16,106],[304,106],BLACK,2.5)+wave('sin',RED,3.5,.6)+wave('sin',RED,10,1.45)},
 atlas(){return`<circle cx="54" cy="154" r="48" fill="${YELLOW}" stroke="${BLACK}" stroke-width="3"/>`+bar([54,154],[102,154],BLACK,10)+`<circle cx="54" cy="154" r="7.5"/>`+solid('rectangle',162,88,96)+solid('triangle',266,100,110)},
 move(){const o=[44,G-22],u=25,at=([x,y])=>[o[0]+x*u,o[1]-y*u],T=[[.6,0],[4.2,0],[2.2,3.2]],d=[5.4,3.2],b=T.map(at),a=T.map(p=>at([p[0]+d[0],p[1]+d[1]]));return shape(b,YELLOW,3)+shape(a,BLACK)+bar(b[1],[a[1][0]+5,b[1][1]],BLUE,10)+bar([a[1][0],b[1][1]+5],a[1],RED,10)},
 scale(){const t=(s,l)=>{const q=triangle(4,4.6,5,s,l);return[q.A,q.B,q.C]};return framed(t(16,26),sides,7,YELLOW)+framed(t(36,122),sides,11,YELLOW)},
 sheet(){const x=92,row=i=>30+i*46;return`<rect x="${x}" y="6" width="136" height="${G-6}" fill="#fff" stroke="${BLACK}" stroke-width="4"/>`+[shape([[x+16,row(0)+24],[x+46,row(0)+24],[x+28,row(0)]],YELLOW,2.5),`<circle cx="${x+30}" cy="${row(1)+12}" r="13" fill="${BLACK}"/>`,`<rect x="${x+17}" y="${row(2)}" width="26" height="24" fill="${RED}"/>`,`<rect x="${x+16}" y="${row(3)+3}" width="30" height="19" fill="${BLUE}"/>`].map((s,i)=>s+bar([x+58,row(i)+8],[x+118,row(i)+8],BLACK,4)+bar([x+58,row(i)+20],[x+98,row(i)+20],BLACK,4)).join('')},
 quiz(){const t=triangle(7.4,8.4,9.4,25),A=Math.atan2(t.A[1]-t.C[1],t.C[0]-t.A[0])*180/Math.PI,B=Math.atan2(t.B[1]-t.C[1],t.B[0]-t.C[0])*180/Math.PI;return wedge(...t.A,70,0,A,RED)+wedge(...t.B,70,180-B,180,BLUE)+shape([t.A,t.B,t.C],'none',6)+label(t.C[0]+2,t.C[1]+86,'?',{size:56,weight:600})},
 circle(){return circleFigure(40,{cx:142,cy:106,r:92,bar:9,rim:4,handle:11,reach:96})},
 fan(){const p=Array.from({length:6},(_,i)=>[160+98*Math.cos(Math.PI*(i/3+1)),104+98*Math.sin(Math.PI*(i/3+1))]),c=[RED,BLUE,YELLOW,BLACK];return[1,2,3,4].map((k,i)=>shape([p[0],p[k],p[k+1]],c[i])).join('')},
 distance(){const a=[52,184],b=[268,34];return bar(a,[b[0]+5,a[1]],BLUE,11)+bar([b[0],a[1]+5],b,RED,11)+bar(a,b,BLACK,11)+dot(a,13)+dot(b,13)+dot(mid(a,b),10,'#fff',BLACK,5)},
 slope(){const at=x=>[x,196-(x-20)*.62],a=at(96),b=at(230);return bar(at(20),at(304),BLACK,8)+bar(a,[b[0]+5,a[1]],BLUE,11)+bar([b[0],a[1]+5],b,RED,11)},
 sector(){const c=[116,184],r=168,e=[c[0]+r*Math.cos(1.1),c[1]-r*Math.sin(1.1)];return wedge(...c,r,0,1.1*180/Math.PI,YELLOW,`stroke="${BLACK}" stroke-width="3"`)+bar([c[0]-4,c[1]],[c[0]+r,c[1]],BLACK,10)+`<path d="M${c[0]+r} ${c[1]}A${r} ${r} 0 0 0 ${f(e[0])} ${f(e[1])}" fill="none" stroke="${BLACK}" stroke-width="10"/>`+wedge(...c,46,0,1.1*180/Math.PI)},
 radian(){const c=[160,106],r=94,e=[c[0]+r*Math.cos(1),c[1]-r*Math.sin(1)];return`<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="${BLACK}" stroke-width="3"/>`+bar(c,e,BLACK,3)+wedge(...c,34,0,57.2958)+`<path d="M${c[0]+r} ${c[1]}A${r} ${r} 0 0 0 ${f(e[0])} ${f(e[1])}" fill="none" stroke="${BLACK}" stroke-width="13"/>`+bar(c,[c[0]+r+6,c[1]],BLACK,13)},
 ratios(){const t=[[40,G],[280,G],[280,40]];return framed([t[0],t[1],t[2]],[BLUE,RED,BLACK],13,'#fff')+wedge(40,G,70,0,Math.atan2(162,240)*180/Math.PI).replace('/>',' style="mix-blend-mode:normal"/>')+framed([t[0],t[1],t[2]],[BLUE,RED,BLACK],13,'none')},
 formula(){return`<rect x="8" y="${G-60}" width="60" height="60" fill="${RED}"/><rect x="104" y="${G-80}" width="80" height="80" fill="${BLUE}"/><rect x="220" y="${G-100}" width="100" height="100" fill="${BLACK}"/>`+bar([76,G-30],[96,G-30],BLACK,4)+bar([86,G-40],[86,G-20],BLACK,4)+bar([192,G-35],[212,G-35],BLACK,4)+bar([192,G-25],[212,G-25],BLACK,4)},
 nets(){return net('cube',1.62)},
 area(){return solid('rectangle')},volume(){return solid('cylinder',150)},
};
const KIND={
 '/triangle-solver/':'solver','/unit-circle/':'circle','/area-calculator/':'area','/volume-calculator/':'volume','/shapes/':'atlas','/printable-nets/':'nets','/worksheets/':'sheet','/practice/':'quiz','/learn/':'formula',
 '/tools/right-triangle/':'pythagoras','/tools/polygon-explorer/':'fan','/tools/coordinate-geometry/':'distance','/tools/circle-sectors/':'sector','/tools/angle-converter/':'radian','/tools/trig-graphs/':'graphs','/tools/transformations/':'move','/tools/law-of-cosines-calculator/':'cosines','/tools/law-of-sines-calculator/':'sines','/tools/herons-formula-calculator/':'heron','/tools/triangle-playground/':'sandbox',
 'pythagorean-theorem':'pythagoras','law-of-cosines':'cosines','law-of-sines':'sines','herons-formula':'heron','radians-and-degrees':'radian','trigonometric-ratios':'ratios','area-and-perimeter':'area','volume-and-surface-area':'volume','polygon-angles':'fan','distance-and-midpoint':'distance','slope-and-lines':'slope','arcs-and-sectors':'sector','trig-graph-transformations':'waves',transformations:'move','similarity-and-scale':'scale','triangle-centers':'centroid',
};
export function figure(kind,cls='figure'){
 const body=draw[KIND[kind]]?.()??(SHAPES[kind]?solid(kind):null);
 if(!body)throw Error(`No figure for ${kind}`);
 return`<svg class="${cls}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">${body}</svg>`;
}
// The formula of a guide, written with shapes. The same formula always stands next to it as text.
const PICTURES={
 'pythagorean-theorem':['$a²3:5 + $b²4:5 = $c²5:5'],
 'law-of-cosines':['$c²7.21:8 = $a²6:8 + $b²8:8 − 2 $a $b cos $C'],
 'law-of-sines':['$a/sin$A = $b/sin$B = $c/sin$C'],
 'herons-formula':['$area = √[s(s − $a )(s − $b )(s − $c )]'],
 'radians-and-degrees':['$half = 180° = π'],
 'trigonometric-ratios':['sin $theta = $a/$c','cos $theta = $b/$c','tan $theta = $a/$b'],
 'area-and-perimeter':['$rectangle = $cos × $sin'],
 'volume-and-surface-area':['$cylinder = π $c²4:5 × $sin'],
 'polygon-angles':['$hexagon : (n − 2) × $half'],
 'distance-and-midpoint':['$c²5:5 = $b²4:5 + $a²3:5'],
 'slope-and-lines':['m = $sin/$cos'],
 'arcs-and-sectors':['$arc = $rad × $theta','$sector = ½ $c²4:5 × $theta'],
 'similarity-and-scale':['$rad × k','$c²4:5 × k²'],
};
export const pictures=slug=>(PICTURES[slug]||[]).map(picture);
