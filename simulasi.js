// Kalkulator lokal. Nilai formulir tidak dikirim ke server atau Analytics.
(() => {
  const form = document.querySelector('.scenario form')
  if (!form) return
  const saldo = form.dataset.mode === 'saldo'
  const nominal = form.querySelector('#nilai')
  const factor = form.querySelector('#faktor')
  const output = form.querySelector('output')
  const rupiah = new Intl.NumberFormat('id-ID')
  function amount(field) {
    const raw = field.value.trim()
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(raw)) return NaN
    const value = Number(raw.replaceAll('.', ''))
    return Number.isSafeInteger(value) ? value : NaN
  }
  function update() {
    const base = amount(nominal)
    const rate = factor.value.trim()
    const value = saldo ? amount(factor) :
      (/^\d{1,3}(?:[,.]\d{1,4})?$/.test(rate) ? Number(rate.replace(',', '.')) : NaN)
    const invalidBase = !(base > 0)
    const invalidRate = saldo ? !(value >= 0 && (invalidBase || value <= base)) : !(value > 0 && value <= 100)
    nominal.setAttribute('aria-invalid',String(invalidBase))
    factor.setAttribute('aria-invalid',String(invalidRate))
    if (invalidBase) output.textContent = 'Masukkan nilai rupiah bulat di atas nol.'
    else if (invalidRate) output.textContent = saldo ?
      'Masukkan pengembalian dari nol sampai sebesar uang muka awal.' :
      'Gunakan persentase di atas 0 hingga 100, misalnya 2,5.'
    else {
      const result = saldo ? base - value :
        (BigInt(base) * BigInt(Math.round(value * 10000)) + 500000n) / 1000000n
      output.textContent = 'Rp' + rupiah.format(result)
    }
  }
  form.addEventListener('input', update)
  form.addEventListener('reset', () => requestAnimationFrame(update))
  form.addEventListener('submit', event => event.preventDefault())
  form.addEventListener('focusout', event => {
    const field = event.target
    if ((field === nominal || (saldo && field === factor)) && Number.isFinite(amount(field))) {
      field.value = rupiah.format(amount(field))
    }
  })
  update()
  form.hidden = false
})()
