import button from './media/button.png'
import clip from './media/replay.mp4'
import { replayStages } from './flows'
import './replay.css'

export function replay(body: HTMLElement, en: boolean) {
  const labels = en
    ? ['Ready on court', 'Capturing the play', 'Preparing replay', 'Replay ready']
    : ['Na quadra', 'Capturando o lance', 'Preparando replay', 'Replay pronto']
  body.innerHTML = `<div class="play-demo">
 <div class="court"><h2 id="overlay-title">${en ? 'From court to feed' : 'Da quadra ao feed'}</h2>
 <p>${en ? 'Press the green button to simulate a replay.' : 'Aperte o botão verde para simular um replay.'}</p>
 <button class="hardware" aria-label="${en ? 'Capture replay' : 'Capturar replay'}"><img alt="" src="${button}"><span></span></button>
 </div>
 <div class="mini-feed">
 <div class="feed-title"><b>Kovenza<span>Sports</span></b><span class="mono">${en ? 'Court 02' : 'Quadra 02'}</span></div>
 <div class="clip"><video muted playsinline preload="auto" src="${clip}" aria-label="${en ? 'Beach volleyball play' : 'Jogada de vôlei de praia'}"></video>
 <div class="replay-status" aria-live="polite"></div></div>
 <div class="feed-buttons"><button class="play-again">${en ? 'Play again' : 'Rever lance'}</button>
 <button class="slow" aria-pressed="false">0.5×</button>
 <a href="https://kovenzasports.com.br/app/" target="_blank" rel="noopener">${en ? 'Open app' : 'Abrir app'} <i class="ne"></i></a></div>
 </div></div>`
  const video = body.querySelector('video')!
  const trigger = body.querySelector<HTMLButtonElement>('.hardware')!
  const again = body.querySelector<HTMLButtonElement>('.play-again')!
  const slow = body.querySelector<HTMLButtonElement>('.slow')!
  const status = body.querySelector<HTMLElement>('.replay-status')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const timers: number[] = []
  status.textContent = labels[0]
  again.disabled = slow.disabled = true
  function start() {
    video.currentTime = 0
    video.play().catch(() => {
      video.controls = true
    })
  }
  trigger.onclick = () => {
    video.pause()
    video.controls = false
    trigger.disabled = again.disabled = slow.disabled = true
    for (const { stage, delay } of replayStages(reduce)) {
      timers.push(
        window.setTimeout(() => {
          body.dataset.stage = stage
          status.textContent = labels[stage === 'capture' ? 1 : stage === 'process' ? 2 : 3]
          if (stage === 'play') {
            trigger.disabled = again.disabled = slow.disabled = false
            video.controls = true
            start()
          }
        }, delay),
      )
    }
  }
  slow.onclick = () => {
    video.playbackRate = video.playbackRate === 1 ? 0.5 : 1
    slow.ariaPressed = String(video.playbackRate === 0.5)
    if (video.ended) start()
  }
  again.onclick = start
  body.closest('dialog')!.addEventListener(
    'close',
    () => {
      timers.forEach(clearTimeout)
      video.pause()
    },
    { once: true },
  )
}
