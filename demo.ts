import { reveal } from './motion'
import { matches, quote } from './flows'
import { overlay, openSource } from './source'
import './demo.css'
import { replay } from './replay'

const images = import.meta.glob<string>('./media/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})
const picture = (key: string) => images['./media/' + key + '.webp']
const products: [string, string, number, number[]][] = [
  ['Agenda', 'Planner', 79, [1, 3]],
  ['Caderno', 'Notebook', 54, [1]],
  ['Bloquinho', 'Notepad', 24, [1, 3]],
  ['Caderneta de vacina', 'Baby health book', 68, [2, 3]],
  ['Topo de bolo', 'Cake topper', 35, [2]],
  ['Lembrancinhas', 'Party favors', 6.5, [2, 3]],
]
const services = [
  [
    'NR-12 · Máquinas',
    'NR-12 · Machinery',
    'Riscos no uso de máquinas|Proteções e dispositivos de segurança|Planejamento das adequações',
    'Machinery risks|Guards and safety devices|Compliance planning',
  ],
  [
    'NR-13 · Vasos de pressão',
    'NR-13 · Pressure vessels',
    'Condições do vaso de pressão|Documentação e registros de inspeção|Laudos e orientações de operação',
    'Vessel condition|Documentation and inspection records|Reports and operating guidance',
  ],
  [
    'Inspeções e pareceres',
    'Inspections and reports',
    'Registro das condições observadas|Análise de falhas e manutenção|Pareceres para decisões técnicas',
    'Condition records|Failures and maintenance history|Engineering reports',
  ],
  [
    'Responsabilidade técnica · ART',
    'Technical responsibility · ART',
    'Definição do escopo contratado|Emissão e registro da ART|Documentação do serviço',
    'Scope of work|Issuing and registering the ART|Service documentation',
  ],
  [
    'Remonta de veículos',
    'Vehicle reclassification',
    'Avaliação de danos do veículo|Análise dos registros do caso|Laudo e ART conforme o procedimento',
    'Vehicle damage assessment|Review of case records|Report and ART as required',
  ],
  [
    'Desmontes e CDV',
    'Vehicle dismantling',
    'Assessoria nos processos de desmonte|Avaliação de componentes|Organização de registros técnicos',
    'Dismantling guidance|Component assessment|Technical records',
  ],
  [
    'Segurança em playgrounds',
    'Playground safety',
    'Brinquedos, estruturas e fixações|Riscos e sinais de desgaste|Manutenção e intervenções',
    'Equipment, structures and fixings|Risks and wear|Maintenance recommendations',
  ],
  [
    'Perícias judiciais',
    'Court proceedings',
    'Análise de documentos e equipamentos|Acompanhamento de inspeções|Laudos de engenharia mecânica',
    'Documents and equipment|Inspection support|Mechanical engineering reports',
  ],
]

export function demo(index: number, en: boolean) {
  const lang = Number(en)
  const panel = overlay(
    'demo brand' + index,
    `
   <div class="sheet-head">
   <span class="mono">${index === 2 ? 'Kovenza Sports' : index ? 'FCEMP' : 'DiPaula'} &nbsp; / &nbsp; ${en ? 'Live demo' : 'Demonstração'}</span>
   <button data-dismiss aria-label="${en ? 'Close demo' : 'Fechar demonstração'}">×</button></div>
   <div class="demo-body"></div>
   <div class="demo-end"><span>${index === 2 ? (en ? 'Simulated feed with a clip from the Kovenza Sports site.' : 'Feed simulado com um trecho do site da Kovenza Sports.') : index ? (en ? 'Selected services from the FCEMP website.' : 'Serviços do site da FCEMP.') : en ? 'Simulation only. No orders or messages are sent.' : 'Simulação local. Nenhum pedido ou mensagem será enviado.'}</span>
   <button class="source-link">&lt;/&gt; ${en ? 'Demo code' : 'Código da demo'}</button></div>`,
  )
  panel.setAttribute('aria-label', index === 2 ? 'Kovenza Sports' : index ? 'FCEMP' : 'DiPaula')
  const body = panel.querySelector<HTMLElement>('.demo-body')!
  panel.querySelector<HTMLButtonElement>('.source-link')!.onclick = () =>
    openSource(index === 2 ? 'replay' : index ? 'services' : 'order', body, en)
  if (index === 2) replay(body, en)
  else if (index) engineering(body, lang)
  else stationery(body, lang)
}

function stationery(body: HTMLElement, lang: number) {
  const currency = new Intl.NumberFormat(lang ? 'en-US' : 'pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
  const money = (v: number) => currency.format(v)
  const counts = products.map(() => 0)
  const names = products.map((p) => p[lang] as string)
  const filters = lang
    ? ['All', 'Everyday', 'Parties & baby', 'Gifts']
    : ['Todos', 'Rotina', 'Festas e bebê', 'Presentes']
  body.innerHTML = `<div class="order-head"><h2 id="overlay-title">${lang ? 'Build a quote' : 'Monte seu pedido'}</h2>
 <button class="basket demo-button" aria-expanded="false"></button></div>
 <div class="filter-row">${filters.map((f, i) => `<button aria-pressed="${i === 0}">${f}</button>`).join('')}</div>
 <div class="products">${products
   .map(
     (p, i) => `<div class="product">
 <img src="${picture('p' + i)}" alt="">
 <div class="product-line"><div><strong>${names[i]}</strong><small>${lang ? 'From' : 'A partir de'} ${money(p[2])}</small></div>
 <button aria-label="${lang ? 'Add' : 'Adicionar'} ${names[i]}">+</button></div></div>`,
   )
   .join('')}</div>
 <div class="veil" hidden></div>
 <div class="order-drawer" hidden>
 <div class="sheet-head"><h3>${lang ? 'Your quote' : 'Seu orçamento'}</h3><button class="back">${lang ? 'Back' : 'Voltar'} ×</button></div>
 <div class="lines"></div>
 <div class="custom-cover" hidden>
 <div class="book" aria-hidden="true"><span></span></div>
 <div><label>${lang ? 'Cover name' : 'Nome na capa'}<input maxlength="20" placeholder="${lang ? 'Your name' : 'Seu nome'}"></label>
 <div class="swatches"></div></div></div>
 <label>${lang ? 'Personalization' : 'Personalização'}<textarea maxlength="280" rows="3" placeholder="${lang ? 'Cover name, colors, theme…' : 'Nome na capa, cores, tema…'}"></textarea></label>
 <div class="subtotal"></div><button class="preview demo-button">${lang ? 'Preview message' : 'Ver mensagem'}</button>
 <div class="draft" tabindex="-1" hidden></div><small>${lang ? 'Local preview only. Nothing is sent.' : 'Só uma prévia. Nada será enviado.'}</small>
 </div><div class="sr-only" aria-live="polite"></div>`
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => body.querySelector<T>(q)!
  const drawer = $('.order-drawer'),
    basket = $('button.basket'),
    list = $('.lines'),
    notes = $<HTMLTextAreaElement>('textarea')
  const preview = $<HTMLButtonElement>('.preview'),
    draft = $('.draft')
  const entries = () =>
    names.map((name, i) => (counts[i] ? counts[i] + ' × ' + name : '')).filter(Boolean)
  const cover = $('.custom-cover'),
    name = $<HTMLInputElement>('.custom-cover input')
  const colors = lang
    ? ['Rose', 'Blue', 'Paper', 'Navy']
    : ['Rosa quartzo', 'Azul sereno', 'Branco papel', 'Marinho clássico']
  let color = -1
  const swatches = ['#F6D3DF', '#D4E4F5', '#FAF6F2', '#1F2A44'].map((shade, i) => {
    const b = document.createElement('button')
    b.style.backgroundColor = shade
    b.ariaLabel = colors[i]
    b.title = colors[i]
    b.ariaPressed = 'false'
    b.onclick = () => {
      color = color === i ? -1 : i
      swatches.forEach((sw, n) => (sw.ariaPressed = String(n === color)))
      $('.book').style.backgroundColor = color < 0 ? '#F6D3DF' : shade
      $('.book').style.color = color === 3 ? '#f9d9dd' : '#1F2A44'
      draft.hidden = true
    }
    $('.swatches').append(b)
    return b
  })
  name.oninput = () => {
    $('.book span').textContent = name.value.trim() || 'JPS'
    draft.hidden = true
  }
  $('.book span').textContent = 'JPS'
  function update() {
    cover.hidden = !counts.slice(0, 4).some(Boolean)
    const total = counts.reduce((a, b) => a + b, 0)
    basket.textContent = (lang ? 'Quote' : 'Pedido') + ' (' + total + ')'
    preview.disabled = !total
    list.innerHTML =
      counts
        .map((n, i) =>
          n
            ? `<div class="line">
     <img src="${picture('p' + i)}" alt=""><strong>${names[i]}</strong>
     <div class="step"><button data-index="${i}" data-delta="-1" aria-label="${lang ? 'Decrease' : 'Diminuir'} ${names[i]}">−</button>${n}<button data-index="${i}" data-delta="1" aria-label="${lang ? 'Increase' : 'Aumentar'} ${names[i]}" ${n >= 99 ? 'disabled' : ''}>+</button></div></div>`
            : '',
        )
        .join('') ||
      `<p>${lang ? 'Choose an item from the catalog to start.' : 'Escolha um produto no catálogo para começar.'}</p>`
    $('.subtotal').textContent =
      (lang ? 'Starting at ' : 'A partir de ') +
      money(
        quote(
          counts,
          products.map((p) => p[2]),
        ),
      )
    $('.sr-only').textContent = basket.textContent
    draft.hidden = true
  }
  function toggle(open: boolean) {
    drawer.hidden = $('.veil').hidden = !open
    basket.setAttribute('aria-expanded', String(open))
    for (const child of body.parentElement!.querySelectorAll<HTMLElement>(
      '.demo>.sheet-head,.order-head,.products,.filter-row,.demo-end',
    ))
      child.inert = open
    if (open) {
      drawer.scrollTop = 0
      $('.back').focus({ preventScroll: true })
    } else basket.focus({ preventScroll: true })
  }
  const tabs = body.querySelectorAll<HTMLButtonElement>('.filter-row button')
  const items = body.querySelectorAll<HTMLElement>('.product')
  tabs.forEach(
    (b, k) =>
      (b.onclick = () => {
        tabs.forEach((t) => (t.ariaPressed = String(t === b)))
        items.forEach((item, i) => (item.hidden = k !== 0 && !products[i][3].includes(k)))
        Array.from(items)
          .filter((item) => !item.hidden)
          .forEach((item, i) => reveal(item, 10, i * 25))
      }),
  )
  items.forEach(
    (el, i) =>
      (el.querySelector('button')!.onclick = () => {
        counts[i] = Math.min(99, counts[i] + 1)
        update()
        toggle(true)
      }),
  )
  basket.onclick = () => toggle(true)
  $('.back').onclick = $('.veil').onclick = () => toggle(false)
  body.closest('dialog')!.oncancel = (e) => {
    if (!drawer.hidden) {
      e.preventDefault()
      toggle(false)
    }
  }
  drawer.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      toggle(false)
    }
  }
  list.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-index]')
    if (!b) return
    const i = Number(b.dataset.index)
    counts[i] += Number(b.dataset.delta)
    update()
    const next = list.querySelector<HTMLButtonElement>(
      `button[data-index="${i}"][data-delta="${b.dataset.delta}"]:enabled`,
    )
    ;(next || $('.back')).focus({ preventScroll: true })
  }
  notes.oninput = () => (draft.hidden = true)
  preview.onclick = () => {
    draft.textContent = [
      lang ? 'Hi! I’d like a quote for:' : 'Olá! Gostaria de um orçamento para:',
      ...entries(),
      !cover.hidden && name.value.trim()
        ? (lang ? 'Cover name: ' : 'Nome na capa: ') + name.value.trim()
        : '',
      !cover.hidden && color >= 0 ? colors[color] : '',
      notes.value.trim(),
    ]
      .filter(Boolean)
      .join('\n')
    draft.hidden = false
    draft.focus()
    draft.scrollIntoView({ block: 'nearest' })
  }
  update()
}

function engineering(body: HTMLElement, lang: number) {
  body.innerHTML = `<h2 id="overlay-title">${lang ? 'Explore services' : 'Explore os serviços'}</h2>
 <div class="finder">
 <div><input type="search" placeholder="${lang ? 'Search machinery, ART…' : 'Buscar máquinas, ART…'}" aria-label="${lang ? 'Find a service' : 'Buscar serviço'}">
 <div class="results">${services.map((s, i) => `<button aria-pressed="${i === 0}">${s[lang]} <i></i></button>`).join('')}</div></div>
 <div class="service" aria-live="polite"></div></div>`
  const input = body.querySelector('input')!
  const result = body.querySelector<HTMLElement>('.service')!
  const buttons = Array.from(body.querySelectorAll('button'))
  function display(index: number) {
    buttons.forEach((b, i) => (b.ariaPressed = String(i === index)))
    if (index < 0) {
      result.innerHTML = `<p>${lang ? 'No matches. Try a different term.' : 'Nenhum serviço encontrado. Tente outro termo.'}</p><button class="back">${lang ? 'Clear search' : 'Limpar busca'}</button>`
      result.querySelector('button')!.onclick = () => {
        input.value = ''
        filter()
        input.focus()
      }
      return
    }
    const s = services[index]
    reveal(result, 9)
    result.innerHTML = `<img src="${picture('s' + index)}" alt=""><h3>${s[lang]}</h3>
    <span class="mono">${lang ? 'What it covers' : 'O que inclui'}</span>
    <ul>${s[lang + 2]
      .split('|')
      .map((x) => `<li>${x}</li>`)
      .join('')}</ul>`
  }
  function filter() {
    buttons.forEach(
      (b, i) => (b.hidden = !matches(services[i][lang] + ' ' + services[i][lang + 2], input.value)),
    )
    display(buttons.findIndex((b) => !b.hidden))
  }
  buttons.forEach((b, i) => (b.onclick = () => display(i)))
  input.oninput = filter
  display(0)
}
