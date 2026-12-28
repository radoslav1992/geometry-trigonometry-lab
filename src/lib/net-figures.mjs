// Nets and solids as flat colour. Bases are yellow and opposite faces share a colour, on the net and on the
// folded solid alike, so the colours show which piece ends up where.
import {RED,BLUE,YELLOW,BLACK} from './notation.mjs';
import {NETS,netGeometry,netMesh,centre,room} from './nets.mjs';
import {f,pts} from './draw.mjs';
const box=[RED,BLUE,RED,BLUE,YELLOW,YELLOW];
const FACES={cube:box,prism:box,'triangular-prism':[RED,BLUE,BLACK,YELLOW,YELLOW],'hexagonal-prism':[RED,BLUE,BLACK,RED,BLUE,BLACK,YELLOW,YELLOW],pyramid:[YELLOW,RED,BLUE,RED,BLUE],tetrahedron:[YELLOW,RED,BLUE,BLACK],octahedron:[RED,BLUE,YELLOW,BLACK,YELLOW,BLACK,RED,BLUE],cylinder:[BLUE,YELLOW,YELLOW],cone:[RED,YELLOW]};
const partShape=(part,fill)=>part.kind==='polygon'?`<polygon points="${pts(part.pts)}" fill="${fill}"/>`:part.kind==='circle'?`<circle cx="${f(part.c[0])}" cy="${f(part.c[1])}" r="${f(part.r)}" fill="${fill}"/>`:(()=>{const at=phi=>`${f(part.c[0]+part.r*Math.cos(phi))} ${f(part.c[1]+part.r*Math.sin(phi))}`;return`<path d="M${f(part.c[0])} ${f(part.c[1])}L${at(part.a0)}A${f(part.r)} ${f(part.r)} 0 ${part.a1-part.a0>Math.PI?1:0} 1 ${at(part.a1)}Z" fill="${fill}"/>`})();
// The net as a coloured cut-out, in millimetres. Fold lines are dashed. Returns the drawing and its size.
export function netFigure(shape,vals=NETS[shape].values,{tabs=false,labels=false}={}){
 const g=netGeometry(shape,vals,{tabs}),pad=tabs?6:.6,[x0,y0,x1,y1]=[g.box[0]-pad,g.box[1]-pad,g.box[2]+pad,g.box[3]+pad];
 let out=g.tabs.map(tab=>`<polygon points="${pts(tab)}" fill="#fff" stroke="${BLACK}" stroke-width=".5"/>`).join('')+g.parts.map((part,i)=>partShape(part,FACES[shape][i])).join('');
 // Folds between two faces are drawn in white; every fold touches a red, blue or black face.
 const cut=new Set(g.tabs.map(t=>pts([t[0],t[3]??t.at(-1)])));
 out+=g.strokes.filter(s=>s.fold&&s.pts&&!cut.has(pts(s.pts))&&!cut.has(pts([s.pts[1],s.pts[0]]))).map(s=>`<line x1="${f(s.pts[0][0])}" y1="${f(s.pts[0][1])}" x2="${f(s.pts[1][0])}" y2="${f(s.pts[1][1])}" stroke="#fff" stroke-width=".9" stroke-dasharray="2.6 1.7"/>`).join('');
 if(labels)out+=g.parts.map((part,i)=>room(part)<part.name.length*2.2?'':(([x,y])=>`<text x="${f(x)}" y="${f(y+1.5)}" text-anchor="middle" fill="${FACES[shape][i]===YELLOW?BLACK:'#fff'}" style="font-size:4.4px;font-weight:500">${part.name}</text>`)(centre(part))).join('');
 return{body:out,x:f(x0),y:f(y0),width:f(x1-x0),height:f(y1-y0)};
}
export const netFigureSvg=(shape,vals,options={})=>{const {body,x,y,width,height}=netFigure(shape,vals,options);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" width="${options.scale?f(width*options.scale):width}" height="${options.scale?f(height*options.scale):height}" role="img" aria-label="${NETS[shape].title} net: each face in color, fold lines dashed">${body}</svg>`};
// The folded solid seen from above and to the right, in the same colours.
export function solidFigure(shape,vals=NETS[shape].values){
 const colors=FACES[shape],yaw=({cube:-.62,prism:-.62,'triangular-prism':-.95,'hexagonal-prism':-.3,pyramid:-.7,tetrahedron:-.95,octahedron:.15})[shape]??0,pitch=.42;
 const mesh=netMesh(shape,vals),view=([x,y,z])=>{const u=x*Math.cos(yaw)+z*Math.sin(yaw),w=-x*Math.sin(yaw)+z*Math.cos(yaw);return[u,-(y*Math.cos(pitch)-w*Math.sin(pitch))]};
 let out='',all=[];
 if(mesh){
  for(const [i,[,idx]] of mesh.faces.entries()){
   const p=idx.map(k=>view(mesh.v[k])),turn=p.reduce((s,q,k)=>{const r=p[(k+1)%p.length];return s+q[0]*r[1]-r[0]*q[1]},0);
   if(turn>-1e-6)continue;
   all.push(...p);out+=`<polygon points="${pts(p)}" fill="${colors[i]}" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`;
  }
 }else{
  const [r,h]=vals,q=r*.36,H=shape==='cone'?Math.sqrt(h*h-r*r):h;
  all=[[-r,-H-(shape==='cone'?0:q)],[r,q]];
  const tx=f(r*Math.sqrt(Math.max(0,1-(q/H)**2))),ty=f(-Math.min(q,q*q/H));
  out=shape==='cone'?`<path d="M0 ${f(-H)}L${-tx} ${ty}A${r} ${f(q)} 0 1 0 ${tx} ${ty}Z" fill="${colors[0]}"/>`:`<path d="M${-r} ${-H}V0A${r} ${f(q)} 0 0 0 ${r} 0V${-H}Z" fill="${colors[0]}"/><ellipse cx="0" cy="${-H}" rx="${r}" ry="${f(q)}" fill="${colors[1]}" stroke="#fff" stroke-width="1"/>`;
 }
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x=Math.min(...xs)-.6,y=Math.min(...ys)-.6;
 return{body:out,x:f(x),y:f(y),width:f(Math.max(...xs)-x+.6),height:f(Math.max(...ys)-y+.6)};
}
export const solidFigureSvg=(shape,vals,scale=1)=>{const {body,x,y,width,height}=solidFigure(shape,vals);return`<svg class="solid" viewBox="${x} ${y} ${width} ${height}" width="${f(width*scale)}" height="${f(height*scale)}" aria-hidden="true" focusable="false">${body}</svg>`};
