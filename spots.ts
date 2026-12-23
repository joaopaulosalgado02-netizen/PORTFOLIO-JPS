import { reveal } from './motion'
import './spots.css'
import stationery from './media/p0.webp'
import engineer from './media/engineer.webp'
type Point = { desk: number[]; phone: number[]; pt: string[]; en: string[] }
const points: Point[][] = [
  [
    {
      desk: [40, 48, 8, 45],
      phone: [86, 39, 35, 32],
      pt: [
        'Título em duas vozes',
        'A primeira parte identifica o produto. O trecho em itálico e rosa destaca a personalização, com o mesmo ritmo no celular.',
      ],
      en: [
        'Two voices in one heading',
        'The first words describe the product. Pink italics highlight personalization, with the same rhythm on mobile.',
      ],
    },
    {
      desk: [87, 48, 85, 92],
      phone: [80, 87, 59, 99],
      pt: [
        'Textura no primeiro plano',
        'No computador, a foto mostra a espiral, o papel e a capa. No celular, os botões vêm antes da imagem para que o pedido fique ao alcance do polegar.',
      ],
      en: [
        'Texture up close',
        'The desktop photo shows the binding, paper and cover. On mobile the actions come first, keeping the order button within reach.',
      ],
    },
    {
      desk: [45, 71, 8, 88],
      phone: [80, 70, 39, 69],
      pt: [
        'Dois caminhos para o pedido',
        'O botão preenchido abre o catálogo. Quem já sabe o que quer pode ir direto ao orçamento. Experimente selecionar os produtos na demonstração.',
      ],
      en: [
        'Two ways to order',
        'The solid button opens the catalog. Visitors who know what they want can jump to a quote. Try choosing the products in the demo.',
      ],
    },
  ],
  [
    {
      desk: [50, 14, 49, 5],
      phone: [77, 13, 89, 6],
      pt: [
        'Navegação compacta',
        'O menu reúne as páginas e mantém o contato em destaque. Na tela estreita, os links ficam atrás do ícone de menu para preservar espaço para a leitura.',
      ],
      en: [
        'Compact navigation',
        'The menu groups pages and highlights contact. On small screens the links move behind a menu icon to leave room for reading.',
      ],
    },
    {
      desk: [45, 69, 6, 86],
      phone: [85, 75, 45, 64],
      pt: [
        'Contato ou pesquisa',
        'A conversa no WhatsApp recebe mais contraste. O segundo botão leva à lista de serviços, onde termos como NR-12 ajudam a encontrar uma área específica.',
      ],
      en: [
        'Contact or research',
        'WhatsApp gets the strongest contrast. The other button leads to the services list, where terms such as NR-12 help narrow down the search.',
      ],
    },
    {
      desk: [89, 48, 75, 45],
      phone: [85, 89, 67, 98],
      pt: [
        'A pessoa por trás do serviço',
        'O retrato em campo e a identificação do engenheiro ligam a apresentação à prática profissional. No celular, a foto vem depois das ações principais.',
      ],
      en: [
        'The person behind the work',
        'An on-site portrait and the engineer’s name connect the introduction to the work itself. On mobile the photo follows the main actions.',
      ],
    },
  ],
  [
    {
      desk: [82, 9, 99, 3],
      phone: [74, 10, 95, 2],
      pt: [
        'Da página para o aplicativo',
        'O acesso acompanha a marca no topo. Ao abrir a plataforma, o usuário escolhe seu perfil. Veja a tela de entrada sem fazer login.',
      ],
      en: [
        'From site to app',
        'Platform access stays at the top with the wordmark. Preview the sign-in page and its three profiles without logging in.',
      ],
    },
    {
      desk: [52, 26, 50, 35],
      phone: [76, 25, 52, 28],
      pt: [
        'Identidade em campo',
        'O símbolo laranja é o ponto de partida. O vídeo de quadra dá contexto à promessa de replay antes de qualquer explicação técnica.',
      ],
      en: [
        'Identity on the court',
        'The orange symbol anchors the page. Court footage puts instant replay into context before any technical explanation.',
      ],
    },
    {
      desk: [66, 75, 51, 95],
      phone: [82, 70, 50, 90],
      pt: [
        'Da jogada ao replay',
        'O botão verde aciona a captura do lance. Em “Testar replay”, você experimenta essa sequência em uma simulação local.',
      ],
      en: [
        'From play to replay',
        'The green button triggers capture. Try the sequence locally with “Try replay”.',
      ],
    },
  ],
  [
    {
      desk: [22, 30, 12, 12],
      phone: [44, 29, 11, 20],
      pt: [
        'Um acesso para cada perfil',
        'Usuários, proprietários e administradores entram pela mesma tela. A faixa laranja indica o perfil selecionado.',
      ],
      en: [
        'A place for every role',
        'Users, owners and admins share the same entry page. The highlighted option shows the selected role.',
      ],
    },
    {
      desk: [75, 54, 87, 60],
      phone: [83, 56, 87, 48],
      pt: [
        'Entrar na plataforma',
        'O botão de entrada identifica o perfil antes de prosseguir. Esta imagem é uma captura do aplicativo público. O portfólio não recebe credenciais.',
      ],
      en: [
        'Sign-in action',
        'The action names the role before sign-in. This is a screenshot of the public app. The portfolio collects no credentials.',
      ],
    },
    {
      desk: [58, 75, 50, 85],
      phone: [83, 77, 50, 82],
      pt: [
        'O caminho de volta',
        'Quem chega pelo aplicativo pode conhecer a plataforma antes de criar uma conta. Volte à página de apresentação para comparar.',
      ],
      en: [
        'The way back',
        'Visitors can learn about the platform before creating an account. Return to the landing page to compare.',
      ],
    },
  ],
]
export function installSpots(
  page: HTMLElement,
  index: number,
  en: boolean,
  change: (app: boolean) => void,
) {
  const area = page.querySelector<HTMLElement>('.image-area')!
  const story = page.querySelector<HTMLElement>('.explanation')!
  const overview = page.querySelector<HTMLElement>('.overview')!
  let pointsIndex = index
  const buttons = points[index].map((point, k) => {
    const btn = document.createElement('button')
    btn.className = 'spot'
    btn.textContent = '+'
    btn.setAttribute('aria-label', (en ? 'Zoom in on ' : 'Ampliar ') + (en ? point.en : point.pt)[0])
    btn.onclick = () => select(k)
    area.append(btn)
    return btn
  })
  let current = -1,
    phone = false
  const out = document.createElement('button')
  out.className = 'zoom-out'
  out.textContent = en ? '−  Zoom out' : '−  Voltar à tela'
  out.hidden = true
  area.append(out)
  out.onclick = () => reset()
  function coords(k: number) {
    return points[pointsIndex][k][phone ? 'phone' : 'desk']
  }
  function select(k: number) {
    current = k
    const [, , x, y] = coords(k)
    const [title, copy] = points[pointsIndex][k][en ? 'en' : 'pt']
    area.style.setProperty('--x', x + '%')
    area.style.setProperty('--y', y + '%')
    const photo = phone && ((index === 0 && k === 1) || (index === 1 && k === 2))
    area.style.setProperty('--factor', phone ? '1.13' : index === 2 && k === 1 ? '1.48' : '1.92')
    if (photo) area.style.setProperty('--photo', 'url(' + (index === 0 ? stationery : engineer) + ')')
    area.classList.toggle('photo', photo)
    area.classList.add('zoomed')
    buttons.forEach((b) => (b.hidden = true))
    out.hidden = false
    overview.hidden = true
    story.hidden = false
    reveal(story, 9)
    story.innerHTML = `<strong>${title}</strong><p>${copy}</p>`
    if ((pointsIndex === 2 && k === 0) || (pointsIndex === 3 && k === 2)) {
      const link = document.createElement('button')
      link.className = 'jump'
      link.textContent =
        pointsIndex === 2
          ? en
            ? 'View app →'
            : 'Ver aplicativo →'
          : en
            ? 'View landing page →'
            : 'Ver landing page →'
      link.onclick = () => {
        change(pointsIndex === 2)
        buttons[0].focus({ preventScroll: true })
      }
      story.append(link)
    }
    out.focus({ preventScroll: true })
    if (matchMedia('(max-width:850px)').matches)
      page.querySelector('.exhibit')!.scrollIntoView({ block: 'start' })
  }
  function reset(focus = true) {
    if (current < 0) return false
    area.classList.remove('zoomed', 'photo')
    buttons.forEach((b) => (b.hidden = false))
    out.hidden = true
    story.hidden = true
    overview.hidden = false
    if (focus) reveal(overview, 7)
    if (focus) buttons[current].focus({ preventScroll: true })
    current = -1
    return true
  }
  function layout(isPhone: boolean, app = false) {
    reset(false)
    phone = isPhone
    pointsIndex = app ? 3 : index
    buttons.forEach((btn, k) => {
      btn.setAttribute(
        'aria-label',
        (en ? 'Zoom in on ' : 'Ampliar ') + points[pointsIndex][k][en ? 'en' : 'pt'][0],
      )
      const [x, y] = coords(k)
      btn.style.left = x + '%'
      btn.style.top = y + '%'
    })
  }
  return { layout, reset }
}
