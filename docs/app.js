import { mountTrace } from './trace.js'

const demo = document.querySelector('#demo')

async function start() {
  try {
    const [, response] = await Promise.all([
      import('./wasm_exec.js'),
      fetch(new URL('./inbox.wasm', import.meta.url)),
    ])
    if (!response.ok) throw new Error('WASM unavailable')
    const go = new globalThis.Go()
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject)
    void go.run(instance)
    mountTrace(demo, globalThis.submitLead)
  } catch {
    const notice = document.createElement('p')
    notice.textContent = 'Не удалось запустить WebAssembly. Код и тесты можно посмотреть на GitHub.'
    demo.append(notice)
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    start()
  }, { rootMargin: '900px' })
  observer.observe(demo)
} else {
  start()
}

// Without JavaScript all categories remain available through native details.
const tools = document.querySelector('.tools')
const query = tools.querySelector('[type="search"]')
const codeOnly = tools.querySelector('[type="checkbox"]')
const categories = [...document.querySelectorAll('.collection')]
const empty = document.querySelector('.empty')
const normalize = value => value.toLowerCase().replaceAll('ё', 'е')
const entries = categories.map(group => [...group.querySelectorAll('.entry')].map(row => ({
  row,
  text: normalize([...row.querySelectorAll('h4,small,p')].map(node => node.textContent).join(' ')),
})))

function filter() {
  const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean)
  const filtering = terms.length > 0 || codeOnly.checked
  let count = 0
  categories.forEach((group, index) => {
    let matches = 0
    for (const { row, text } of entries[index]) {
      row.hidden = (codeOnly.checked && !row.classList.contains('code')) ||
        terms.some(term => !text.includes(term))
      if (!row.hidden) matches++
    }
    group.hidden = !matches
    group.querySelector('summary span').textContent = matches
    group.open = filtering && matches > 0
    count += matches
  })
  tools.querySelector('output').textContent = filtering ? 'Найдено ' + count : ''
  empty.hidden = count > 0
}

tools.hidden = false
tools.addEventListener('input', filter)
filter()
