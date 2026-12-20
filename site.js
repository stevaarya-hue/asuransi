const $ = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))
const measurementId='G-DXHN5BRZ1R'
const consentKey='tmb-analytics-choice'
const productionHosts=['tegarmandiribersaudara.com','www.tegarmandiribersaudara.com']
let tracking=false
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
  const link=event.target.closest('a[href^="https://wa.me/"]')
  if(!link)return
  const placement=link.matches('.qr')?'qr':
    link.closest('header')?'header':link.closest('section')?.id || 'lainnya'
  recordWhatsAppClick(placement)
})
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
window.addEventListener('scroll',trackSection,{passive:true})
trackSection()
function setSize(large){
  document.documentElement.classList.toggle('large',large)
  all('.size button').forEach((b,n)=>b.setAttribute('aria-pressed',String(Boolean(n)===large)))
  try{localStorage.setItem('tmb-large',String(large))}catch{}
}
all('.size button').forEach((b,n)=>b.onclick=()=>setSize(Boolean(n)))
try{setSize(localStorage.getItem('tmb-large')==='true')}catch{}

// Sorotan berubah hanya atas permintaan pembaca.
let page=0
function showSlide(n){
  const slides=all('.slide')
  page=(n+slides.length)%slides.length
  slides.forEach((s,i)=>s.hidden=page!==i)
  all('.dots button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)))
}
all('.dots button').forEach((b,i)=>b.onclick=()=>showSlide(i))
all('.controls > button').forEach((b,i)=>b.onclick=()=>showSlide(page+(i?1:-1)))

function service(n){
  all('.services article').forEach((a,i)=>{
    a.classList.toggle('active',n===i)
    a.querySelector('button').setAttribute('aria-expanded',String(i===n))
    a.querySelector('div').hidden=i!==n
  })
  const photo=$('#service-photo')
  const src=all('article button')[n].dataset.pic+'.webp'
  if(photo.getAttribute('src')!==src){
    const frame=photo.parentElement
    frame.querySelector('.outgoing')?.remove()
    if(motion.matches && photo.naturalWidth){
      const previous=photo.cloneNode()
      previous.removeAttribute('id')
      previous.className='outgoing'
      frame.append(previous)
      const fade=()=>{
        previous.classList.add('fading')
        setTimeout(()=>previous.remove(),400)
      }
      photo.onload=photo.onerror=fade
    }
    photo.src=src
  }
  $('#product').selectedIndex=n===2?0:n+1
  renderStage()
}
all('article button').forEach((b,i)=>b.onclick=()=>service(i))
all('[data-service]').forEach(a=>a.onclick=()=>service(+a.dataset.service))
all('article a').slice(0,2).forEach((a,i)=>a.onclick=()=>service(i))

const stages=[
  ['Penawaran','Bid Bond','Jaminan ini menunjukkan kesanggupan peserta untuk menindaklanjuti penawaran jika memenangkan tender.','Cek tenggat pemasukan penawaran dan masa berlaku yang diminta panitia.','Undangan tender atau dokumen pengadaan','Ketentuan jaminan dan jadwal lelang'],
  ['Pelaksanaan','Performance Bond','Pemilik proyek meminta jaminan atas pemenuhan kewajiban penyedia sesuai kontrak.','Cocokkan nama paket dan nilai pekerjaan dengan surat penunjukan.','Surat penunjukan pemenang','Kontrak atau surat perintah kerja'],
  ['Uang Muka','Advance Payment Bond','Jaminan ini berkaitan dengan pengembalian uang muka yang diterima penyedia sesuai perjanjian.','Periksa jumlah uang muka yang disetujui dan jadwal pengembaliannya.','Kontrak yang sudah ditandatangani','Klausul pembayaran dan besaran uang muka'],
  ['Pemeliharaan','Maintenance Bond','Setelah serah terima awal, penyedia masih dapat berkewajiban memperbaiki kerusakan selama masa pemeliharaan.','Cocokkan tanggal awal dan akhir pemeliharaan dengan berita acara.','Kontrak dan ketentuan pemeliharaan','Berita acara serah terima pertama']
]
const stage=$('#stage')
const ticks=stages.map(()=>new Set())
function progress(){
  const count=all('#checks input:checked').length
  const total=all('#checks input').length
  $('#progress').textContent=count+' dari '+total+' siap'
  $('.completion').style.setProperty('--done',count/total)
}
function renderStage(){
  const idx=stage.selectedIndex
  const [name,term,description,tip,...files]=stages[idx]
  $('#stageInfo').innerHTML='<h3>Jaminan '+name+'</h3><p><i>'+term+'</i> · '+description+'</p><p>'+tip+'</p>'
  $('#kind').selectedIndex=idx
  $('#checks').replaceChildren()
  const issuer=['Bentuk jaminan dan penerbit yang diperbolehkan','Ketentuan penerbit Surety Bond yang diterima','Nama bank yang diterima dan syarat fasilitas bank'][$('#product').selectedIndex]
  for(const file of [...files,issuer,'Nama perusahaan dan penerima jaminan','Nilai serta masa berlaku jaminan','Format surat yang diminta pemberi kerja, jika ada']){
    const label=document.createElement('label')
    label.style.setProperty('--order',$('#checks').childElementCount)
    const box=document.createElement('input')
    box.type='checkbox'
    box.checked=ticks[idx].has(file)
    box.onchange=()=>{
      if(box.checked)ticks[idx].add(file)
      else ticks[idx].delete(file)
      progress()
    }
    label.append(box,file)
    $('#checks').append(label)
  }
  progress()
}
stage.onchange=renderStage
$('#product').onchange=()=>{
  const selected=$('#kind').selectedIndex
  renderStage()
  $('#kind').selectedIndex=selected
}
renderStage()
$('#kind').selectedIndex=4
$('#clear').onclick=()=>{ticks[stage.selectedIndex].clear();renderStage()}
$('#print').onclick=()=>window.print()

function openPanel(id){
  $('dialog[open]')?.close()
  $('#'+id).showModal()
}
all('[data-open]').forEach(button=>button.onclick=()=>{
  if(button.closest('.guide'))$('#kind').selectedIndex=stage.selectedIndex
  openPanel(button.dataset.open)
})
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close()
  d.onclick=e=>{
    const rect=d.getBoundingClientRect()
    if(e.target===d && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) d.close()
  }
})
const fmt=new Intl.NumberFormat('id-ID')
const digits=s=>s.replace(/\D/g,'')
function money(field){
  const raw=field.value.trim().replace(/^(Rp\.?\s*)/i,'')
  const valid=/^(\d+|\d{1,3}(\.\d{3})+)$/.test(raw) && digits(raw).length<=15 && +digits(raw)>0
  field.setCustomValidity(!raw && !field.value || valid?'':'Masukkan jumlah rupiah bulat positif hingga 15 angka.')
  return valid ? digits(raw) : ''
}
let value=''
function calculate(){
  const previous=$('#total').textContent
  const base=money($('#base'))
  const rate=$('#percent').value.trim().replace(',','.')
  const valid=/^\d+(\.\d{1,4})?$/.test(rate)&& +rate>0 && +rate<=100
  value=''
  if(base && valid){
    const scale=10n**BigInt((rate.split('.')[1]||'').length)*100n
    value=String((BigInt(base)*BigInt(digits(rate))+scale/2n)/scale)
  }
  $('#total').textContent=!$('#base').validity.valid?'Periksa nilai dasar':rate&&!valid?'Isi 0–100% (maks. 4 desimal, di atas 0)':value?'Rp '+fmt.format(+value):'—'
  $('#use').disabled=!(+value>0)
  if(motion.matches && value && previous!==$('#total').textContent){
    $('.result').animate([{backgroundColor:'#d2eee2'},{backgroundColor:'var(--light)'}],420)
  }
}
for(const el of [$('#nominal'),$('#base')]){
  el.oninput=()=>{money(el);calculate()}
  el.onblur=()=>{const raw=money(el);if(raw)el.value=fmt.format(+raw)}
}
$('#percent').oninput=calculate
$('#use').onclick=()=>{
  $('#nominal').value=fmt.format(+value)
  money($('#nominal'))
  openPanel('tawar')
}
$('form').onsubmit=e=>{
  e.preventDefault()
  const lines=['Halo Arya, saya ingin meminta penawaran jaminan proyek.','Bentuk jaminan: '+$('#product').value,'Jenis jaminan: '+$('#kind').value]
  if($('#project').value.trim())lines.push('Pekerjaan: '+$('#project').value.trim())
  if($('#nominal').value)lines.push('Nilai jaminan: Rp '+fmt.format(+money($('#nominal'))))
  if($('#period').value.trim())lines.push('Masa berlaku: '+$('#period').value.trim())
  lines.push('Mohon informasi syarat dan biaya penerbitannya. Terima kasih.')
  window.open('https://wa.me/6285664932903?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer')
  recordWhatsAppClick('form_penawaran')
}

// Tampilkan setiap bagian sekali. Konten tetap terlihat jika observer tidak tersedia.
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
