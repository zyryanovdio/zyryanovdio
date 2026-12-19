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
