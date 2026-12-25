'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const on=(selector,event,fn)=>all(selector).forEach(el=>el.addEventListener(event,fn))
const menu=$('#menu'),toggle=$('#toggle')
function showMenu(open){
 menu.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'收起导航菜单':'打开导航菜单')
 toggle.textContent=open?'×':'☰'
}
toggle.onclick=()=>{const open=!menu.classList.contains('open');showMenu(open);if(open)menu.querySelector('a').focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){showMenu(false);toggle.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('nav'))showMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('nav'))showMenu(false)})
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('enter');io.unobserve(target)}
 }))
 all('section').filter(x=>x.getBoundingClientRect().top>innerHeight).forEach(x=>io.observe(x))
}
let timer
on('[data-copy]','click',async e=>{
 const el=document.getElementById(e.currentTarget.dataset.copy),s=el.value||el.textContent,toast=$('#toast')
 try{await navigator.clipboard.writeText(s);toast.textContent='已复制到剪贴板'}
 catch{const range=document.createRange();range.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(range);if(el.select)el.select()
 toast.textContent='已选中内容，请使用系统复制功能'}
 toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3000)
})
const params=new URLSearchParams(location.search)
const choose=(el,key,fallback)=>{const n=Number(params.get(key));el.selectedIndex=params.has(key)&&Number.isInteger(n)&&n>=0&&n<el.options.length?n:fallback}
if($('#phone')){
 const phone=$('#phone'),qty=$('#qty'),color=$('#color')
 choose(phone,'phone',0)
 function quote(){
  const n=Number(qty.value),money=v=>'$'+(v*n).toLocaleString('en-US')
  $('.shell').style.setProperty('--shell',['#25262a','#f5f5f3','#acafb5','#ad2937'][color.selectedIndex])
  $('.shell').style.color=[1,2].includes(color.selectedIndex)?'#222':'white'
  $('#colorName').textContent=color.value+' · 外壳配色示意'
  $('#quote').textContent=`询价意向　${phone.value} · ${color.value} · ${n} 台\n估算总价　${money(699)} – ${money(1099)}\n请确认实际配置、币种和交付时间。`
 }
 on('select','change',quote);quote()
}
function filter(nodes,predicate){
 let count=0
 nodes.forEach(x=>{x.hidden=!predicate(x);if(!x.hidden)count++})
 $('#count').textContent=count?'找到 '+count+' 项':'没有匹配项，请清空筛选条件或更换关键词。'
}
const norm=s=>s.toLowerCase().replace(/\s+/g,'')
if($('#brand')){
 const update=()=>filter(all('#models .row'),row=>{
  const name=row.querySelector('h3').textContent
  return (!$('#brand').selectedIndex||name.startsWith($('#brand').value))&&norm(name).includes(norm($('#modelQuery').value))
 })
 on('#brand','change',update);on('#modelQuery','input',update);update()
}
if($('#left')){
 const rows=[
 ['校园卡终端','刷卡识别与日常联络','定制安卓终端','确认校内读卡环境','$699 – $1,099','原站商店'],
 ['奚仲通客户端','查看通知、参与讨论','个人移动设备','核对内测版本','原站未注明','下载中心'],
 ['API 接入','咨询应用集成','开发项目','申请正式文档和授权','暂无公开定价','邮件申请'],
 ...['一加 5T','三星 S9','LG V30','红米 10A','红米 9A'].map(n=>[n,'校园卡适配机型',n.split(' ')[0]+' · '+n.split(' ')[1],'原站已列出，版本需确认','未公布单机型价格','原站商店'])
 ]
 const l=$('#left'),r=$('#right')
 for(const el of [l,r])rows.forEach(row=>el.add(new Option(row[0])))
 choose(l,'left',0);r.selectedIndex=l.selectedIndex>=3?(l.selectedIndex===3?4:3):1
 function compare(){
  const x=rows[l.selectedIndex],y=rows[r.selectedIndex],m=$('#matrix');m.replaceChildren()
  if(x===y){m.textContent='两边选中了同一项，请更换其中一个选项。';return}
  ;['名称','适用场景','载体或机型','接入条件','参考价格','获取方式'].forEach((k,i)=>{
   if($('#diff').checked&&x[i]===y[i])return
   const d=document.createElement('div');d.className='matrix'
   for(const [tag,v] of [['b',k],['span',x[i]],['span',y[i]]]){
     const el=document.createElement(tag);el.textContent=v;d.append(el)
   }m.append(d)
  })
 }
 on('select,#diff','change',compare);compare()
}
on('#check input','change',()=>$('#progress').textContent='已核对 '+all('#check input:checked').length+' / 3')
if($('#draft')){
 const draft=$('#draft')
 function email(){$('#compose').href='mailto:MZTNHZK@outlook.com?subject='+encodeURIComponent('奚仲通 API 接入咨询')+'&body='+encodeURIComponent(draft.value)}
 function compose(){
 draft.value=`奚仲通团队，你好！\n\n项目：${$('#project').value.trim()||'待填写'}\n用途：${$('#use').value}\n每日调用量：${$('#volume').value}\n需求：${$('#notes').value.trim()||'希望先了解可提供的能力。'}\n\n请告知该场景是否支持，并提供正式接口文档、测试环境、授权方式、调用限额、费用与数据保留要求。谢谢！`
 email()
 }
 on('#apply input,#apply textarea,#apply select','input',compose);on('#draft','input',email);compose()
}
if($('#execute')){
 function run(){
 const i=$('#scenario').selectedIndex
 const values=[{items:[{id:'demo-01',title:'图书馆延长开放一小时'}]},{items:[]},{error:'DEMO_UNAVAILABLE'}]
 $('#json').textContent=JSON.stringify({mock:true,...values[i]},null,2)
 $('#hint').textContent=['读取到 1 条虚构公告。','结果为空，可显示“暂时没有公告”。','模拟失败，请保留页面并提供重试入口。'][i]
 }
 $('#execute').onclick=run;run()
}
on('#feed button','click',e=>{
 all('#feed button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)))
 all('#feed .row').forEach(r=>r.hidden=e.currentTarget.textContent!=='全部'&&!r.querySelector('small').textContent.includes(e.currentTarget.textContent))
})
for(const [id,selector] of [['#faq','details'],['#query','.result']]){
 const input=$(id);if(!input)continue
 const update=()=>filter(all(selector),x=>norm(x.textContent+(x.dataset.words||'')).includes(norm(input.value)))
 input.oninput=update;update()
}
if($('#topic')){
 const items=[['https://work.weixin.qq.com/kfid/kfc88c2e65dad02bf74','联系客服','核对颜色、库存、交付时间或已有订单。'],['mailto:MZTNHZK@outlook.com?subject=客户端反馈','写反馈邮件','附上软件版本和复现步骤。'],['api.html#apply','生成接入申请','先整理用途和预计调用量。'],['about.html#join','查看加入条件','查看原站招募说明。']]
 const change=()=>{const [url,t,p]=items[$('#topic').selectedIndex];$('#route').href=url;$('#route').textContent=t;$('#routeText').textContent=p}
 $('#topic').onchange=change;change()
}

