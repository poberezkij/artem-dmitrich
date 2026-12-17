const tabs = document.querySelector('#tabs')
const filter = document.querySelector('.picker select')
const list = document.querySelector('#rows')
const distinct = (rows, col) => [...new Set(rows.map(row => row[col]))]
const projects = document.querySelector('#projects')
const names = distinct(career,7)
if(names.length>1) projects.add(new Option('Все проекты',''))
for(const name of names) projects.add(new Option(name,name))
projects.disabled=names.length===1
let servers=[]
const params = new URLSearchParams(location.search)
let server = ''
const search = document.querySelector('input')
search.value = params.get('q') || ''
const empty = document.querySelector('#empty')
const total = career.length
document.querySelector('#total').textContent = total
document.querySelector('#orgs').textContent = distinct(career,2).length
function plural(n, one, few, many) {
  return n%100>=11 && n%100<=14 ? many : n%10===1 ? one : [2,3,4].includes(n%10) ? few : many
}
document.querySelector('#noun').textContent = plural(total,'назначение','назначения','назначений')
document.querySelector('#orgNoun').textContent = plural(distinct(career,2).length,'фракция','фракции','фракций')

function element(parent, tag, text='', cls='') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  parent.append(node)
  return node
}
const subset = name => career.filter(row => (!projects.value || row[7]===projects.value) && (!name || row[0]===name))
function setProject(project,place){
  projects.value=names.includes(project)?project:projects.options[0].value
  servers=distinct(subset(''),0)
  server=servers.includes(place)?place:''
  document.querySelector('#places').textContent=servers.join(', ')
  tabs.replaceChildren()
  for (const name of ['', ...servers]) {
    const button = element(tabs,'button',name || 'Все')
    element(button,'span',subset(name).length)
    button.onclick = () => { server = name; update(filter.value); sync() }
  }
}
setProject(params.get("project"),params.get("server"))
projects.onchange=()=>{setProject(projects.value);update(filter.value);sync()}
function update(org) {
  const orgs = distinct(subset(server),2).sort()
  filter.replaceChildren(new Option('Все фракции',''),...orgs.map(o=>new Option(o,o)))
  if(orgs.includes(org)) filter.value=org
  render()
}
function shareURL() {
  const url = new URL(location.href)
  for(const [key,val] of [['project',names.length>1?projects.value:''],['server',server],['org',filter.value],['q',search.value.trim()]]) {
    if(val) url.searchParams.set(key,val)
    else url.searchParams.delete(key)
  }
  url.hash='career'
  return url
}
function sync(){
  const url=shareURL()
  if(location.protocol!=='file:') history.replaceState(null,'',url)
}
const symbols = {
  all:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  plane:'<path d="M12 1c1.4 0 1.7 3.8 2.2 9l7 5v2.3l-7.5-1.6-.4 3.8 2.9 2.2V23L12 22l-4.2 1v-1.3l2.9-2.2-.4-3.8-7.5 1.6V15l7-5C10.3 4.8 10.6 1 12 1"/>',
  shield:'<path fill-rule="evenodd" d="M12 1q4 3.5 9 4v6q0 8-9 12-9-4-9-12V5q5-.5 9-4m0 4.6-1.5 4.2H6l3.7 2.7-1.4 4.4 3.7-2.7 3.7 2.7-1.4-4.4L18 9.8h-4.5Z"/>',
  medic:'<path stroke="currentColor" stroke-width="5" d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11"/>',
  bureau:'<path d="M5 2h15v4.5H10v4h8V15h-8v7H5Z"/>',
  flag:'<path d="M3 2h2v20H3zm3 1q4 2 8 0t7 0v3q-3-2-7 0T6 6zm0 5q4 2 8 0t7 0v3q-3-2-7 0t-8 0zm0 5q4 2 8 0t7 0v3q-3-2-7 0t-8 0z"/>',
  group:'<circle cx="12" cy="8" r="3.6"/><circle cx="4.7" cy="6" r="2.7"/><circle cx="19.3" cy="6" r="2.7"/><path d="M6 21v-2a6 6 0 0 1 12 0v2zm-5-5v-2q0-5 5-4l1.5 2Q5 13 4.6 16zm22 0v-2q0-5-5-4l-1.5 2q2.5 1 2.9 4z"/>'
}
const marks={
  'National Guard':['plane','#426752'],Government:['flag','#4555a0'],
  EMS:['medic','#b43c55'],LSPD:['shield','#245fba'],LSSD:['shield','#936420'],
  'Federal Investigation Bureau':['bureau','#343e52'],
  'Мексиканская Мафия':['group','#19786c'],'Армянская Мафия':['group','#865198']
}
function mark(org){
  const [name,color]=marks[org]||['all','#516073']
  return '<span class="mark" aria-hidden="true" style="color:'+color+'"><svg viewBox="0 0 24 24">'+symbols[name]+'</svg></span>'
}
const trigger=document.querySelector('#trigger'), menu=document.querySelector('#choices')
function refresh(){
  trigger.innerHTML=mark(filter.value)+'<span>'+(filter.value||'Все фракции')+'</span><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>'
  menu.replaceChildren()
  for(const opt of filter.options){
    const row=element(menu,'button')
    row.type='button'
    row.setAttribute('role','option')
    row.setAttribute('aria-selected',opt.selected)
    row.tabIndex=opt.selected?0:-1
    row.innerHTML=mark(opt.value)
    element(row,'span',opt.text)
    element(row,'small',subset(server).filter(r=>!opt.value||r[2]===opt.value).length)
    row.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>')
    row.onclick=()=>{closeMenu();filter.value=opt.value;filter.onchange();trigger.focus({preventScroll:true})}
  }
}
function closeMenu(){
  menu.hidden=true
  trigger.setAttribute('aria-expanded','false')
}
function positionMenu(){
  if(menu.hidden)return
  const r=trigger.getBoundingClientRect(), below=innerHeight-r.bottom-20, above=r.top-86
  const up=below<390 && above>below
  menu.style.maxHeight=Math.max(128,up?above:below)+'px'
  menu.classList.toggle('up',up)
}
function openMenu(){
  menu.hidden=false
  trigger.setAttribute('aria-expanded','true')
  positionMenu()
  const current=menu.querySelector('[aria-selected=true]')
  current.focus({preventScroll:true})
  menu.scrollTop=Math.max(0,current.offsetTop-menu.clientHeight/2)
}
trigger.onclick=()=>menu.hidden?openMenu():closeMenu()
trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openMenu()}}
menu.onkeydown=e=>{
  const rows=[...menu.children],i=rows.indexOf(document.activeElement)
  if(e.key==='Escape'){closeMenu();trigger.focus();return}
  const index={ArrowDown:(i+1)%rows.length,ArrowUp:(i+rows.length-1)%rows.length,Home:0,End:rows.length-1}[e.key]
  if(index!==undefined){e.preventDefault();rows[i].tabIndex=-1;rows[index].tabIndex=0;rows[index].focus()}
}
for(const type of ['pointerdown','focusin']) document.addEventListener(type,e=>{if(!e.target.closest('.picker'))closeMenu()})
window.addEventListener('resize',positionMenu)
window.addEventListener('scroll',positionMenu,{passive:true})
function render(){
  refresh()
  list.replaceChildren()
  const terms=search.value.toLowerCase().trim().split(/\s+/)
  const matches=row=>terms.every(word=>row.join(' ').toLowerCase().includes(word))
  const filtered=subset('').filter(row=>(!filter.value || row[2]===filter.value) && matches(row))
  ;[...tabs.children].forEach((button,i)=>{
    const place=['',...servers][i]
    button.setAttribute('aria-pressed',place===server)
    const count=filtered.filter(row=>!place||row[0]===place).length
    button.querySelector('span').textContent=count
    button.disabled=!!place && !count && place!==server
  })
  for(const [place,rank,org,n,role,leader,nick,project] of filtered){
    if(server && server!==place) continue
    const card=element(list,'article')
    card.style.animationDelay=Math.min(list.childElementCount-1,7)*32+'ms'
    card.insertAdjacentHTML('beforeend',mark(org))
    const info=element(card,'div')
    element(card,'div',org+' · '+place+(projects.value?'':' · '+project),'org')
    element(info,'strong',role)
    element(info,'p',n+'-й срок · Лидер — '+leader)
    element(info,'p',nick,'nick')
    const grade=element(card,'div',rank,'rank'); grade.setAttribute('aria-label','Ранг '+rank)
    const [x,y]=rank.split('/')
    element(element(grade,'span','','bar'),'i').style.width=100*x/y+'%'
  }
  document.querySelector('#count').textContent=list.childElementCount
  empty.hidden=!!list.childElementCount
}
empty.querySelector('button').onclick=()=>{
  search.value=''
  setProject('')
  update('')
  sync()
  search.focus()
}
search.oninput=()=>{render();sync()}
window.addEventListener('popstate',()=>{
  if(location.protocol==='file:')return
  const state=new URLSearchParams(location.search)
  setProject(state.get('project'),state.get('server'))
  search.value=state.get('q')||''
  update(state.get('org'))
})
filter.onchange=()=>{update(filter.value);sync()}
update(params.get('org'))
let timer
document.querySelector('#copy').onclick=async function(){
  const url = shareURL()
  const label=this.querySelector('span')
  try {
    await navigator.clipboard.writeText(url.href)
    this.classList.add('done')
    label.textContent='Ссылка скопирована'
    clearTimeout(timer)
    timer=setTimeout(()=>{this.classList.remove('done');label.textContent='Скопировать ссылку'},2200)
  } catch {
    window.prompt('Скопируйте ссылку',url.href)
  }
}
