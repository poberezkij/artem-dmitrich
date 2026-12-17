;(()=>{
const art=document.querySelector('.art'),poster=art.querySelector('img')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
if(!gl)return
const program=gl.createProgram()
function shader(type,src){
  const s=gl.createShader(type)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`
attribute vec3 p,n;
uniform vec2 tilt;
uniform float time;
varying vec3 normal;
varying float depth;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 turn(vec3 v){
  v.xy=rot(time*.145)*v.xy;
  v.yz=rot(.29*sin(time*.45)+tilt.y)*v.yz;
  v.xz=rot(.25*sin(time*.36)+tilt.x)*v.xz;
  return v;
}
void main(){
  vec3 v=turn(p);
  normal=turn(n);
  depth=v.z;
  gl_Position=vec4(v.x,-v.y,-v.z,1.);
}`)
shader(gl.FRAGMENT_SHADER,`
precision highp float;
varying vec3 normal;
varying float depth;
uniform float time;
void main(){
 vec3 r=reflect(vec3(0.,0.,-1.),normalize(normal));
 float v=.5+.46*dot(r,vec3(.38,-.83,.32))+.025*sin(8.*r.x+3.*r.z+time*.6);
 vec3 steel=vec3(.20,.39,.90),dark=vec3(.016,.033,.12),ice=vec3(.87,.97,1.);
 vec3 c=mix(dark,ice,smoothstep(.02,.31,v));
 c=mix(c,dark,smoothstep(.29,.49,v));
 c=mix(c,ice,smoothstep(.486,.512,v));
 c=mix(c,steel,smoothstep(.53,.76,v));
 c=mix(c,dark,smoothstep(.7,.82,v));
 c=mix(c,ice,smoothstep(.8,.838,v));
 c=mix(c,vec3(.51,.6,.72),smoothstep(.93,1.,v));
 c+=vec3(.09,.34,.95)*pow(1.-abs(normal.z),2.);
 c+=vec3(.19,.07,.45)*smoothstep(.45,1.,r.x);
 float light=.89+.29*depth+.085*r.z;
 vec2 spot=r.xy+vec2(.36+.2*sin(time*.54),.64);
 gl_FragColor=vec4(c*light+.38*exp(-16.*dot(spot,spot)),1.);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
gl.useProgram(program)
const {sin,cos,hypot,PI}=Math,steps=360,sides=48,tau=2*PI
function point(t){
  const r=445+156*cos(3*t),a=2*t+.45
  return [r*cos(a),r*sin(a),230*sin(3*t)]
}
const norm=v=>v.map(x=>x/hypot(...v))
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const vertices=[],indices=[]
for(let i=0;i<steps;i++){
 const t=tau*i/steps,center=point(t),before=point(t-.001)
 const dir=norm(point(t+.001).map((x,k)=>x-before[k]))
 const u=norm(cross(dir,[0,0,1])),v=cross(dir,u),radius=143+24*sin(3*t+.6)
 for(let j=0;j<sides;j++){
   const a=tau*j/sides,n=u.map((x,k)=>x*cos(a)+v[k]*sin(a))
   vertices.push(...center.map((x,k)=>(x+radius*n[k])/800),...n)
   const next=(i+1)%steps*sides,b=(j+1)%sides
   indices.push(i*sides+j,next+j,next+b,i*sides+j,next+b,i*sides+b)
 }
}
function buffer(type,data){
 gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)
}
buffer(gl.ARRAY_BUFFER,new Float32Array(vertices))
buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices))
for(const [attr,offset] of [['p',0],['n',12]]){
 const loc=gl.getAttribLocation(program,attr)
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset)
}
const time=gl.getUniformLocation(program,'time')
const tilt=gl.getUniformLocation(program,'tilt')
let x=0,y=0,tx=0,ty=0
art.parentElement.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 const rect=art.getBoundingClientRect()
 tx=.42*Math.tanh((e.clientX-rect.left)/rect.width*2-1)
 ty=.35*((e.clientY-rect.top)/rect.height*2-1)
})
art.parentElement.addEventListener('pointerleave',()=>{tx=ty=0})
gl.enable(gl.DEPTH_TEST)
art.append(canvas)
function resize(){
 const side=Math.min(1152,Math.round(canvas.clientWidth*Math.min(Math.max(1.5,devicePixelRatio),2)))
 canvas.width=canvas.height=side
 gl.viewport(0,0,side,side);if(paused && !reduced.matches){poster.hidden=true;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)}
}

let visible=false,last=0,elapsed=0,id,paused=false
const toggle=document.createElement('button')
toggle.className='pause'
function label(){
 toggle.setAttribute('aria-label',paused?'Продолжить вращение':'Приостановить вращение')
 toggle.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="'+(paused?'M7 4L20 12 7 20Z':'M6 4h4v16H6zM14 4h4v16h-4z')+'"/></svg>'
}
toggle.onclick=()=>{paused=!paused;label();update()}
label()
art.append(toggle);resize();new ResizeObserver(resize).observe(art)
function frame(now){
 if(now-last>30){
   elapsed+=Math.min(now-last,80)*.001;last=now
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   x+=(tx-x)*.12
   y+=(ty-y)*.12
   gl.uniform2f(tilt,x,y)
   gl.uniform1f(time,elapsed)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   poster.hidden=true
 }
 id=requestAnimationFrame(frame)
}
function update(){
 cancelAnimationFrame(id)
 if(reduced.matches||gl.isContextLost()){poster.hidden=false;canvas.style.visibility='hidden';return}
 canvas.style.visibility='visible'
 if(paused)resize()
 if(visible&&!document.hidden&&!paused)id=requestAnimationFrame(frame)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(art)
document.addEventListener('visibilitychange',update)
reduced.addEventListener('change',update)
canvas.addEventListener('webglcontextlost',update)
})()


