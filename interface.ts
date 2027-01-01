import './interface.css'
import { openSource, wireMode } from './source'

export function setup() {
  const root = document.documentElement
  const theme = document.querySelector<HTMLButtonElement>('#theme')!
  const setTheme = (dark: boolean) => {
    root.classList.toggle('dark', dark)
    theme.setAttribute('aria-checked', String(dark))
  }
  try {
    setTheme(localStorage.getItem('jps-theme') === 'dark')
  } catch {
    setTheme(false)
  }
  theme.onclick = () => {
    const dark = !root.classList.contains('dark')
    setTheme(dark)
    try {
      localStorage.setItem('jps-theme', dark ? 'dark' : 'light')
    } catch {}
  }
  wireMode(document.querySelector('#mode')!)
  for (const [selector, token, label] of [
    ['.intro', 'type', 'h1 / Inter Tight'],
    ['.art', 'model', 'WebGL / GLSL'],
    ['#projetos', 'grid', '.works'],
    ['#sobre', 'about', '#sobre'],
    ['footer', 'footer', 'footer'],
  ]) {
    const el = document.querySelector<HTMLElement>(selector)!
    const btn = document.createElement('button')
    btn.className = 'inspect mono'
    btn.textContent = label
    btn.onclick = () => openSource(token, el, document.documentElement.lang === 'en')
    el.append(btn)
  }
}

