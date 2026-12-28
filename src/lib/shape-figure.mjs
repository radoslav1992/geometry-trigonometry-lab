// The eight shapes with their measurements in the site's colours: the figure is yellow, width or base blue,
// height red, radius black. Shared by the calculators, the shape atlas and the tool lists.
import {RED,BLUE,YELLOW,BLACK} from './notation.mjs';
import {f,shape as poly,bar,dot,label} from './draw.mjs';
// Draws inside a box centred on (cx, cy) of at most w × h. `names` holds the label texts, or null for none.
export function shapeFigure(kind,values,{cx,cy,w,h,line=3,thick=11,names=null,size=20}){
 const [a,b,c]=values,ink=`stroke="${BLACK}" stroke-width="${line}"`,text=(x,y,i,anchor='middle')=>names?label(x,y,names[i],{anchor,size}):'';
 const gap=size*.7+thick/2;
 if(kind==='rectangle'){
  const s=Math.min(w/a,h/b),W=a*s,H=b*s,x=cx-W/2,y=cy-H/2;
  return poly([[x,y],[x+W,y],[x+W,y+H],[x,y+H]],YELLOW,line)+bar([x-line/2,y+H],[x+W+line/2,y+H],BLUE,thick)+bar([x,y-line/2],[x,y+H-thick/2],RED,thick)+text(cx,y+H+gap+size*.55,0)+text(x-gap,cy+size*.35,1,'end');
 }
 if(kind==='circle'){
  const r=Math.min(w,h)/2;
  return`<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="${YELLOW}" ${ink}/>`+bar([cx,cy],[cx+r,cy],BLACK,thick)+`<circle cx="${cx}" cy="${cy}" r="${thick*.75}" fill="${BLACK}"/>`+text(cx+r/2,cy-gap,0);
 }
 if(kind==='triangle'){
  const s=Math.min(w/a,h/b),W=a*s,H=b*s,x=cx-W/2,top=cy-H/2,foot=x+W*.38,base=top+H;
  return poly([[x,base],[x+W,base],[foot,top]],YELLOW,line)+bar([foot,top],[foot,base],RED,thick)+bar([x-line,base],[x+W+line,base],BLUE,thick)+text(cx,base+gap+size*.55,0)+text(foot+gap,base-H*.3,1,'start');
 }
 if(kind==='trapezoid'){
  const s=Math.min(w/Math.max(a,b),h/c),A=a*s/2,B=b*s/2,H=c*s,top=cy-H/2,base=top+H;
  return poly([[cx-A,base],[cx+A,base],[cx+B,top],[cx-B,top]],YELLOW,line)+bar([cx,top],[cx,base],RED,thick)+bar([cx-A-line/2,base],[cx+A+line/2,base],BLUE,thick)+bar([cx-B-line/2,top],[cx+B+line/2,top],BLUE,thick)+text(cx,base+gap+size*.55,0)+text(cx,top-gap,1)+text(cx+gap,cy+size*.35,2,'start');
 }
 if(kind==='sphere'){
  const r=Math.min(w,h)/2,q=r*.3;
  return`<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="${YELLOW}" ${ink}/><path d="M${f(cx-r)} ${cy}A${f(r)} ${f(q)} 0 0 1 ${f(cx+r)} ${cy}" fill="none" ${ink} stroke-dasharray="9 7"/><path d="M${f(cx-r)} ${cy}A${f(r)} ${f(q)} 0 0 0 ${f(cx+r)} ${cy}" fill="none" ${ink}/>`+bar([cx,cy],[cx+r,cy],BLACK,thick)+`<circle cx="${cx}" cy="${cy}" r="${thick*.75}" fill="${BLACK}"/>`+text(cx+r*.45,cy-gap,0);
 }
 if(kind==='cylinder'||kind==='cone'){
  const k=.3,s=Math.min(w/2/a,h/(b+2*k*a)),r=a*s,H=b*s,q=r*k,top=cy-H/2,base=top+H;
  if(kind==='cylinder')return`<path d="M${f(cx-r)} ${f(top)}V${f(base)}A${f(r)} ${f(q)} 0 0 0 ${f(cx+r)} ${f(base)}V${f(top)}Z" fill="${YELLOW}" ${ink}/><ellipse cx="${cx}" cy="${f(top)}" rx="${f(r)}" ry="${f(q)}" fill="#fff" ${ink}/>`+bar([cx+r,top],[cx+r,base],RED,thick)+bar([cx,top],[cx+r+thick/2,top],BLACK,thick)+`<circle cx="${cx}" cy="${f(top)}" r="${thick*.75}" fill="${BLACK}"/>`+text(cx+r/2,top-q-gap*.8,0)+text(cx+r+gap,cy+size*.35,1,'start');
  // The sides touch the base ellipse, so the outline has no corner there.
  const tx=r*Math.sqrt(1-(q/H)**2||0)||r,ty=base-Math.min(q,q*q/H);
  return`<path d="M${cx} ${f(top)}L${f(cx-tx)} ${f(ty)}A${f(r)} ${f(q)} 0 1 0 ${f(cx+tx)} ${f(ty)}Z" fill="${YELLOW}" ${ink} stroke-linejoin="miter"/><path d="M${f(cx-tx)} ${f(ty)}A${f(r)} ${f(q)} 0 0 1 ${f(cx+tx)} ${f(ty)}" fill="none" ${ink} stroke-dasharray="9 7"/>`+bar([cx,top+thick*.6],[cx,base],RED,thick)+bar([cx-thick/2,base],[cx+r,base],BLACK,thick)+text(cx+r/2,base+q+gap+size*.5,0)+text(cx-r/2-gap,base-H/2+size*.35,1,'end');
 }
 if(kind==='cuboid'){
  const p=.62,g=.42,s=Math.min(w/(a+c*p),h/(b+c*g)),W=a*s,H=b*s,dx=c*s*p,dy=c*s*g,x=cx-(W+dx)/2,y=cy-(H-dy)/2;
  return poly([[x,y],[x+W,y],[x+W+dx,y-dy],[x+dx,y-dy]],'#fff',line)+poly([[x+W,y],[x+W+dx,y-dy],[x+W+dx,y+H-dy],[x+W,y+H]],BLACK,line)+poly([[x,y],[x+W,y],[x+W,y+H],[x,y+H]],YELLOW,line)+bar([x,y],[x+dx,y-dy],BLACK,thick)+bar([x-line/2,y+H],[x+W+line/2,y+H],BLUE,thick)+bar([x,y-thick/2],[x,y+H-thick/2],RED,thick)+text(x+W/2,y+H+gap+size*.55,0)+text(x-gap,y+H/2+size*.35,1,'end')+text(x+dx/2-gap*.7,y-dy/2-size*.3,2,'end');
 }
 return'';
}
// The parts of a composite figure, one drawing per row, all at one scale: added parts are yellow, removed parts are
// an empty dashed outline.
const partSize=({shape,values:[a,b,c]})=>({rectangle:[a,b],triangle:[a,b],circle:[2*a,2*a],semicircle:[2*a,a],quarter:[a,a],trapezoid:[Math.max(a,b),c]})[shape];
export function partFigure(parts,i){
 const valid=parts.filter(p=>p.values.every(v=>v>0&&Number.isFinite(v)));if(!valid.includes(parts[i]))return'';
 const s=Math.min(...valid.map(p=>{const [w,h]=partSize(p);return Math.min(66/w,40/h)})),{shape:kind,op,values:[a,b,c]}=parts[i],[w,h]=partSize(parts[i]).map(x=>x*s),x=3,y=43;
 const d={rectangle:()=>`M${x} ${y}h${f(w)}v${f(-h)}h${f(-w)}Z`,triangle:()=>`M${x} ${y}h${f(w)}L${f(x+w*.38)} ${f(y-h)}Z`,circle:()=>`M${x} ${f(y-h/2)}a${f(w/2)} ${f(w/2)} 0 1 1 ${f(w)} 0a${f(w/2)} ${f(w/2)} 0 1 1 ${f(-w)} 0Z`,semicircle:()=>`M${x} ${y}a${f(h)} ${f(h)} 0 0 1 ${f(w)} 0Z`,quarter:()=>`M${x} ${y}v${f(-h)}a${f(h)} ${f(h)} 0 0 1 ${f(h)} ${f(h)}Z`,trapezoid:()=>`M${f(x+(w-a*s)/2)} ${y}h${f(a*s)}L${f(x+(w+b*s)/2)} ${f(y-c*s)}h${f(-b*s)}Z`}[kind]();
 return`<path d="${d}" fill="${op==='subtract'?'#fff':YELLOW}" stroke="${BLACK}" stroke-width="2.5" ${op==='subtract'?'stroke-dasharray="5 4"':''}/>`;
}
