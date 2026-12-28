import {fmt,rad,radiansLabel,exactTrig} from './math.mjs';
import {RED,BLUE,YELLOW,BLACK,QUIET,MUTED,wedge} from './notation.mjs';
import {f,shape,bar,dashed,dot,mid,label,framed,squareOn,cornerC,pts} from './draw.mjs';
// Colours follow src/lib/notation.mjs. In the triangle calculators a measurement the tool worked out is bold.
// Live drawings share a 720 × 520 sheet; the coordinate plane is wider and centred on the origin at (360, 260).
export const PLANE='-20 24 760 472';
const UNIT=22;
const place=(p,u=UNIT)=>[360+p[0]*u,260-p[1]*u];
const point=p=>place(p);
const short=(value,digits=2)=>fmt(value,digits).replace('-','−');
function plane(u=UNIT){
 const nx=Math.floor(374/u),ny=Math.floor(230/u),step=u>30?1:u>15?2:u>8?5:10,thin=u>8?1:5;let grid='';
 for(let i=-nx;i<=nx;i++)if(i%thin===0)grid+=`M${360+i*u} 30V490`;for(let i=-ny;i<=ny;i++)if(i%thin===0)grid+=`M-14 ${260-i*u}H734`;
 let out=`<path d="${grid}" stroke="${QUIET}" stroke-width="1.5" fill="none"/>`+bar([-14,260],[734,260],BLACK,2)+bar([360,30],[360,490],BLACK,2);
 for(let i=-nx+(nx*u>366?1:0);i<nx+(nx*u>366?0:1);i++)if(i&&i%step===0)out+=label(360+i*u,277,short(i),{size:13,weight:600,fill:BLUE});
 for(let i=-ny;i<=ny;i++)if(i&&i%step===0)out+=label(351,264.5-i*u,short(i),{size:13,weight:600,fill:RED,anchor:'end'});
 return out;
}
const handle=(p,index)=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="24" fill="transparent" data-point="${index}" style="cursor:grab"/><g pointer-events="none">${dot(p,11,BLACK,'#fff',3)}</g>`;
// Point names sit outside the figure, pushed away from its middle.
const nameAt=(p,middle,text,far=22)=>{const d=[p[0]-middle[0],p[1]-middle[1]],l=Math.hypot(...d)||1;return label(p[0]+d[0]/l*far,p[1]+d[1]/l*far+7,text,{size:20,weight:600})};
const centroid=points=>[0,1].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
const corner=(p,q,r,size,fill)=>{let a=Math.atan2(p[1]-q[1],q[0]-p[0])*180/Math.PI,b=Math.atan2(p[1]-r[1],r[0]-p[0])*180/Math.PI;if(b<a)[a,b]=[b,a];if(b-a>180)[a,b]=[b,a+360];return wedge(p[0],p[1],size,a,b,fill)};
// Side labels stand outside their side, away from the opposite corner.
const beside=(p,q,other,text,far,options={})=>{const m=mid(p,q),d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d)||1;let nx=-d[1]/l,ny=d[0]/l;if((other[0]-m[0])*nx+(other[1]-m[1])*ny>0){nx=-nx;ny=-ny;}return label(m[0]+nx*far,m[1]+ny*far+7,text,{anchor:nx<-.2?'end':nx>.2?'start':'middle',...options})};
// A triangle drawn to scale on side c, with A at the left, B at the right and C on top. Sides and corners take
// the colours of their letters: a and A red, b and B blue, c and C black.
export function triangleSketch(t,{hot=[],height=false,note='',maxW=430,maxH=300}={}){
 const [ux,uy]=cornerC(t.a,t.b,t.c),minX=Math.min(0,ux),maxX=Math.max(t.c,ux),scale=Math.min(maxW/(maxX-minX),maxH/uy),left=360-(maxX+minX)*scale/2;
 // Centred up and down, with its names and the note below it.
 const base=(note?230:242)+uy*scale/2;
 const A=[left,base],B=[left+t.c*scale,base],C=[left+ux*scale,base-uy*scale],size=Math.min(58,scale*Math.min(t.a,t.b,t.c)*.42),thick=Math.min(12,uy*scale*.16+2);
 const type=key=>({size:21,weight:hot.includes(key)?700:400}),foot=[C[0],base];
 let out=shape([A,B,C],YELLOW)+corner(A,B,C,size,RED)+corner(B,C,A,size,BLUE)+corner(C,A,B,size,BLACK);
 if(height)out+=dashed(C,foot,3)+(C[0]<A[0]-1||C[0]>B[0]+1?dashed(C[0]<A[0]?A:B,foot,3):'');
 out+=framed([A,B,C],[BLACK,RED,BLUE],thick,'none');
 const inset=8+Math.max(0,Math.min(52,(B[0]-A[0])/2-150)),middle=(A[0]+B[0])/2;
 out+=label(Math.min(A[0]+inset,middle-8),base+30,`A = ${short(t.A)}°`,{anchor:'end',...type('A')})+label(Math.max(B[0]-inset,middle+8),base+30,`B = ${short(t.B)}°`,{anchor:'start',...type('B')})+label(C[0],C[1]-14,`C = ${short(t.C)}°`,type('C'));
 out+=label((A[0]+B[0])/2,base+58,`c = ${short(t.c,3)}`,type('c'))+beside(A,C,B,`b = ${short(t.b,3)}`,16,type('b'))+beside(B,C,A,`a = ${short(t.a,3)}`,16,type('a'));
 return out+(note?label(360,base+94,note,{size:21,weight:700}):'');
}
// The ambiguous case: side b (blue) is fixed along angle A, and side a (red) swings from C like a compass.
// Where its arc meets the base line there is a triangle: twice, once, or not at all.
function ambiguousSketch(m){
 const A=rad(m.A),C=[m.b*Math.cos(A),m.b*Math.sin(A)],ends=m.triangles.map(t=>[t.c,0]),down=-Math.PI/2;
 const turns=ends.map(p=>Math.atan2(p[1]-C[1],p[0]-C[0])),from=ends.length?Math.min(...turns)-.3:down-.9,to=ends.length?Math.max(...turns)+.3:down+.9;
 const arc=Array.from({length:41},(_,i)=>{const t=from+(to-from)*i/40;return[C[0]+m.a*Math.cos(t),C[1]+m.a*Math.sin(t)]});
 const reach=Math.max(C[0],m.b*.6,...ends.map(p=>p[0]),...arc.map(p=>p[0]))*1.08,all=[[0,0],C,[reach,0],...arc],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 const minX=Math.min(...xs),maxY=Math.max(...ys),minY=Math.min(...ys),scale=Math.min(500/(Math.max(...xs)-minX),300/(maxY-minY)),left=360-(Math.max(...xs)-minX)*scale/2;
 const at=p=>[left+(p[0]-minX)*scale,86+(maxY-p[1])*scale],a=at([0,0]),c=at(C),foot=at([C[0],0]);
 // The label for side b sits on its outer side, and moves towards A when the arc would cross it.
 const along=Math.abs(m.a-m.b/2)<.2*m.b?.22:.5;
 let out='';
 ends.forEach((p,i)=>{out+=shape([a,at(p),c],i?YELLOW:ends.length>1?QUIET:YELLOW)});
 out+=corner(a,at([1,0]),c,Math.min(54,m.b*scale*.3),RED)+bar(at([Math.min(0,C[0]),0]),at([reach,0]),BLACK,3);
 if(ends.length)out+=bar([a[0]-2,a[1]],at([Math.max(...ends.map(p=>p[0])),0]),BLACK,10);
 out+=`<polyline points="${pts(arc.map(at))}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="9 7"/>`;
 if(m.A<90)out+=dashed(c,foot,2.5)+label(foot[0]+9,c[1]+(foot[1]-c[1])*.74,`h = ${short(m.h,3)}`,{anchor:'start',size:18,weight:400});
 out+=bar(a,c,BLUE,10);
 ends.forEach((p,i)=>{const q=at(p),name=ends.length>1?`B${'₁₂'[i]}`:'B';out+=bar(c,q,RED,10)+dot(q,9)+(i?label(q[0]+8,q[1]+56,`${name} = ${short(m.triangles[i].B)}°`,{anchor:'end',weight:700}):label(q[0]+12,q[1]+30,`${name} = ${short(m.triangles[i].B)}°`,{anchor:'start',weight:700}))});
 out+=dot(a,9)+dot(c,9)+label(a[0]-8,a[1]+30,`A = ${short(m.A)}°`,{anchor:'end',weight:400})+label(c[0],c[1]-18,'C',{weight:600})+label(a[0]+(c[0]-a[0])*along-18*Math.sin(A),a[1]+(c[1]-a[1])*along-18*Math.cos(A)+6,`b = ${short(m.b,3)}`,{anchor:'end',weight:400});
 out+=label(360,474,ends.length===2?`Two triangles: c = ${short(m.triangles[0].c,3)} or c = ${short(m.triangles[1].c,3)}`:ends.length?`One triangle: c = ${short(m.triangles[0].c,3)}`:`No triangle: side a = ${short(m.a,3)} cannot reach the base line`,{size:21,weight:700})+label(360,502,`Dashed arc: every place side a = ${short(m.a,3)} can end`,{size:17,weight:400});
 return out;
}
// Euclid I.47: the squares on the legs together equal the square on the hypotenuse.
function squaresSketch(m){
 const {a,b,c}=m,s=Math.min(560/(2*a+b),500/(a+2*b)),ox=360+(b/2)*s,oy=10+(500-(a+2*b)*s)/2+(a+b)*s,C=[ox,oy],A=[ox-b*s,oy],B=[ox,oy-a*s];
 const squares=[[squareOn(B,C,A),RED,'a',a],[squareOn(C,A,B),BLUE,'b',b],[squareOn(A,B,C),BLACK,'c',c]];
 let out=squares.map(([p,fill])=>shape(p,fill)).join('')+shape([A,B,C],YELLOW);
 const k=Math.min(18,a*s*.3,b*s*.3);out+=`<path d="M${f(ox-k)} ${f(oy)}V${f(oy-k)}H${f(ox)}" fill="none" stroke="${BLACK}" stroke-width="2.5"/>`;
 for(const [p,,name,value] of squares){
  const m=centroid(p),side=value*s,big=side>104,lines=[`${name}² = ${short(value*value)}`,`${name} = ${short(value,3)}`];
  if(big)out+=label(m[0],m[1]-4,lines[0],{size:23,weight:600,fill:'#fff'})+label(m[0],m[1]+24,lines[1],{size:19,weight:400,fill:'#fff'});
  else{const right=name==='a',x=right?m[0]+side/2+10:m[0],y=right?m[1]:m[1]+side/2+24;out+=label(x,y,lines[0],{size:20,weight:600,anchor:right?'start':'middle'})+label(x,y+22,lines[1],{size:18,weight:400,anchor:right?'start':'middle'});}
 }
 return out;
}
const DRAW={
 'law-of-cosines-calculator':m=>triangleSketch(m.t,{hot:m.hot}),
 'law-of-sines-calculator':m=>m.mode==='ssa'?ambiguousSketch(m):triangleSketch(m.t,{hot:m.hot}),
 'herons-formula-calculator':m=>triangleSketch(m.t,{height:true,note:`Area = ${short(m.area,3)} square units`,maxH:290}),
 'right-triangle':squaresSketch,
 'polygon-explorer'(m){
  const R=196,p=Array.from({length:m.n},(_,i)=>{const t=2*Math.PI*i/m.n-Math.PI/2-(m.n%2?0:Math.PI/m.n);return[360+R*Math.cos(t),(m.n===3?300:248)+R*Math.sin(t)]}),colors=[RED,BLUE,YELLOW,BLACK],y=m.n===3?300:248;
  let out='';for(let i=1;i<m.n-1;i++)out+=shape([p[0],p[i],p[i+1]],colors[(i-1)%4]);
  if(m.n<=12)p.forEach((q,i)=>out+=label(360+(q[0]-360)*1.11,y+(q[1]-y)*1.11+6,String(i+1),{size:19,weight:600}));
  return out+label(360,504,`${m.n} equal sides, split into ${m.n-2===1?'1 triangle':m.n-2+' triangles'}`,{size:19,weight:400});
 },
 'coordinate-geometry'(m){
  const [a,b]=m.points.map(point),turn=[b[0],a[1]],middle=point(m.mid),c=[(a[0]+b[0])/2,(a[1]+b[1])/2],up=b[1]<=a[1],side=b[0]>=a[0]?1:-1;
  let out=plane();
  if(Math.abs(m.dx)>.01)out+=bar(a,[b[0]+side*4.5,a[1]],BLUE,9)+label((a[0]+b[0])/2,a[1]+(up?28:-14),`Δx = ${short(m.dx)}`,{size:19,weight:600,halo:'#fff'});
  if(Math.abs(m.dy)>.01)out+=bar(turn,b,RED,9)+label(b[0]+side*14,(a[1]+b[1])/2+6,`Δy = ${short(m.dy)}`,{size:19,weight:600,halo:'#fff',anchor:side>0?'start':'end'});
  out+=bar(a,b,BLACK,9);
  if(m.distance>1.5)out+=dot(middle,8,'#fff',BLACK,4)+label(middle[0]-side*12,middle[1]+(up?-14:26),'M',{size:20,weight:600,halo:'#fff',anchor:side>0?'end':'start'});
  return out+handle(a,0)+handle(b,1)+nameAt(a,[turn[0]*.2+c[0]*.8,c[1]],'A',28)+nameAt(b,c,'B',28);
 },
 'circle-sectors'(m){
  const cx=360,cy=246,r=196,th=m.theta,t=rad(th),e=[cx+r*Math.cos(t),cy-r*Math.sin(t)];
  let out=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BLACK}" stroke-width="2.5"/>`;
  if(th>0)out+=wedge(cx,cy,r,0,th,YELLOW)+(th<360?bar([cx+r,cy],e,BLACK,2.5,'stroke-dasharray="9 7"')+`<path d="M${cx+r} ${cy}A${r} ${r} 0 ${th>180?1:0} 0 ${f(e[0])} ${f(e[1])}" fill="none" stroke="${BLACK}" stroke-width="12"/>`:`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BLACK}" stroke-width="12"/>`);
  out+=bar([cx,cy],[cx+r,cy],BLACK,10)+bar([cx,cy],e,BLACK,10)+wedge(cx,cy,52,0,th);
  const h=rad(th/2);
  return out+label(cx+92*Math.cos(h),cy-92*Math.sin(h)+8,`${fmt(th)}°`,{size:23,weight:600})+label(cx,494,`θ = ${fmt(th)}°, radius ${fmt(m.r)}`,{size:19,weight:400});
 },
 'angle-converter'(m){
  const cx=360,cy=248,r=184,a=m.normalized,t=rad(a),e=[cx+r*Math.cos(t),cy-r*Math.sin(t)];
  let out=bar([cx-r-26,cy],[cx+r+26,cy],BLACK,2)+bar([cx,cy-r-26],[cx,cy+r+26],BLACK,2)+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BLACK}" stroke-width="3"/>`;
  out+=wedge(cx,cy,64,0,a)+(a?`<path d="M${cx+r} ${cy}A${r} ${r} 0 ${a>180?1:0} 0 ${f(e[0])} ${f(e[1])}" fill="none" stroke="${BLACK}" stroke-width="12"/>`:'')+bar([cx,cy],[cx+r,cy],BLACK,10)+bar([cx,cy],e,BLACK,10)+dot(e,14,BLACK,'#fff',4);
  out+=[['0',cx+r+34,cy+7,'start'],['π/2',cx+24,cy-r-12,'start'],['π',cx-r-34,cy+7,'end'],['3π/2',cx+24,cy+r+26,'start']].map(([s,x,y,anchor])=>label(x,y,s,{size:19,anchor,weight:400})).join('');
  return out+(Math.abs(m.degrees-a)>1e-9?label(360,512,`${short(m.degrees,3)}° ends at ${short(a,3)}° after full turns`,{size:19,weight:400}):'');
 },
 'trig-graphs'(m){
  // Three zoom steps, so a small wave still fills the sheet.
  const high=Math.abs(m.a)+Math.abs(m.k),[unit,step,last]=high<=2.4?[88,1,2]:high<=4.6?[48,1,4]:[31,2,6];
  const px=x=>50+(x+2*Math.PI)/(4*Math.PI)*640,py=y=>262-y*unit,color=m.fn==='cos'?BLUE:RED;let grid='',names='';
  for(let i=-last;i<=last;i+=step){grid+=`M50 ${py(i)}H690`;if(i)names+=label(42,py(i)+5,short(i),{size:14,weight:500,anchor:'end'})}
  for(let i=-4;i<=4;i++){const x=px(i*Math.PI/2);grid+=`M${f(x)} 30V494`;if(i%2===0)names+=label(x+(i?0:-12),py(0)+20,i===0?'0':i===2?'π':i===-2?'−π':`${short(i/2)}π`,{size:15,weight:500})}
  const curve=Array.from({length:601},(_,i)=>{const x=-2*Math.PI+i*4*Math.PI/600;return[px(x),py(m.a*Math[m.fn](m.b*(x-m.h))+m.k)]});
  return`<path d="${grid}" stroke="${QUIET}" stroke-width="1.5" fill="none"/>`+bar([50,py(0)],[690,py(0)],BLACK,2)+bar([px(0),30],[px(0),494],BLACK,2)+(m.k?dashed([50,py(m.k)],[690,py(m.k)],2.5):'')+`<polyline points="${pts(curve)}" fill="none" stroke="${color}" stroke-width="8" stroke-linejoin="round"/>`+names;
 },
 transformations(m,{mode='',values={}}={}){
  // The plane zooms so that both triangles stay large: 44, 22, 11 or fewer units of the sheet per square.
  const all=[...m.before,...m.after],u=[44,22,11].find(k=>all.every(([x,y])=>Math.abs(x)*k<330&&Math.abs(y)*k<205))??Math.max(.2,Math.min(330/Math.max(...all.map(p=>Math.abs(p[0]))),205/Math.max(...all.map(p=>Math.abs(p[1])))));
  const before=m.before.map(p=>place(p,u)),after=m.after.map(p=>place(p,u)),O=[360,260];let under='',over='';
  if(mode==='translate'){const p=before[1],q=after[1],s=Math.sign(q[0]-p[0])||1;over=(Math.abs(q[0]-p[0])>1?bar(p,[q[0]+s*5,p[1]],BLUE,10):'')+(Math.abs(q[1]-p[1])>1?bar([q[0],p[1]],q,RED,10):'');}
  if(mode==='rotate'){const turn=values.angle||0;m.before.forEach(([x,y])=>{const r=Math.hypot(x,y),from=Math.atan2(y,x),n=Math.min(240,Math.max(2,Math.ceil(Math.abs(turn)/6)));over+=`<polyline points="${pts(Array.from({length:n+1},(_,i)=>{const t=from+rad(turn)*i/n;return place([r*Math.cos(t),r*Math.sin(t)],u)}))}" fill="none" stroke="${BLACK}" stroke-width="2.5" stroke-dasharray="9 7"/>`});over+=dot(O,8,'#fff',BLACK,4);}
  // The mirror takes the colour of its axis.
  if(mode==='reflect-x')under=bar([-14,260],[734,260],BLUE,10);
  if(mode==='reflect-y')under=bar([360,30],[360,490],RED,10);
  if(mode.startsWith('reflect'))before.forEach((p,i)=>over+=dashed(p,after[i],2.5));
  if(mode==='scale'){before.forEach((p,i)=>{const far=Math.hypot(after[i][0]-O[0],after[i][1]-O[1])>Math.hypot(p[0]-O[0],p[1]-O[1])?after[i]:p;over+=dashed(O,far,2.5)});over+=dot(O,8,'#fff',BLACK,4);}
  // The smaller triangle lies on top. Where the image covers the original, the original's outline shows through.
  const yellow=shape(before,YELLOW,4),black=shape(after,BLACK),enlarged=mode==='scale'&&Math.abs(values.scale)>1;
  let out=plane(u)+under+(enlarged?black+yellow:yellow+black+`<clipPath id="image"><polygon points="${pts(after)}"/></clipPath><polygon points="${pts(before)}" fill="none" stroke="${YELLOW}" stroke-width="6" clip-path="url(#image)"/>`)+over;
  // Names stand outside their triangle; where a corner and an image share a spot they share one label.
  const names=[],mb=centroid(before),ma=centroid(after),beyond=(p,middle,far)=>{const d=[p[0]-middle[0],p[1]-middle[1]],l=Math.hypot(...d)||1;return[p[0]+d[0]/l*far,p[1]+d[1]/l*far+7]};
  after.forEach((p,i)=>names.push({at:beyond(p,ma,23),text:'ABC'[i]+'′'}));
  before.forEach((p,i)=>{let at=beyond(p,mb,23);const near=q=>Math.hypot(q[0]-at[0],q[1]-at[1]),same=names.find(n=>near(n.at)<9);if(same)same.text='ABC'[i]+', '+same.text;else{if(enlarged||names.some(n=>near(n.at)<28))at=beyond(p,mb,-30);names.push({at,text:'ABC'[i]});}});
  // A name never sits on the vertical axis.
  names.forEach(n=>{if(Math.abs(n.at[0]-360)<14)n.at[0]=382});
  names.forEach(n=>out+=label(...n.at,n.text,{size:20,weight:600,halo:'#fff'}));
  return out;
 },
 'triangle-playground'(m){
  const p=m.points.map(point),g=point(m.center);
  return plane()+shape([p[1],p[2],g],RED)+shape([p[2],p[0],g],BLUE)+shape([p[0],p[1],g],YELLOW)+p.map((q,i)=>bar(q,mid(p[(i+1)%3],p[(i+2)%3]),BLACK,2.5)).join('')+dot(g,8,'#fff',BLACK,4)+label(g[0]+16,g[1]-12,'G',{size:20,weight:600,anchor:'start',halo:'#fff'})+p.map((q,i)=>handle(q,i)+(Math.abs(q[0]-360)<14?label(q[0]+24,q[1]+(q[1]<g[1]?-10:24),'ABC'[i],{size:20,weight:600,halo:'#fff'}):nameAt(q,g,'ABC'[i],30))).join('');
 },
};
export const explorationDiagram=(slug,m,context)=>DRAW[slug](m,context);
// A printable unit-circle chart: each special angle with its radian measure, (cos θ, sin θ), and tan θ.
export const SPECIAL_ANGLES=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330];
// Where the label of each angle stands, from the center, in the first quadrant; the others mirror it.
const CHART_LABELS={0:[322,0],30:[320,128],45:[268,217],60:[166,300],90:[0,364]};
export function unitCircleChartSvg(){
 const c=450,r=216,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const t=(x,y,value,size=17,weight=400)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="${weight}">${value}</text>`;
 let out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" width="900" height="900" font-family="Jost, Futura, 'Century Gothic', 'Helvetica Neue', Arial, sans-serif" role="img" aria-labelledby="unit-circle-chart-title"><title id="unit-circle-chart-title">Unit circle chart with degrees, radians, sine, cosine, and tangent for every special angle</title><rect width="900" height="900" fill="#fff"/>`;
 out+=SPECIAL_ANGLES.map(a=>`<path d="M${c} ${c}L${(c+r*Math.cos(rad(a))).toFixed(1)} ${(c-r*Math.sin(rad(a))).toFixed(1)}" stroke="${BLACK}" stroke-width="${a%90?1:3}"/>`).join('');
 out+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${BLACK}" stroke-width="6"/>`;
 out+=['I','II','III','IV'].map((q,i)=>{const u=rad([22.5+30,127.5,232.5,307.5][i]);return`<circle cx="${(c+122*Math.cos(u)).toFixed(1)}" cy="${(c-122*Math.sin(u)).toFixed(1)}" r="21" fill="#fff"/>`+t(c+122*Math.cos(u),c-122*Math.sin(u)+9,q,26,700)}).join('');
 for(const a of SPECIAL_ANGLES){
  const th=rad(a),x=Math.cos(th),y=Math.sin(th),px=c+x*r,py=c-y*r,[dx,dy]=CHART_LABELS[Math.min(a%180,180-a%180)],lx=c+(x<-1e-9?-dx:dx),ly=c-(y<-1e-9?-dy:dy),tan=exactTrig(a,'tan');
  out+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="${BLACK}" stroke="#fff" stroke-width="3"/>`;
  out+=t(lx,ly-19,`${a}° = ${radiansLabel(a)}`,18,700)+t(lx,ly+3,`(<tspan fill="${BLUE}" font-weight="700">${exactTrig(a,'cos')}</tspan>, <tspan fill="${RED}" font-weight="700">${exactTrig(a,'sin')}</tspan>)`,17);
  const words=`tan ${tan}`,w=words.length*7.6+16;
  out+=`<rect x="${(lx-w/2).toFixed(1)}" y="${(ly+11).toFixed(1)}" width="${w.toFixed(1)}" height="21" fill="${YELLOW}" stroke="${BLACK}" stroke-width="1.5"/>`+t(lx,ly+27,esc(words),15,500);
 }
 out+=t(c,28,`Unit circle: each point is (<tspan fill="${BLUE}" font-weight="700">cos θ</tspan>, <tspan fill="${RED}" font-weight="700">sin θ</tspan>), and tan θ = sin θ / cos θ`,19,500)+t(c,886,'geometrylab.net/unit-circle/',15);
 return out+'</svg>';
}
