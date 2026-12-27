import { overlay } from './source'
import './legal.css'

const email = '<a href="mailto:joaopsalgs@gmail.com">joaopsalgs@gmail.com</a>'
const privacy = [
  [
    'Política de Privacidade',
    'Sou João Paulo, responsável por este portfólio e pelo uso dos dados que você compartilha comigo. Você pode conhecer meus projetos sem criar uma conta.',
    [
      'Preferências no navegador',
      'Salvo o tema e a escolha de movimento no armazenamento local do seu navegador, nas chaves jps-theme e jps-motion. Esses ajustes ficam no dispositivo até você alterá-los ou limpar os dados do site. O código do portfólio não inclui rastreadores de publicidade.',
    ],
    [
      'O que acontece nas demonstrações',
      'O orçamento da DiPaula, as buscas da FCEMP e o replay da Kovenza Sports funcionam no seu navegador. O nome da capa e as observações servem para montar uma prévia local. A demonstração não envia pedidos nem mensagens. O replay usa um vídeo de exemplo e não acessa sua câmera.',
    ],
    [
      'Quando você entra em contato',
      'Se você me escrever, uso o nome, os dados de contato e as informações do projeto que decidir enviar para responder e, a seu pedido, preparar uma proposta. Em negociações, a base é a realização de procedimentos preliminares a um contrato. Para dúvidas gerais, considero o interesse legítimo de responder à sua solicitação, respeitando seus direitos.',
    ],
    [
      'Hospedagem e serviços externos',
      'A Vercel hospeda o site e pode processar dados técnicos como endereço IP, horário e página solicitada para entregar o conteúdo e proteger o serviço. Esse processamento pode ocorrer fora do Brasil. Consulte a <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">política da Vercel</a>. Ao abrir o LinkedIn, o GitHub, o Instagram, o WhatsApp ou sites dos projetos, valem as políticas desses serviços.',
    ],
    [
      'Prazos e direitos',
      'Mantenho as conversas pelo tempo necessário para atender ao seu pedido, acompanhar a negociação ou cumprir obrigações legais e resguardar direitos. Você pode solicitar confirmação, acesso, correção, informações sobre compartilhamento e, quando cabível, exclusão ou oposição ao tratamento. Também pode recorrer à Autoridade Nacional de Proteção de Dados (ANPD).',
    ],
    [
      'Contato',
      `Para exercer seus direitos pela LGPD ou tirar dúvidas, escreva para ${email}. Informe qual pedido deseja fazer e por qual canal conversamos.`,
    ],
  ],
  [
    'Privacy Policy',
    'I’m João Paulo. I manage this portfolio and the personal information you share with me. You can browse my work without an account.',
    [
      'Browser preferences',
      'I store your theme and motion preferences locally in your browser under jps-theme and jps-motion. They stay on your device until you change them or clear site data. The portfolio code includes no advertising trackers.',
    ],
    [
      'Interactive demos',
      'The DiPaula quote, FCEMP searches and Kovenza Sports replay run in your browser. The cover name and notes create a local preview. The demo sends no orders or messages. The replay uses a sample video and does not access your camera.',
    ],
    [
      'Contacting me',
      'I use the name, contact details and project information you choose to send to reply and prepare a proposal at your request. For negotiations, the legal basis is taking steps at your request before entering a contract. For general inquiries, I rely on my legitimate interest in responding, subject to your rights.',
    ],
    [
      'Hosting and third parties',
      'Vercel hosts this portfolio and may process technical data such as your IP address, request time and page requested to serve and secure the site. Processing may take place outside Brazil. See <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel’s privacy notice</a>. LinkedIn, GitHub, Instagram, WhatsApp and linked project sites have their own privacy policies.',
    ],
    [
      'Retention and rights',
      'I keep correspondence as long as needed to address your request, follow up on proposals, comply with legal obligations or protect legal rights. You can request confirmation, access, corrections and information about sharing. Where applicable, you can also request deletion or object to processing. You may contact Brazil’s data protection authority (ANPD).',
    ],
    [
      'Contact',
      `To exercise your rights under Brazil’s LGPD or ask a question, write to ${email}. Please describe your request and how we communicated.`,
    ],
  ],
] as const
const terms = [
  [
    'Termos de Serviço',
    'Neste portfólio, apresento meu trabalho com design de interfaces, sites e aplicativos. Você pode explorar os projetos e falar comigo sobre uma ideia.',
    [
      'Demonstrações e simulações',
      'O orçamento da DiPaula usa valores ilustrativos e não cria um pedido. A busca da FCEMP apresenta exemplos de serviços e não substitui uma avaliação técnica. O replay da Kovenza Sports usa uma gravação de exemplo. Nenhuma dessas demonstrações contrata um serviço ou processa um pagamento.',
    ],
    [
      'Como funciona uma proposta',
      'Para iniciar uma conversa, conte o que deseja criar, para quem e em qual prazo. O contato pelo portfólio não reserva uma data nem confirma um preço. Para cada projeto, combinamos por escrito o escopo, as entregas, o cronograma, os valores e as condições de pagamento antes do início do trabalho.',
    ],
    [
      'Revisões, entrega e suporte',
      'A proposta de cada projeto define as revisões, as responsabilidades de cada parte, os direitos de uso e o suporte após a entrega. Mudanças de escopo podem alterar o prazo e o valor. Combinamos esses ajustes antes de executá-los.',
    ],
    [
      'Autoria e uso do material',
      'O design e o conteúdo autoral deste portfólio são de João Paulo. A Kovenza Sports é um projeto em parceria com Kauan. Marcas, imagens e materiais dos clientes e parceiros pertencem aos respectivos titulares. Você pode compartilhar os links. Para reutilizar material protegido, observe a licença aplicável ou peça autorização ao titular, ressalvados os usos permitidos por lei.',
    ],
    [
      'Links e direitos',
      'Os sites e aplicativos externos têm condições próprias. Estes termos não limitam direitos garantidos pela legislação brasileira, inclusive os do consumidor quando aplicáveis.',
    ],
    [
      'Fale comigo',
      `Para conversar sobre um projeto ou esclarecer estes termos, envie um e-mail para ${email}.`,
    ],
  ],
  [
    'Terms of Service',
    'This portfolio presents my work in interface design, websites and apps. You can explore examples and contact me about a project.',
    [
      'Demos and simulations',
      'The DiPaula quote uses illustrative prices and places no order. The FCEMP search shows examples of services and cannot replace a technical assessment. The Kovenza Sports replay uses a sample recording. The demos do not book services or process payments.',
    ],
    [
      'Project proposals',
      'Tell me what you want to build, who it is for and when you need it. Contacting me does not reserve a date or confirm a price. Before work begins, we agree in writing on the scope, deliverables, schedule, fees and payment terms.',
    ],
    [
      'Revisions, delivery and support',
      'Each proposal defines revisions, responsibilities, usage rights and support after delivery. Changes in scope may affect timing and costs. We agree on changes before implementing them.',
    ],
    [
      'Credits and permissions',
      'João Paulo created the original design and content of this portfolio. I built Kovenza Sports with Kauan. Clients and partners retain rights to their respective brands, images and materials. You can share links. To reuse protected materials, follow the applicable license or ask the rights holder for permission, subject to uses allowed by law.',
    ],
    [
      'External links and rights',
      'External websites and apps have their own terms. These terms do not limit rights guaranteed by Brazilian law, including consumer rights where applicable.',
    ],
    ['Get in touch', `For a project inquiry or a question about these terms, email ${email}.`],
  ],
] as const

export function openLegal(isTerms: boolean, en: boolean) {
  const [title, lead, ...sections] = (isTerms ? terms : privacy)[Number(en)]
  const panel = overlay(
    'legal',
    `
  <div class="legal-head">
    <span class="mono">João Paulo</span>
    <button data-dismiss autofocus aria-label="${en ? 'Close' : 'Fechar'}"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="1.6"/></svg></button>
  </div>
  <div class="legal-copy" tabindex="0" role="region" aria-label="${title}">
   <h2>${title}</h2><time datetime="2026-12-26">${en ? 'Updated December 26, 2026' : 'Atualizado em 26 de dezembro de 2026'}</time>
   <p>${lead}</p>
   ${sections.map(([head, body]) => `<section><h3>${head}</h3><p>${body}</p></section>`).join('')}
  </div>`,
  )
  panel.lang = en ? 'en' : 'pt-BR'
  return panel
}
