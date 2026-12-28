// Small drawing helpers shared by every figure. Points are [x, y] in SVG units.
import {BLACK,YELLOW} from './notation.mjs';
export const f=x=>+x.toFixed(2);
export const pts=points=>points.map(p=>`${f(p[0])},${f(p[1])}`).join(' ');
export const shape=(points,fill=YELLOW,stroke=0,extra='')=>`<polygon points="${pts(points)}" fill="${fill}" ${stroke?`stroke="${BLACK}" stroke-width="${stroke}" stroke-linejoin="miter"`:''} ${extra}/>`;
export const bar=(p,q,color=BLACK,width=10,extra='')=>`<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
export const dashed=(p,q,width=2.5,color=BLACK)=>bar(p,q,color,width,'stroke-dasharray="9 7"');
export const dot=(p,r=7,fill=BLACK,ring='#fff',ringWidth=3)=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${fill}" stroke="${ring}" stroke-width="${ringWidth}"/>`;
export const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
export const label=(x,y,text,{anchor='middle',size=20,weight=500,fill=BLACK,halo=''}={})=>`<text ${halo?`stroke="${halo}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" `:''}x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" fill="${fill}" style="font-size:calc(${size}px*var(--names,1));font-weight:${weight}">${text}</text>`;
// A polygon whose sides are solid bars of the given colours, cut to a mitre where they meet.
// The bars lie inside the outline, so the outer edge keeps the true lengths.
export function framed(points,colors,width,inside='#fff'){
 const n=points.length,area=points.reduce((s,p,i)=>{const q=points[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0),turn=area>0?1:-1;
 const edges=points.map((p,i)=>{const q=points[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],m=[-d[1]*turn,d[0]*turn];return{p:[p[0]+m[0]*width,p[1]+m[1]*width],d}});
 const inner=edges.map((e,i)=>{const g=edges[(i+n-1)%n],k=g.d[0]*e.d[1]-g.d[1]*e.d[0],t=((e.p[0]-g.p[0])*e.d[1]-(e.p[1]-g.p[1])*e.d[0])/k;return[g.p[0]+g.d[0]*t,g.p[1]+g.d[1]*t]});
 return`<polygon points="${pts(points)}" fill="${inside}"/>`+points.map((p,i)=>{const j=(i+1)%n;return colors[i]?`<polygon points="${pts([p,points[j],inner[j],inner[i]])}" fill="${colors[i]}"/>`:''}).join('');
}
// A square standing outward on the side p→q of a polygon; `other` is a point on the inner side.
export function squareOn(p,q,other){
 const d=[q[0]-p[0],q[1]-p[1]];let m=[-d[1],d[0]];
 if((other[0]-p[0])*m[0]+(other[1]-p[1])*m[1]>0)m=[-m[0],-m[1]];
 return[p,q,[q[0]+m[0],q[1]+m[1]],[p[0]+m[0],p[1]+m[1]]];
}
// Vertices of a triangle from its three sides: A at the origin, B at [c, 0], C above (y up).
export const cornerC=(a,b,c)=>{const x=(b*b+c*c-a*a)/(2*c);return[x,Math.sqrt(Math.max(0,b*b-x*x))]};
