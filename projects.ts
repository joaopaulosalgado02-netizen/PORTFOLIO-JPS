export const projects = [
  {
    name: 'DiPaula',
    tag: ['Papelaria criativa', 'Creative stationery'],
    tech: 'Astro · TypeScript · Tailwind CSS · GSAP',
    description: [
      'Uma vitrine para quem procura papelaria personalizada. Os filtros ajudam a comparar produtos e a gaveta de orçamento mantém a seleção à vista enquanto a pessoa continua explorando o catálogo.',
      'A storefront for custom stationery. Filters help visitors compare products, and a quote drawer keeps their selection in view while they browse the catalog.',
    ],
    detail: [
      'Na hora de pedir o orçamento, o site organiza os dados em uma mensagem para o WhatsApp. A equipe recebe o contexto do pedido logo no início da conversa.',
      'When visitors request a quote, the site prepares a WhatsApp message with their details. The team has the order context from the first message.',
    ],
  },
  {
    name: 'FCEMP',
    tag: ['Engenharia e perícias', 'Engineering & inspections'],
    tech: 'HTML · CSS · JavaScript · Python · Playwright',
    description: [
      'A FCEMP reúne serviços de engenharia mecânica e perícias. Organizei o site em duas frentes para que o visitante possa consultar os serviços ou se aprofundar em um assunto pelo blog.',
      'FCEMP provides mechanical engineering and inspection services. I organized the website around two paths so visitors can explore services or go deeper through the blog.',
    ],
    detail: [
      'Um script em Python gera as páginas dos artigos antes da publicação. Assim, o blog e as páginas de serviços funcionam na mesma hospedagem estática. Os testes no navegador usam Playwright.',
      'A Python script builds article pages before publication. The blog and the services run on the same static hosting. Browser tests use Playwright.',
    ],
  },
  {
    name: 'Kovenza Sports',
    tag: ['Replay esportivo', 'Sports replay'],
    tech: 'React · Flutter Web · Vídeo',
    description: [
      'Criei a Kovenza Sports com o Kauan. Na quadra, o jogador aperta um botão para guardar o lance. No aplicativo, ele pode rever e compartilhar a jogada.',
      'Kauan and I created Kovenza Sports. Players press a button on the court to capture a play, then watch and share it in the app.',
    ],
    detail: [
      'A página explica o sistema para jogadores e donos de quadras. O botão de acesso leva ao app em Flutter Web, com entradas para usuário, proprietário e administrador.',
      'The landing page explains the system to players and venue owners. The platform button opens a Flutter web app with separate entry points for users, owners and administrators.',
    ],
  },
]
