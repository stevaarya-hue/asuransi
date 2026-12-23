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

const stages=[
  ['Penawaran','Bid Bond','Jaminan ini menunjukkan kesanggupan peserta untuk menindaklanjuti penawaran jika memenangkan tender.','Cek tenggat pemasukan penawaran dan masa berlaku yang diminta panitia.','Undangan tender atau dokumen pengadaan','Ketentuan jaminan dan jadwal lelang'],
  ['Pelaksanaan','Performance Bond','Pemilik proyek meminta jaminan atas pemenuhan kewajiban penyedia sesuai kontrak.','Cocokkan nama paket dan nilai pekerjaan dengan surat penunjukan.','Surat penunjukan pemenang','Kontrak atau surat perintah kerja'],
  ['Uang Muka','Advance Payment Bond','Jaminan ini berkaitan dengan pengembalian uang muka yang diterima penyedia sesuai perjanjian.','Periksa jumlah uang muka yang disetujui dan jadwal pengembaliannya.','Kontrak yang sudah ditandatangani','Klausul pembayaran dan besaran uang muka'],
  ['Pemeliharaan','Maintenance Bond','Setelah serah terima awal, penyedia masih dapat berkewajiban memperbaiki kerusakan selama masa pemeliharaan.','Cocokkan tanggal awal dan akhir pemeliharaan dengan berita acara.','Kontrak dan ketentuan pemeliharaan','Berita acara serah terima pertama']
]
const stage=$('#stage')
const ticks=stages.map(()=>new Set())
function progress(){
  const count=all('.guide input:checked').length
  const total=all('.guide input').length
  $('#progress').textContent=count+' dari '+total+' siap'
  $('.completion').style.setProperty('--done',count/total)
}
function renderStage(){
  if(stage.selectedIndex<0)stage.selectedIndex=0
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
const params=new URLSearchParams(location.search)
const requestedStage=params.get('tahap')
if(/^[0-3]$/.test(requestedStage)) stage.selectedIndex=Number(requestedStage)
if(['bank','surety'].includes(params.get('produk'))){
  service(params.get('produk')==='bank'?1:0)
}
$('#company-docs').onchange=progress
stage.onchange=renderStage
$('#product').onchange=()=>{
  const selected=$('#kind').selectedIndex
  renderStage()
  $('#kind').selectedIndex=selected
}
renderStage()
$('#kind').selectedIndex=4
$('#clear').onclick=()=>{
  ticks[stage.selectedIndex].clear()
  all('#company-docs input').forEach(input=>input.checked=false)
  renderStage()
}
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
  const lines=['Halo, Pak Arya. Saya ingin meminta penawaran jaminan proyek.','Bentuk jaminan: '+$('#product').value,'Jenis jaminan: '+$('#kind').value]
  if($('#project').value.trim())lines.push('Pekerjaan: '+$('#project').value.trim())
  if($('#nominal').value)lines.push('Nilai jaminan: Rp '+fmt.format(+money($('#nominal'))))
  if($('#period').value.trim())lines.push('Masa berlaku: '+$('#period').value.trim())
  lines.push('Mohon rincian premi atau provisi, biaya administrasi bila ada, syarat agunan, dan dokumen yang diperlukan. Terima kasih.')
  window.open('https://wa.me/6285664932903?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer')
  recordWhatsAppClick('form_penawaran')
}

if(params.get('hitung')==='1')openPanel('hitung')
