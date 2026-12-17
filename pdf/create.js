import './jspdf.umd.min.js'

const get = selector => document.querySelector(selector)
const clean = str => str.trim().replace(/[‑–—]/g,'-').replace(/\s+/g,' ')
const textOf = selector => clean(get(selector).textContent)

async function loadFont(name) {
  const response = await fetch(new URL(name+'.ttf',import.meta.url))
  if (!response.ok) throw new Error('Missing font '+name)
  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ''
  for (let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(binary)
}

async function coverImages() {
  const logo = get('.brand img')
  const alloy = get('.art img:not(.soldier)')
  const person = get('.soldier')
  await Promise.all([logo,alloy,person].map(i=>i.decode()))
  const canvas = document.createElement('canvas')
  canvas.width=canvas.height=100
  const ctx=canvas.getContext('2d')
  ctx.drawImage(logo,0,0,100,100)
  const badge=canvas.toDataURL()
  canvas.width=900
  canvas.height=795
  ctx.scale(3,3)
  ctx.fillStyle='#090c13'
  ctx.fillRect(0,0,300,265)
  const glow=ctx.createRadialGradient(150,133,0,150,133,145)
  glow.addColorStop(0,'#274582')
  glow.addColorStop(1,'#090c13')
  ctx.fillStyle=glow
  ctx.fillRect(0,0,300,265)
  ctx.strokeStyle='#405277'
  ctx.beginPath()
  ctx.ellipse(150,130,148,72,-.44,0,2*Math.PI)
  ctx.stroke()
  ctx.globalAlpha=.38
  ctx.drawImage(alloy,33,12,234,234)
  ctx.globalAlpha=1
  const width=430*person.naturalWidth/person.naturalHeight
  ctx.drawImage(person,150-width/2,20,width,430)
  const fade=ctx.createLinearGradient(0,186,0,264)
  fade.addColorStop(0,'rgba(9,12,19,0)')
  fade.addColorStop(1,'#090c13')
  ctx.fillStyle=fade
  ctx.fillRect(0,186,300,80)
  return [badge,canvas.toDataURL('image/jpeg',.93)]
}

function snapshot() {
  const groups = new Map()
  for (const [server,rank,org,term,role,leader,nick,project] of career) {
    const key=JSON.stringify([project,server])
    if (!groups.has(key)) groups.set(key,{project,server,rows:[]})
    const [a,b]=rank.split('/').map(Number)
    const ratio=b>0 ? Math.min(1,Math.max(0,a/b)) : 0
    groups.get(key).rows.push({rank,org,role,ratio,details:term+'-й срок   ·   Лидер '+leader+'   ·   '+nick})
  }
  const admin=[...document.querySelectorAll('#admin article')].map(a=>[
    a.querySelector('strong').textContent, a.querySelector('p').textContent.split(' · ')[0], clean(a.querySelector('time').textContent)
  ])
  const stats=[...document.querySelectorAll('.stats div')].map(div=>{
    const copy=div.cloneNode(true)
    const value=copy.querySelector('b')
    const number=clean(value.firstChild.textContent)
    value.remove()
    return [number,clean(copy.textContent)]
  })
  return {
    groups:[...groups.values()],admin,stats,adminLabel:textOf('#admin .heading p'),
    name:[...document.querySelectorAll('h1 span')].map(e=>clean(e.textContent)),
    label:textOf('.label').toUpperCase(),bio:textOf('.bio'),discord:textOf('#discord strong'),
    brand:textOf('.brand'),section:textOf('#career h2').replace(/\s*\d+$/,''),
    adminTitle:textOf('#admin h2'),contacts:textOf('#contacts h2')
  }
}

export async function buildPDF() {
  const data=snapshot()
  const [regular,bold,[badge,hero]]=await Promise.all([loadFont('M'),loadFont('B'),coverImages()])
  const pdf=new window.jspdf.jsPDF({unit:'pt',format:'a4',compress:true,putOnlyUsedFonts:true})
  for (const [name,bytes] of [['M',regular],['B',bold]]) {
    pdf.addFileToVFS(name+'.ttf',bytes)
    pdf.addFont(name+'.ttf',name,'normal')
  }
  const name=data.name.join(' ')
  const site='https://poberezkij.github.io/artem-dmitrich/'
  pdf.setProperties({title:name+' | '+data.brand,author:name})
  const ink='#f4f7ff',light='#abcaff',muted='#acb9cf',line='#273246',bg='#090c13',panel='#101621'
  const W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight(),L=36,R=W-L
  const box=(x,y,w,h,color,r=0)=>{
    pdf.setFillColor(color)
    if(r) pdf.roundedRect(x,y,w,h,r,r,'F')
    else pdf.rect(x,y,w,h,'F')
  }
  const rule=(y,x=L,end=R)=>box(x,y,end-x,.65,line)
  function txt(x,y,str,size=11,font='M',color=ink,width=R-x,right=false) {
    pdf.setFont(font,'normal').setFontSize(size).setTextColor(color)
    str=String(str)
    const length=pdf.getTextWidth(str)
    if(length>width) pdf.setFontSize(size*width/length)
    pdf.text(str,x,y,{align:right?'right':'left'})
  }
  const end=(y,s,size=10,color=light,width=240)=>txt(R,y,s,size,'B',color,width,true)
  const pageNumber=()=>pdf.getNumberOfPages()
  function start(title) {
    if(title!==null) pdf.addPage()
    const n=pageNumber()
    pdf.outline.add(null,title??name,{pageNumber:n})
    box(-1,-1,W+2,H+2,bg)
    pdf.addImage(badge,'PNG',L,24,23,23,'logo')
    txt(66,40,data.brand,13,'B',ink,205)
    end(40,n===1?'Discord   /   '+data.discord:name,11)
    rule(60)
    rule(790)
    txt(L,816,site.slice(8,-1),9.5,'B',light)
    pdf.link(L,796,205,30,{url:site})
    if(n>1) {
      txt(462,816,'К профилю',9.5,'B',light,90,true)
      pdf.link(385,796,85,30,{pageNumber:1})
      pdf.link(L,18,125,34,{pageNumber:1})
    }
  }
  start(null)
  pdf.addImage(hero,'JPEG',W-300,61,300,265)
  txt(L,103,data.label,10,'B',light,250)
  data.name.forEach((s,i)=>txt(L-2,165+i*55,s,58,'B',i?light:ink,253))
  let size=11.3,lines
  do {
    pdf.setFont('M','normal').setFontSize(size)
    lines=pdf.splitTextToSize(data.bio,261)
    if(lines.length*size*1.35<=77) break
    size-=.25
  } while(size>8)
  const longBio=lines.length*size*1.35>77
  if(longBio) lines=[...lines.slice(0,4),'Продолжение на стр. 2']
  lines.forEach((s,i)=>txt(L,251+i*size*1.35,s,size,'M','#d2dbed',265))
  rule(326)
  data.stats.forEach(([v,s],i)=>{
    const x=[L,184,300,405][i],w=[123,91,80,154][i]
    if(i)box(x-19,345,.65,44,line)
    txt(x,366,v,24,'B',i?ink:light,w)
    txt(x,385,s,10,'M',muted,w)
  })
  rule(405)
  let y=405
  function newPage(title) { start(title);y=63 }
  if(longBio){
    newPage('Профиль')
    for(const s of pdf.setFont('M','normal').setFontSize(12).splitTextToSize(data.bio,R-L)) {
      if(y>749)newPage('Профиль')
      txt(L,y+=19,s,12)
    }
    y+=12
  }
  const projects=[...new Set(data.groups.map(g=>g.project))]
  const index=[]
  for(const [i,g] of data.groups.entries()){
    if(y+(i===0?102:46)>780)newPage(data.section)
    if(i===0 || y===63){
      txt(L,y+39,data.section,21,'B',ink,300)
      if(projects.length===1)end(y+38,projects[0],10,light,192)
      y+=56
    }
    box(L,y,R-L,45,panel,6)
    const best=g.rows.reduce((a,b)=>parseInt(a.rank,10)>parseInt(b.rank,10)?a:b)
    txt(L+15,y+28,projects.length===1?g.server:g.project+' / '+g.server,12,'B',ink,115)
    txt(174,y+28,best.role,10.5,'M','#c7d2e6',292)
    index.push({page:pageNumber(),y,g})
    y+=46
  }
  for(const [i,[role,lvl,date]] of data.admin.entries()){
    if(y+(i===0?94:32)>780)newPage(data.adminTitle)
    if(i===0 || y===63){
      txt(L,y+41,data.adminTitle,21,'B',ink,267)
      end(y+40,data.adminLabel)
      y+=52
    }
    txt(L,y+21,role,11,'B',ink,200)
    txt(248,y+21,lvl,10.5,'M',muted,110)
    txt(R,y+21,date,10.5,'M',ink,186,true)
    if(i+1<data.admin.length)rule(y+31)
    y+=31
  }
  let number=0,previous
  for(const g of data.groups){
    for(let offset=0;offset<g.rows.length;){
      const available=Math.floor((778-y-80)/70)
      if(!previous || previous!==g.project || available<Math.min(3,g.rows.length-offset)) {
        newPage(g.project+' / '+g.server+' / '+(offset+1))
        txt(L,87,g.project+'    /    '+data.section.toUpperCase(),9,'B',light)
      }
      previous=g.project
      g.first??=pageNumber()
      g.last=pageNumber()
      const count=Math.min(g.rows.length-offset,Math.floor((778-y-80)/70))
      txt(L,y+59,g.server,28,'B',ink,290)
      end(y+57,'Назначения '+(offset+1)+'-'+(offset+count)+' из '+g.rows.length,10,muted,215)
      y+=80
      box(L,y,R-L,count*70,panel,12)
      for(const row of g.rows.slice(offset,offset+count)){
        if(y>143)rule(y,L+15,R-15)
        txt(52,y+38,String(++number).padStart(2,'0'),10,'B','#8394b2',26)
        txt(84,y+18,row.org,9.7,'B',light,390)
        txt(84,y+38,row.role,12.6,'B',ink,390)
        txt(84,y+55,row.details,9.7,'M',muted,390)
        txt(R-17,y+34,row.rank,12,'B',ink,56,true)
        box(R-65,y+43,48,3,'#33415b',1.5)
        box(R-65,y+43,48*row.ratio,3,'#90b8ff',1.5)
        y+=70
      }
      offset+=count
    }
  }
  if(y<=670){
    rule(678)
    txt(L,718,data.contacts,19,'B')
    txt(L,750,'Discord   /   '+data.discord,11,'B',ink,315)
    end(750,'Открыть портфолио',11)
    pdf.link(410,729,150,35,{url:site})
  }
  for(const {page,y,g} of index){
    pdf.setPage(page)
    txt(R-15,y+28,'стр. '+g.first+(g.last===g.first?'':'-'+g.last),10,'B',light,70,true)
    pdf.link(L,y,R-L,45,{pageNumber:g.first})
  }
  for(let i=1;i<=pageNumber();i++){
    pdf.setPage(i)
    end(816,String(i).padStart(2,'0')+'   /   '+String(pageNumber()).padStart(2,'0'),10,muted)
  }
  return pdf
}
