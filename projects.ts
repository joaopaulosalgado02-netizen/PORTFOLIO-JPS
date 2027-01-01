type Copy = [string, string]
type Project = {
  name: string
  tag: Copy
  tech: string
  description: Copy
  detail: Copy
  url?: string
}
export const projects: Project[] = [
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

  {
    name: 'Fitness',
    tag: ['Academia de bairro', 'Neighborhood gym'],
    url: 'https://fitness-academia-bbwjqxqtqa-wl.a.run.app/',
    tech: 'HTML · CSS · JavaScript',
    description: [
      'Como é treinar aqui pela primeira vez? Na Fitness, de Carmo do Rio Verde, o visitante conhece a sala de musculação e vê como o professor acompanha o treino.',
      'What does a first workout look like? At Fitness in Carmo do Rio Verde, visitors can explore the weight room and see how a coach guides them through training.',
    ],
    detail: [
      'A mensalidade e os horários aparecem logo na abertura. Para tirar dúvidas ou marcar uma visita, basta escolher a opção que já inicia a conversa no WhatsApp.',
      'The monthly fee and opening hours appear up front. Visitors can start a WhatsApp conversation to ask a question or arrange a visit.',
    ],
  },
  {
    name: 'Amora',
    tag: ['Ateliê floral', 'Floral studio'],
    url: 'https://amora-floral-bbwjqxqtqa-wl.a.run.app/',
    tech: 'HTML · CSS · JavaScript',
    description: [
      'Na Amora, o pedido começa pela ocasião. Quem procura um presente pode explorar a coleção ou montar um buquê em três escolhas.',
      'At Amora, finding a gift starts with the occasion. Visitors can browse the collection or create a bouquet in three steps.',
    ],
    detail: [
      'Ao rolar a página, as partes do buquê se separam para mostrar flores, folhagens e acabamento. A pessoa pode levar sua seleção para o WhatsApp.',
      'As the page scrolls, the bouquet comes apart to reveal flowers, greenery and finishing touches. Shoppers can send their selection via WhatsApp.',
    ],
  },
  {
    name: 'papelaria.',
    tag: ['Catálogo editorial', 'Editorial catalog'],
    url: 'https://papelaria-modelo-bbwjqxqtqa-wl.a.run.app/',
    tech: 'HTML · CSS · JavaScript',
    description: [
      'Um catálogo para escolher materiais de estudo e trabalho. Cada produto ganha a página inteira, com foto, preço e opções de compra no mesmo lugar.',
      'A catalog for study and work essentials. Each product gets a full page, with its photo, price and buying options in one place.',
    ],
    detail: [
      'O visitante pode passar de um item para outro sem perder a sacola. No fim, o site organiza o pedido para enviar pelo WhatsApp.',
      'Visitors can move between products while keeping their shopping bag intact. The site prepares the order for WhatsApp.',
    ],
  },
  {
    name: 'Casa Pet',
    tag: ['Banho e tosa', 'Pet grooming'],
    url: 'https://casa-pet-modelo-bbwjqxqtqa-wl.a.run.app/',
    tech: 'HTML · CSS · JavaScript',
    description: [
      'Quanto custa o banho para o meu cachorro? A Casa Pet deixa o tutor escolher o porte do animal para consultar os preços antes de agendar.',
      'How much is a bath for my dog? Casa Pet lets owners select their pet’s size to check prices before booking.',
    ],
    detail: [
      'O comparador de antes e depois mostra o resultado da tosa. O tutor pode conhecer as etapas de cuidado e pedir um horário pelo WhatsApp.',
      'A draggable before-and-after comparison shows the grooming result. Owners can explore each step of care and request an appointment via WhatsApp.',
    ],
  },
]
