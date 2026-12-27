import './loading.css'

// Keep the preview's footprint until this particular source has decoded.
// A late load from a previous device or project must not replace the new frame.
const pending = new WeakMap<HTMLImageElement, AbortController>()
export function preview(img: HTMLImageElement, source?: string) {
  const box = img.parentElement!
  pending.get(img)?.abort()
  const task = new AbortController()
  pending.set(img, task)
  box.dataset.preview = 'loading'
  box.setAttribute('aria-busy', 'true')
  if (!box.querySelector('.ghost')) {
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="ghost" aria-hidden="true">
      <div class="ghost-nav"><b></b><b></b><b></b><b></b></div>
      <div class="ghost-feature"><div><svg viewBox="0 0 48 36" width="26%" fill="currentColor"><circle cx="13" cy="9" r="4"/><path d="M1 33 15 16 21 23 32 9 47 33Z"/></svg></div><div><b></b><b></b><b></b><b></b><b></b><b></b></div></div>
      <div class="ghost-row"><b></b><b></b><b></b></div>
    </div>`,
    )
  }
  function finish(ok: boolean) {
    if (task.signal.aborted) return
    task.abort()
    pending.delete(img)
    box.dataset.preview = ok ? 'ready' : 'error'
    box.setAttribute('aria-busy', 'false')
    if (ok) box.querySelector('.ghost')?.remove()
  }
  const loaded = () =>
    img.decode().then(
      () => finish(true),
      () => finish(img.naturalWidth > 0),
    )
  img.addEventListener('load', loaded, { signal: task.signal })
  img.addEventListener('error', () => finish(false), { signal: task.signal })
  if (source) img.src = source
  if (img.complete) {
    if (img.naturalWidth) loaded()
    else finish(false)
  }
}
