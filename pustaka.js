// Alat baca. Tidak ada catatan draf atau isi pesan yang dikirim ke server.
(() => {
  const topics = document.querySelector('.topics')
  if (topics) {
    const items = Array.from(document.querySelectorAll('.catalog li'))
    const buttons = topics.querySelectorAll('button')
    buttons.forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.filter
      buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)))
      items.forEach(li => {li.hidden = key !== 'semua' && li.dataset.topic !== key})
      document.getElementById('jumlah').textContent = items.filter(li => !li.hidden).length + ' artikel'
    }))
    topics.hidden = false
  }
  const sheet = document.querySelector('.worksheet')
  if (sheet) {
    const fields = Array.from(sheet.querySelectorAll('input[type="checkbox"]'))
    const update = () => {
      const n = fields.filter(box => box.checked).length
      sheet.querySelector('progress').value = n
      document.getElementById('checked-count').textContent = n+' dari '+fields.length+' diperiksa'
    }
    sheet.addEventListener('change',update)
    window.addEventListener('pageshow',update)
    const printButton = document.getElementById('print-sheet')
    const clear = document.getElementById('reset-sheet')
    printButton.hidden = clear.hidden = false
    printButton.onclick = () => window.print()
    clear.onclick = () => { fields.forEach(box => box.checked = false); update() }
    update()
  }
  for (const button of document.querySelectorAll('button[data-copy]')) {
    const text = button.dataset.copy === 'url' ?
      document.querySelector('link[rel=canonical]').href :
      document.getElementById(button.dataset.copy).textContent
    button.hidden = false
    const label = button.textContent
    button.setAttribute('aria-live','polite')
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text)
        button.textContent = 'Tersalin'
        setTimeout(() => {button.textContent = label},2200)
      } catch {
        window.prompt('Salin teks berikut',text)
      }
    }
  }
})()
