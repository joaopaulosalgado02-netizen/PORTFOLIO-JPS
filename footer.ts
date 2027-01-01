import { openLegal } from './legal'
import './footer.css'

const profiles = [
  [
    'LinkedIn',
    'https://www.linkedin.com/in/joão-paulo-361415458',
    '<path fill="currentColor" d="M4.5 1.8a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8ZM2.4 8.3h4.2v13.5H2.4zM9.2 8.3h4v1.85h.06c.56-1.06 1.94-2.19 4.01-2.19 4.28 0 5.08 2.81 5.08 6.48v7.36h-4.2v-6.53c0-1.56-.03-3.57-2.18-3.57-2.18 0-2.58 1.7-2.58 3.46v6.64H9.2z"/>',
  ],
  [
    'GitHub',
    'https://github.com/joaopaulosalgado02-netizen',
    '<path fill="currentColor" d="M12 1a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.72 2.64 1.22 3.29.93.1-.73.4-1.22.72-1.5-2.5-.28-5.12-1.24-5.12-5.54 0-1.22.44-2.23 1.16-3.01-.12-.29-.5-1.43.11-2.97 0 0 .95-.31 3.09 1.15a10.66 10.66 0 0 1 5.63 0c2.14-1.46 3.08-1.15 3.08-1.15.62 1.54.23 2.68.12 2.97.72.78 1.15 1.79 1.15 3.01 0 4.31-2.63 5.25-5.13 5.53.4.35.76 1.04.76 2.09v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 1Z"/>',
  ],
  [
    'Instagram',
    'https://instagram.com/joaopsalgs',
    '<g stroke="currentColor" stroke-width="2.1"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.5"/><circle cx="12" cy="12" r="4.5"/></g><circle fill="currentColor" cx="17.95" cy="6.2" r="1.3"/>',
  ],
  [
    'WhatsApp',
    'https://wa.me/5562998775144',
    '<path stroke="currentColor" stroke-width="1.9" d="M3.8 16.7a9.6 9.6 0 1 1 3.5 3.6l-5 1.4z"/><path fill="currentColor" d="M8.1 6.9h1c.3 0 .5.12.63.45l1 2.37c.12.28.05.55-.16.83l-.72.88c-.15.18-.16.35-.02.57.94 1.62 1.97 2.36 3.36 2.95.26.11.43.08.6-.13l1.04-1.24c.17-.2.39-.23.65-.12l2.35 1.12c.3.14.38.28.36.56-.15 1.62-1.14 2.63-2.98 2.63-2.93 0-7.86-3.97-8.5-7.15-.27-1.35.22-2.57 1.01-3.35.12-.14.24-.26.38-.27Z"/>',
  ],
]
export function contact(tr: (pt: string, en: string) => string) {
  return `<footer id="contato">
   <div class="invitation">
     <h2>${tr('Vamos conversar?', 'Let’s talk.')}<svg aria-hidden="true" viewBox="0 0 100 100"><path d="M50 0v100M0 50h100M15 15l70 70M15 85l70-70" stroke="currentColor" stroke-width="17"/></svg></h2>
     <a class="email" href="mailto:joaopsalgs@gmail.com">joaopsalgs@gmail.com <i class="ne" aria-hidden="true"></i></a>
   </div>
   <div class="links">
     <a class="signature" href="#inicio" aria-label="João Paulo">jps<span>.</span></a>
     <nav aria-label="Rodapé">
       <a href="#inicio">${tr('Início', 'Home')}</a>
       <a href="#sobre">${tr('Sobre', 'About')}</a>
       <a href="#projetos">${tr('Projetos', 'Work')}</a>
       <a href="#contato">${tr('Contato', 'Contact')}</a>
     </nav>
     <div class="profiles">
       ${profiles.map(([name, href, path]) => `<a href="${href}" title="${name}" aria-label="${name}" target="_blank" rel="noopener noreferrer"><svg fill="none" aria-hidden="true" viewBox="0 0 24 24">${path}</svg></a>`).join('')}
       <a href="#inicio" class="circle" aria-label="Voltar ao topo"><i aria-hidden="true"></i></a>
     </div>
   </div>
   <div class="fine-print">
      <span>© ${new Date().getFullYear()} João Paulo. ${tr('Todos os direitos reservados.', 'All rights reserved.')}</span>
      <div><a href="#privacidade" aria-haspopup="dialog">${tr('Política de Privacidade', 'Privacy Policy')}</a>
      <a href="#termos" aria-haspopup="dialog">${tr('Termos de Serviço', 'Terms of Service')}</a></div>
   </div>
 </footer>`
}
export function setupFooter() {
  const footer = document.querySelector('footer')!
  const mark = document.querySelector<HTMLElement>('body > .logo')!
  new IntersectionObserver(([entry]) => {
    mark.classList.toggle('docked', entry.isIntersecting)
  }).observe(footer.querySelector('.signature')!)
  const links = footer.querySelectorAll<HTMLAnchorElement>('.fine-print a')
  const routes = ['#privacidade', '#termos', '#privacy', '#terms']
  const language = () => {
    const en = document.documentElement.lang === 'en'
    footer.querySelector('nav')!.ariaLabel = en ? 'Footer' : 'Rodapé'
    links.forEach((a, i) => (a.hash = routes[i + (en ? 2 : 0)]))
  }
  language()
  new MutationObserver(language).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  })
  let panel: HTMLDialogElement | undefined
  const sync = () => {
    const route = routes.indexOf(location.hash)
    if (panel?.open) panel.close()
    if (route < 0) return
    const hash = location.hash
    const doc = openLegal(route % 2 === 1, route >= 2)
    panel = doc
    doc.addEventListener(
      'close',
      () => {
        if (panel !== doc || location.hash !== hash) return
        if (history.state?.jpsLegal) history.back()
        else {
          location.replace('#contato')
          links[route % 2].focus({ preventScroll: true })
        }
      },
      { once: true },
    )
  }
  links.forEach(
    (a) =>
      (a.onclick = (e) => {
        if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        try {
          history.pushState({ jpsLegal: true }, '', a.hash)
        } catch {
          location.hash = a.hash
          return
        }
        sync()
      }),
  )
  window.addEventListener('hashchange', sync)
  sync()
}

