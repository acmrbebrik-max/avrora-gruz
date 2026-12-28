const $=s=>document.querySelector(s)
const order=$('#order'), form=$('form'), fields=form.elements, menu=$('.menu'), nav=$('#nav')
const year=$('#year')
year.textContent=new Date().getFullYear()
function toggleMenu(on){
 menu.setAttribute('aria-expanded',String(on))
 nav.classList.toggle('visible',on)
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('visible'))
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('visible')){toggleMenu(false);menu.focus()}})
document.querySelectorAll('dialog').forEach(d=>{
 d.addEventListener('click',e=>{
   const r=d.getBoundingClientRect()
   if(e.target.closest('[data-close]')||e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
 })
})
$('.photo').onclick=()=>$('#image-view').showModal()
let quote=false
const localDay=()=>{
 const d=new Date()
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const submit=form.querySelector('button[type=submit]')
$('#revise').onclick=()=>{$('#request').hidden=false;$('#draft').hidden=true;order.scrollTop=0;fields.message.focus({preventScroll:true})}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('.preview-text').textContent);$('#copy').textContent='Текст скопирован'}catch{$('#copy').textContent='Выделите текст выше'}
}
function openRequest(btn){
 if(submit.disabled)return
 form.reset(); document.getElementById("draft").hidden=true
 quote=btn.hasAttribute('data-quote')
 $('#request').hidden=false
 $('.error').hidden=true
 $('#modal-heading').textContent=quote?'Узнать стоимость':'Связаться с водителем'
 for(const el of [$('#route'),$('#when')]) el.hidden=el.disabled=!quote
 fields.date.min=localDay()
 $('#messageLabel').textContent=quote?'Что везём?':'Ваш вопрос'
 fields.message.placeholder=quote?'Состав груза, размеры, количество мест':'Что хотите уточнить?'
 fields.message.value=btn.dataset.quote||btn.dataset.contact||''
 $('#reach').hidden=quote

 $('#lead').textContent=quote?'Укажите маршрут и груз. Подготовим сообщение для чата с @fnjkeej.':'Позвоните по любому из двух номеров или напишите нам в Telegram.'
 submit.textContent='Подготовить сообщение'
 for(const el of [...fields])el.setCustomValidity?.('')
 order.showModal()
 order.scrollTop=0
 if(matchMedia('(min-width:761px)').matches)(quote?fields.from:fields.message).focus({preventScroll:true})
}
document.querySelectorAll('[data-quote],[data-contact]').forEach(btn=>btn.onclick=()=>openRequest(btn))
$('.swap').onclick=()=>{
 const temp=fields.from.value
 fields.from.value=fields.to.value
 fields.to.value=temp
 for(const el of [fields.from,fields.to])el.setCustomValidity('')
}
form.addEventListener('input',e=>{e.target.setCustomValidity('');$('.error').hidden=true})

form.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 for(const name of quote?['from','to','message']:['message']){
  if(!data[name].trim()){fields[name].setCustomValidity('Заполните это поле');fields[name].reportValidity();return}
 }
 const lines=quote?['Здравствуйте! Хочу узнать стоимость перевозки.', 'Откуда: '+data.from.trim(),'Куда: '+data.to.trim(),data.date?'Дата: '+data.date.split('-').reverse().join('.'):'',data.weight.trim()?'Вес: '+data.weight.trim():'','Груз: '+data.message.trim()]:['Здравствуйте!', data.message.trim()]
 const text=lines.filter(Boolean).join('\n')
 $('.preview-text').textContent=text
 $('#open-tg').href='https://t.me/fnjkeej?text='+encodeURIComponent(text)
 $('#copy').textContent='Скопировать текст'
 $('#request').hidden=true
 $('#draft').hidden=false
 order.scrollTop=0
 $('#open-tg').focus({preventScroll:true})
}

