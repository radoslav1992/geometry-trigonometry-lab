import {RED,BLUE,YELLOW,BLACK,wedge} from './notation.mjs';
import {rad} from './math.mjs';
// The unit circle in flat shapes, shared by the home page and the unit circle tool.
//   red bar: sin θ, blue bar: cos θ, black bar: the radius, black wedge: θ
//   yellow bar: tan θ, measured on the line that touches the circle at (1, 0). It is the height of the yellow triangle.
// `r` is the radius in drawing units, `bar` the thickness of the bars, `reach` how far the figure may extend up and down.
export const ANGLES=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330];
export function circleFigure(a,{cx,cy,r,bar,rim=bar*.55,reach=r*3,ticks=false,names=0,handle=bar*1.5}){
 const f=x=>+x.toFixed(2),t=rad(a),cos=Math.cos(t),sin=Math.sin(t),undefinedTan=Math.abs(cos)<1e-6;
 const px=cx+r*cos,py=cy-r*sin,tan=undefinedTan?null:sin/cos;
 // Beyond the visible area the exact height no longer matters, but the slope of the edge does.
 const over=tan===null?0:Math.max(1,Math.abs(tan)*r/reach),tx=cx+r/over,ty=tan===null?0:cy-tan*r/over,far=over>1;
 // The names of 30° and 330° step aside for the yellow bar when it reaches them.
 const aside=s=>tan!==null&&(s===30&&tan>.4||s===330&&tan<-.4);
 let out='';
 if(tan!==null&&Math.abs(tan)>1e-6)out+=`<path d="M${cx} ${cy}L${f(tx)} ${f(ty)}${far?`L${cx+r} ${f(ty)}`:''}L${cx+r} ${cy}Z" fill="${YELLOW}"/><path d="M${cx} ${cy}L${f(tx)} ${f(ty)}" stroke="${BLACK}" stroke-width="${f(rim*.6)}" fill="none"/>`;
 out+=`<path d="M${cx-r} ${cy}H${cx+r}" stroke="${BLACK}" stroke-width="${f(Math.max(1.5,rim*.3))}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BLACK}" stroke-width="${f(rim)}"/>`;
 if(ticks)for(const s of ANGLES){
  const u=Math.cos(rad(s)),v=Math.sin(rad(s));
  out+=`<circle cx="${f(cx+r*u)}" cy="${f(cy-r*v)}" r="${f(rim*.95)}" fill="${BLACK}"/>`;
  // Every angle keeps its name. A name moves out for the handle, and over (or under) the slanted yellow edge that would cross it.
  const gap=((a-s+540)%360)-180,out1=Math.abs(gap)<=5?11:0,lean=Math.sign(v)*(((a-s+450)%180)-90);
  const crossed=tan!==null&&u>.1&&v&&!aside(s)&&lean>-10&&lean<6;
  let x=cx+(r+24+out1)*u,y=cy-(r+22+out1)*v+5,anchor=Math.abs(u)<.1?'middle':u>0?'start':'end';
  if(aside(s))x=cx+r+bar+10;
  else if(crossed){const up=Math.sign(v);x=cx+(r+26)*u-22*Math.abs(v);y=cy-(r+26)*v-up*22*u+5;anchor='middle';}
  // 0° stands on the side of the axis that the yellow bar leaves free.
  else if(!s&&tan!==null&&Math.abs(tan)>1e-6){x=cx+r+bar+10;y=tan>0?cy+20:cy-10;}
  out+=`<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" class="tick">${s}°</text>`;
 }
 // At 0°, 90°, 180° and 270° the radius lies along cos θ or sin θ: the colored bar then stands beside it, not under it.
 const besideX=(sin>=0?1:-1)*Math.max(0,bar-Math.abs(sin)*r),besideY=(cos>=0?1:-1)*Math.max(0,bar-Math.abs(cos)*r);
 if(Math.abs(cos)>1e-6)out+=`<rect x="${f(Math.min(cx,px))}" y="${f(cy-bar/2+besideX)}" width="${f(Math.abs(px-cx))}" height="${bar}" fill="${BLUE}"/>`;
 if(Math.abs(sin)>1e-6)out+=`<rect x="${f(px-bar/2+besideY)}" y="${f(Math.min(py,cy)-(sin<0?bar/2:0))}" width="${bar}" height="${f(Math.abs(py-cy)+bar/2)}" fill="${RED}"/>`;
 if(tan!==null&&Math.abs(tan)>1e-6){const h=Math.min(Math.abs(tan)*r,reach);out+=`<rect x="${cx+r}" y="${f(tan>0?cy-h:cy)}" width="${bar}" height="${f(h)}" fill="${YELLOW}" stroke="${BLACK}" stroke-width="${f(bar*.22)}"/>`;}
 out+=`<path d="M${cx} ${cy}L${f(px)} ${f(py)}" stroke="${BLACK}" stroke-width="${bar}"/>`+`<circle cx="${cx}" cy="${cy}" r="${f(bar*.72)}" fill="${BLACK}"/>`+(a>0?wedge(cx,cy,r*.26,0,a):'');
 if(names){
  const s=names,label=(x,y,text,anchor)=>`<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" class="name" style="font-size:calc(${s}px*var(--names,1))">${text}</text>`;
  // Beyond 180° the wedge of θ reaches the side of the names, so cos θ stands between it and the red bar.
  const wide=a>180?r*.26:0;
  if(Math.abs(cos)*r-wide>s*2.2)out+=label((cx+Math.sign(cos)*wide+px)/2+(cos>0&&a<180?r*.06:0),(sin>=0?cy+bar/2+s*1.05:cy-bar/2-s*.45)+besideX,'cos θ','middle');
  // In a narrow triangle sin θ stands outside, on the other side of the bar.
  const side=(cos>=0?-1:1)*(Math.abs(cos)<.6?-1:1);
  if(Math.abs(sin)>.2)out+=label(px+besideY+side*(bar/2+s*.4),cy-(py<cy?1:-1)*Math.abs(py-cy)*(Math.abs(cos)<.6?.42:.36)+s*.3,'sin θ',side<0?'end':'start');
  if(tan!==null&&Math.abs(tan)>.12){
   // tan θ stands against its bar, above or below the name of 30° or 330°.
   const half=(r+22)/2,mid=Math.min(Math.abs(tan)*r/2,reach*.55),d=ticks&&Math.abs(mid-half)<s*1.5?half+(mid>half?1:-1)*s*1.5:mid;
   out+=label(cx+r+bar+s*.5,cy-Math.sign(tan)*d+s*.3,'tan θ','start');
  }
 }
 out+=`<circle cx="${f(px)}" cy="${f(py)}" r="${f(handle)}" fill="${BLACK}" stroke="#fff" stroke-width="${f(handle*.28)}"/>`;
 return out;
}
// The sheet of the unit circle tool: the circle left of the middle, with room for the tangent on its right.
export const CIRCLE={view:'34 0 582 520',options:{cx:318,cy:260,r:212,bar:12,reach:252,ticks:true,names:22,handle:17}};
// The home page circle: the yellow tangent bar ends flush with the right edge of the drawing. 100 units = the radius.
export const HERO={view:'0 0 216 200',options:{cx:109.5,cy:100,r:100,bar:6,rim:2.6,reach:400,handle:7.6}};
