const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
function draw(){
let seed=82,R=()=> (seed=seed*16807%2147483647)/2147483647
let H=640,W=H*canvas.clientWidth/canvas.clientHeight
canvas.width=W*1.6;canvas.height=1024;c.scale(1.6,1.6)
let X=W*.728,night='#0d0e19'
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(x,y,a,b,w,col=night){c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
let sky=c.createLinearGradient(0,0,0,475)
;['#191636','#4a326b','#b64776','#ff855b','#ffbc7a'].forEach((col,i)=>sky.addColorStop(i/4,col))
rect(0,0,W,H,sky)
for(let i=0;i<350;i++)rect(W*R(),300*R(),1.4,1.4,'#ffeac988')
let glow=c.createRadialGradient(X,327,65,X,327,365)
glow.addColorStop(0,'#ffb44d99');glow.addColorStop(1,'#ff743500');rect(0,0,W,H,glow)
c.save();c.beginPath();c.arc(X,327,Math.min(W*.135,148),0,7);c.clip()
rect(0,150,W,147,'#ffe6a1')
for(let i=0;i<14;i++)rect(0,297+i*14,W,13-i*.84,'#ffdf92')
c.restore()
for(let i=0;i<100;i++)rect(R()*W,180+R()*220,R()*146,1+R()*3,'#ffac951f')
for(let k=0;k<3;k++){
 let col=['#9b4865','#532d54','#211a38'][k]
 for(let x=0;x<W;){
 let b=10+R()*(18+12*k),y=420+24*k-R()*(80+70*Math.abs(Math.sin(x*.012)))
 if(k===2&&Math.abs(x-X+W*.15)<W*.065)y-=104*R()
 rect(x,y,b,525-y,col);rect(x+b*.18,y-6,b*.6,6,col)
 if(R()<.45)line(x+b/2,y,x+b/2,y-35*R(),1,col)
 if(k>0){rect(x+b-2,y,2,520-y,'#ff95874a')
 for(let a=x+4;a<x+b-3;a+=6)for(let z=y+6;z<509;z+=7)if(R()<.28)rect(a,z,3,2,R()<.6?'#ffbf8599':'#f7818766')}
 x+=b+R()*3
 }}
rect(0,506,W,145,'#261930')
for(let i=0;i<2500;i++){let x=W*R();rect(x,506+134*R(),R()*38,1.6,Math.abs(x-X)<R()*130?'#ff916479':'#ec72952e')}
function palm(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 for(let i=0;i<420;i++)line(i*i*.00024,i,(i+1)**2*.00024,i+1,6+i*.039)
 for(let d of [-1,1])for(let [slope,len] of [[-1.6,65],[-.83,120],[-.23,148],[.25,133],[.78,90],[1.68,44]]){
 len*=.78+R()*.38
 for(let i=0;i<len;i++){
 let u=i/len,h=slope*i+u*u*60
 line(d*i,h,d*(i+1),h+slope+120*u/len,5-4*u)
 let f=(14+R()*32)*Math.sin(Math.PI*u)**.65
 line(d*i,h,d*(i+f*.42),h+f,1.6)
 }}
 c.restore()
}
palm(X+W*.208,152,1.27);palm(X+W*.126,308,.76);palm(X-W*.263,340,.68)
}
draw();window.addEventListener('resize',draw)
