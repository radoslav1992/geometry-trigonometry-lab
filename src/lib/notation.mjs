// The colour code of the site, after Oliver Byrne's 1847 Euclid: colour is the notation.
//   red    = sine, opposite, height, the y direction, side a and angle A
//   blue   = cosine, adjacent, width or base, the x direction, side b and angle B
//   yellow = tangent, always outlined in black; as a filled area, the figure being measured
//   black  = radius, hypotenuse, side c and angle C, the angle θ
// Every drawing, slider, result row and formula takes its colours and small shapes from this file.
export const RED='#D3271D',BLUE='#14508F',YELLOW='#F6B91A',BLACK='#000',QUIET='#E9E9E9',MUTED='#595959';
const n=x=>+x.toFixed(2);
// A filled angle: the sector between two directions (degrees, counterclockwise) with its corner at (x, y).
export const wedge=(x,y,r,from,to,fill=BLACK,extra='')=>{
 if(to-from>=360)return`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
 const p=t=>`${n(x+r*Math.cos(t*Math.PI/180))} ${n(y-r*Math.sin(t*Math.PI/180))}`;
 return`<path d="M${n(x)} ${n(y)}L${p(from)}A${n(r)} ${n(r)} 0 ${to-from>180?1:0} 0 ${p(to)}Z" fill="${fill}" ${extra}/>`;
};
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const line=`stroke="${BLACK}" stroke-width="1.6"`;
// Inline shapes: [width, drawing], all 20 units high, standing on the baseline of the text.
const square=(side,fill)=>[side,rect(0,20-side,side,side,fill)];
const SHAPES={
 sin:[5.5,rect(0,1,5.5,19,RED)],
 cos:[19,rect(0,8,19,5.5,BLUE)],
 tan:[7,rect(.8,1.8,5.4,17.4,YELLOW,line)],
 rad:[17,`<path d="M0 17.6L13 0L17 2.8L4.2 20Z" fill="${BLACK}"/>`],
 theta:[18.5,wedge(0,20,18.5,0,50)],
 A:[18.5,wedge(0,20,18.5,0,50,RED)],
 B:[18.5,wedge(18.5,20,18.5,130,180,BLUE)],
 C:[16,wedge(8,1,18.5,244,296)],
 full:[20,`<circle cx="10" cy="10" r="10" fill="${BLACK}"/>`],
 half:[20,wedge(10,15,10,0,180)],
 arc:[17,`<path d="M15.5 19.5A17 17 0 0 0 1 2.5" fill="none" stroke="${BLACK}" stroke-width="3.4"/>`],
 sector:[18.5,wedge(1,19,16.8,0,65,YELLOW,line)],
 disc:[20,`<circle cx="10" cy="10" r="9.2" fill="${YELLOW}" ${line}/>`],
 trapezoid:[26,`<path d="M.9 19.2L6 4.6H18L25.1 19.2Z" fill="${YELLOW}" ${line}/>`],
 area:[22,`<path d="M1.4 19.2L8.5 2L20.6 19.2Z" fill="${YELLOW}" ${line} stroke-linejoin="miter"/>`],
 rectangle:[26,rect(.8,3.8,24.4,15.4,YELLOW,line)],
 cylinder:[17,`<path d="M.8 4.5V16C.8 20 16.2 20 16.2 16V4.5" fill="${YELLOW}" ${line}/><ellipse cx="8.5" cy="4.5" rx="7.7" ry="3" fill="#fff" ${line}/>`],
 hexagon:[22,`<path d="M6 1.2H16L21.2 10.6L16 20H6L.8 10.6Z" fill="${YELLOW}" ${line}/>`],
 sin2:square(14,RED),cos2:square(14,BLUE),one2:square(17,BLACK),
};
SHAPES.a=SHAPES.sin;SHAPES.b=SHAPES.cos;SHAPES.c=SHAPES.rad;SHAPES.x=SHAPES.cos;SHAPES.y=SHAPES.sin;
// One small shape for running text. It repeats the word next to it, so it is hidden from screen readers.
export const glyph=(name,scale=1)=>{
 const [w,body]=Array.isArray(name)?name:SHAPES[name];
 return`<svg class="glyph" viewBox="0 0 ${n(w)} 20" width="${n(w*scale)}" height="${20*scale}" style="width:${n(w/20)}em;height:1em" aria-hidden="true" focusable="false">${body}</svg>`;
};
// A square drawn on a side of the given length; squares in one formula share one scale.
export const squareOn=(side,length,longest)=>glyph(square(20*length/longest,{a:RED,b:BLUE,c:BLACK}[side]));
// A formula written with shapes. Tokens: $name = a shape, $a/$b or $a/sin$A = a fraction, $a²6:8 = a square on side a
// of length 6 when the longest side in the formula is 8; anything else is text.
export function picture(source){
 const shape=token=>{const sq=token.match(/^\$([abc])²([\d.]+):([\d.]+)$/);return sq?squareOn(sq[1],+sq[2],+sq[3]):glyph(token.slice(1))};
 return source.split(' ').map(token=>/^\$\w+\/(sin)?\$\w+$/.test(token)?`<span class="over">${token.split('/').map(t=>t.startsWith('sin')?`<span class="beside">sin ${shape(t.slice(3))}</span>`:`<span>${shape(t)}</span>`).join('')}</span>`:token.startsWith('$')?shape(token):`<span>${token}</span>`).join('');
}
const escape=text=>String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ink={r:'red',b:'blue',k:'black'};
// Which letters take a colour in each kind of formula.
const LETTERS={
 sides:{a:'r',b:'b',c:'k',A:'r',B:'b',C:'k'},
 lengths:{a:'r',b:'b',c:'k'},
 xy:{x:'b',y:'r',k:''},
 measures:{w:'b',b:'b',a:'b',h:'r',r:'k',d:'k','ℓ':'k'},
};
// Colours the letters of a formula without changing its text. Runs such as "2ab" or "wh" colour letter by letter;
// words (cos, area, …) are left alone. `trig` puts the matching shape in front of the name of the ratio or side.
export function notate(text,mode){
 // Three plain sides a, b, c take the colours of a triangle, also among the area formulas.
 if(mode==='measures'&&/a \+ b \+ c$|s − a/.test(text))mode='lengths';
 const safe=escape(text);
 if(mode==='trig')return safe.replace(/\b(sin|sine|opposite|cos|cosine|adjacent|tan|tangent|hypotenuse)\b/gi,word=>`<span class="named">${glyph(/^(sin|opp)/i.test(word)?'sin':/^(cos|adj)/i.test(word)?'cos':/^tan/i.test(word)?'tan':'rad')}${word}</span>`);
 const map=LETTERS[mode];if(!map)return safe;
 return safe.replace(/&\w+;|[xy][₁₂₃]|[A-Za-zℓ]+/g,word=>/[₁₂₃]$/.test(word)&&map[word[0]]?`<b class="${ink[map[word[0]]]}">${word}</b>`:word[0]!=='&'&&word.length<=3&&[...word].every(ch=>ch in map)?[...word].map(ch=>map[ch]===''?ch:`<b class="${ink[map[ch]]}">${ch}</b>`).join(''):word);
}
// The shape that stands for a labelled input or result, or nothing when the label is not part of the code.
export function shapeFor(label){
 const key=label.toLowerCase();
 if(/^(leg a|side a|known leg a)\b/.test(key))return'a';
 if(/^(leg b|side b|known leg b)\b/.test(key))return'b';
 if(/^(side c|hypotenuse)\b/.test(key))return'c';
 if(/^angle a\b/.test(key))return'A';
 if(/^angle b\b/.test(key))return'B';
 if(/angle c\b/.test(key))return'C';
 if(/^(width|base|parallel side|horizontal|phase shift)/.test(key)||/· x$/.test(key))return'cos';
 if(/^(height|perpendicular height|vertical|amplitude)/.test(key)||/· y$/.test(key))return'sin';
 if(/^(radius|slant|depth)/.test(key))return'rad';
 if(/angle(?!s| type)|θ/.test(key))return'theta';
 return null;
}
// One line of results: the label with its shape, then the value, with a true minus sign.
const minus=value=>String(value).replace(/(^|[\s(,=≈[>])-(?=[\d.])/g,'$1−');
export const resultRow=(label,value,shape=shapeFor(label))=>`<div class="row"><span>${shape?glyph(shape):''}${label}</span><strong>${minus(value)}</strong></div>`;
// A labelled number field for the calculators.
export const fieldLabel=label=>{const shape=shapeFor(label);return`<span class="field-name">${shape?glyph(shape):''}${label}</span>`};
// sin² θ + cos² θ = 1 as squares: red and blue change size, and together they always cover the black one.
export const trigSquares=(sin,cos)=>[square(20*Math.abs(sin),RED),'+',square(20*Math.abs(cos),BLUE),'=',square(20,BLACK)].map(part=>Array.isArray(part)?(part[0]<.2?'<span>0</span>':glyph(part)):`<span>${part}</span>`).join('');
