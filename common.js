const $ = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))
const measurementId='G-DXHN5BRZ1R'
const consentKey='tmb-analytics-choice'
const productionHosts=['tegarmandiribersaudara.com','www.tegarmandiribersaudara.com']
let tracking=false
// Hanya label tetap dari iklan TMB. Jangan kirim URL mentah, gclid atau input pengguna.
function searchCampaign(){
  const labels=['bank-garansi','surety-bond','tender','pelaksanaan','uang-muka','pemeliharaan']
  const params=new URLSearchParams(location.search)
  const label=labels.find(value=>value===params.get('utm_content'))
  if(!label || params.get('utm_source')!=='google' || params.get('utm_medium')!=='cpc' ||
     params.get('utm_campaign')!=='tmb_search_jabodetabek')return {}
  return {
    campaign_source:'google',campaign_medium:'cpc',
    campaign_name:'tmb_search_jabodetabek',campaign_content:label
  }
}
function enableAnalytics(){
  if(tracking)return
  tracking=true
  window['ga-disable-'+measurementId]=false
  window.dataLayer=window.dataLayer||[]
  window.gtag=function(){window.dataLayer.push(arguments)}
  window.gtag('consent','default',{
    analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'
  })
  window.gtag('js',new Date())
  window.gtag('config',measurementId,{
    ...searchCampaign(),
    allow_google_signals:false,allow_ad_personalization_signals:false,
    page_location:location.origin+location.pathname,
    page_referrer:document.referrer ? new URL(document.referrer).origin : ''
  })
  const script=document.createElement('script')
  script.async=true
  script.src='https://www.googletagmanager.com/gtag/js?id='+measurementId
  document.head.append(script)
}
function setupPrivacy(){
  if(location.protocol!=='https:' || !productionHosts.includes(location.hostname))return
  const panel=$('#analytics-choice')
  const settings=$('#privacy-settings')
  $('.privacy-tools').hidden=false
  let choice
  try{choice=localStorage.getItem(consentKey)}catch{}
  if(choice==='allow')enableAnalytics()
  else if(choice!=='deny')panel.hidden=false
  settings.onclick=()=>{
    panel.hidden=false
    $('#deny-analytics').focus()
  }
  function choose(next){
    try{localStorage.setItem(consentKey,next)}catch{}
    panel.hidden=true
    if(next==='allow')enableAnalytics()
    else if(tracking){
      tracking=false
      window['ga-disable-'+measurementId]=true
      window.gtag('consent','update',{analytics_storage:'denied'})
      for(const name of ['_ga','_ga_'+measurementId.slice(2)]){
        document.cookie=name+'=; Max-Age=0; Path=/; Domain='+productionHosts[0]+'; Secure'
      }
    }
  }
  $('#allow-analytics').onclick=()=>choose('allow')
  $('#deny-analytics').onclick=()=>choose('deny')
  window.addEventListener('storage',event=>{
    if(event.key===consentKey && event.newValue==='deny' && tracking)choose('deny')
  })
}
setupPrivacy()
// Catat lokasi tombol saja, tanpa nomor, URL tujuan, atau isi pesan.
function recordWhatsAppClick(placement){
  if(tracking && typeof window.gtag==='function'){
    window.gtag('event','whatsapp_click',{button_location:placement})
  }
}
document.addEventListener('click',event=>{
  const call=event.target.closest('a[href^="tel:"]')
  if(call && tracking && window.gtag){
    const placement=call.closest('.bar')?'top':call.closest('.arya-card')?'profil_arya':'kontak'
    if(call.href==='tel:+6285664932903')window.gtag('event','phone_click',{button_location:placement})
    if(call.href==='tel:+622189090276')window.gtag('event','office_phone_click',{button_location:placement})
  }
  const link=event.target.closest('a[href^="https://wa.me/"]')
  if(!link)return
  const placement=link.matches('.appointment')?'jam_layanan':link.matches('.wa-main')?'kontak_'+link.dataset.intent:
    link.matches('.qr')?'qr':
    link.closest('header')?'header':link.closest('section')?.id || 'lainnya'
  recordWhatsAppClick(placement)
})

function preferAppointment(date){
  const parts=new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Jakarta',weekday:'short',hour:'2-digit',hourCycle:'h23'
  }).formatToParts(date)
  const field=type=>parts.find(part=>part.type===type).value
  const hour=Number(field('hour'))
  return ['Sat','Sun'].includes(field('weekday')) || hour<8 || hour>=17
}

function setupConsultation(){
  const main=$('.wa-main')
  if(!main)return
  const options=$('.wa-options')
  const preview=$('.wa-preview')
  const messages={
    estimasi:'Mohon informasi estimasi biaya dan dokumen yang perlu disiapkan.',
    dokumen:'Mohon daftar dokumen dan petunjuk pengajuan untuk perusahaan kami.',
    konsultasi:'Bisa bantu menentukan pilihan yang sesuai dengan kebutuhan proyek kami?'
  }
  const appointment=$('.appointment')
  const appointmentText=appointment && new URL(appointment.href).searchParams.get('text')
  const buttons=all('.wa-options button')
  function selectTopic(button){
    const intent=button.dataset.intent
    const message=intent==='janji'?appointmentText:main.dataset.greeting+' '+messages[intent]+' Terima kasih.'
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
    main.dataset.intent=intent
    main.href='https://wa.me/6285664932903?text='+encodeURIComponent(message)
    preview.textContent=message
    if(!preview.hidden && motion.matches)preview.animate([{opacity:.65,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:200})
  }
  buttons.forEach(button=>button.onclick=()=>selectTopic(button))
  const slot=buttons.find(b=>b.dataset.intent==='janji')
  const suggest=slot && appointmentText && preferAppointment(new Date())
  if(suggest)$('.schedule-hint').hidden=false
  selectTopic(suggest?slot:buttons[0])
  options.hidden=preview.hidden=false
}
setupConsultation()
const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)')

// Navigasi dan preferensi baca
const menu = $('#menu')
const burger = $('#burger')
function closeMenus(except) {
  all('.drop button[aria-expanded]').forEach(b => {
    if(b !== except) b.setAttribute('aria-expanded','false')
  })
  if(!except){
    menu.classList.remove('open')
    burger.setAttribute('aria-expanded','false')
  }
}
burger.onclick = () => {
  const open = !menu.classList.contains('open')
  closeMenus()
  menu.classList.toggle('open',open)
  burger.setAttribute('aria-expanded',String(open))
}
all('.drop > button').forEach(button => button.onclick=()=>{
  closeMenus(button)
  button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'))
})
document.addEventListener('click',e=>{
  if(!e.target.closest('#burger,.drop > button')) closeMenus()
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const current=$('nav [aria-expanded=true]')
    if(current){current.focus();current.setAttribute('aria-expanded','false')}
    else if(menu.classList.contains('open')){closeMenus();burger.focus()}
  }
})
const navSections=['#beranda','#layanan','#dokumen','#proses','#tentang','#faq','#kontak']
function trackSection(){
  let id=navSections.filter(id=>$(id).getBoundingClientRect().top<120).pop()
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2) id='#kontak'
  const link=$('nav a[href="'+id+'"]')
  const target=link?.closest('.drop')?.querySelector('button')||link
  if(!target || target.hasAttribute('aria-current'))return
  $('nav [aria-current]')?.removeAttribute('aria-current')
  target.setAttribute('aria-current','location')
}
if($('#utama')){
  window.addEventListener('scroll',trackSection,{passive:true})
  trackSection()
}
function setSize(large){
  document.documentElement.classList.toggle('large',large)
  all('.size button').forEach((b,n)=>b.setAttribute('aria-pressed',String(Boolean(n)===large)))
  try{localStorage.setItem('tmb-large',String(large))}catch{}
}
all('.size button').forEach((b,n)=>b.onclick=()=>setSize(Boolean(n)))
try{setSize(localStorage.getItem('tmb-large')==='true')}catch{}


// Tautan Cloudflare Pages juga dapat dibuka dari salinan lokal.
if(location.protocol==='file:'){
  for(const a of all('a[href]')){
    const href=a.getAttribute('href')
    if(/^[a-z-]+$/.test(href)) a.setAttribute('href',href+'.html')
    else if(href.startsWith('./')) a.setAttribute('href','index.html'+href.slice(2))
  }
}

function revealSections(){
  if(!motion.matches || !('IntersectionObserver' in window))return
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      observer.unobserve(target)
      if(target.matches(':focus-within') || !motion.matches)continue
      target.classList.add('arriving')
      target.addEventListener('animationend',function finish(event){
        if(event.target!==target || event.animationName!=='rise')return
        target.classList.remove('arriving')
        target.removeEventListener('animationend',finish)
      })
    }
  })
  const groups=[
    '.resources > *','.feedback .wrap','.lead-story > *','.catalog > li','.check-grid fieldset','.directory > *','.directory-links > div','.intro-grid > *','.reading > div > section','.reading aside > *',
    '#layanan .row','.services article','.service-frame',
    '#dokumen .eyebrow, #dokumen h2','.guide > div',
    '#proses h2','#proses li','#tentang .wrap > *',
    '#faq > div:first-child','#faq details','#kontak .wrap > *','footer > *'
  ]
  for(const group of groups){
    all(group).forEach((element,index)=>{
      element.style.setProperty('--delay',Math.min(index,3)*65+'ms')
      observer.observe(element)
    })
  }
  motion.addEventListener('change',()=>{
    observer.disconnect()
    all('.arriving').forEach(el=>el.classList.remove('arriving'))
  },{once:true})
}
revealSections()
