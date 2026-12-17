const tabs = document.querySelector('#tabs')
const filter = document.querySelector('select')
const list = document.querySelector('#rows')
const distinct = (rows, col) => [...new Set(rows.map(row => row[col]))]
const servers = distinct(career, 0)
const params = new URLSearchParams(location.search)
let server = servers.includes(params.get('server')) ? params.get('server') : ''
const total = career.length
document.querySelector('#total').textContent = total
document.querySelector('#servers').textContent = servers.length
document.querySelector('#noun').textContent = total%100>=11 && total%100<=14 ? 'назначений' : total%10===1 ? 'назначение' : [2,3,4].includes(total%10) ? 'назначения' : 'назначений'

function element(parent, tag, text='', cls='') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  parent.append(node)
  return node
}
const subset = name => career.filter(row => !name || row[0]===name)
for (const name of ['', ...servers]) {
  const button = element(tabs,'button',name || 'Все')
  element(button,'span',subset(name).length)
  button.onclick = () => { server = name; update(filter.value); sync() }
}
function update(org) {
  Array.from(tabs.children).forEach((button,i)=>button.setAttribute('aria-pressed', ['',...servers][i]===server))
  const orgs = distinct(subset(server),2).sort()
  filter.replaceChildren(new Option('Все фракции',''),...orgs.map(o=>new Option(o,o)))
  if(orgs.includes(org)) filter.value=org
  render()
}
function sync() {
  const url = new URL(location.href)
  for(const [key,val] of [['server',server],['org',filter.value]]) {
    if(val) url.searchParams.set(key,val)
    else url.searchParams.delete(key)
  }
  url.hash='career'
  if(location.protocol!=='file:') history.replaceState(null,'',url)
}
const icons = {
  'National Guard':'M20 6 24 15 34 16 26 23 28 33 20 28 12 33 14 23 6 16 16 15Z',
  Government:'M5 15 20 6 35 15ZM8 17h4v11H8zm10 0h4v11h-4zm10 0h4v11h-4zM5 30h30v3H5Z',
  EMS:'M16 8h8v9h9v8h-9v9h-8v-9H7v-8h9Z',
  LSSD:'M20 6 33 28H7ZM20 36 7 14H33Z',
  LSPD:'M8 10 20 14 32 10V23L20 34 8 23Z',
  'Federal Investigation Bureau':'M6 10H34L29 16H11ZM12 19H28L20 33Z',
  'Мексиканская Мафия':'M20 6 31 20 20 35 9 20Z',
  'Армянская Мафия':'M7 11 15 17 20 8 25 17 33 11 30 29H10Z'
}
function render(){
  list.replaceChildren()
  for(const [place,rank,org,n,role,leader,nick] of subset(server)){
    if(filter.value && filter.value!==org) continue
    const card=element(list,'article')
    const badge=element(card,'div','','insignia')
    badge.setAttribute('aria-hidden','true')
    badge.innerHTML='<svg viewBox="0 0 40 44" fill="currentColor"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M2 2H38V22Q38 33 20 42Q2 33 2 22Z"/><path d="'+(icons[org]||icons.LSPD)+'"/></svg>'
    const info=element(card,'div')
    element(card,'div',org+' · '+place,'org')
    element(info,'strong',role)
    element(info,'p',n+'-й срок · Лидер — '+leader)
    element(info,'p',nick,'nick')
    const grade=element(card,'div',rank,'rank'); grade.setAttribute('aria-label','Ранг '+rank)
    const [x,y]=rank.split('/')
    element(element(grade,'span','','bar'),'i').style.width=100*x/y+'%'
  }
}
filter.onchange=()=>{render();sync()}
update(params.get('org'))
document.querySelector('.focus').onclick = event => {
  event.preventDefault()
  server=''
  update('National Guard')
  sync()
  document.querySelector('#career').scrollIntoView()
}

let timer
document.querySelector('#copy').onclick=async function(){
  const url = new URL(location.href)
  url.hash='career'
  const label=this.querySelector('span')
  try {
    await navigator.clipboard.writeText(url.href)
    label.textContent='Ссылка скопирована'
    clearTimeout(timer)
    timer=setTimeout(()=>label.textContent='Скопировать ссылку',2200)
  } catch {
    window.prompt('Скопируйте ссылку',url.href)
  }
}
