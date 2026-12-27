# Portfólio JPS

Portfólio bilíngue de João Paulo. A página combina o Fluxo de 112 mil partículas em Three.js e GLSL, transições GSAP, curvas de nível e duas formas de explorar os projetos. Em **Design**, os pontos sobre cada captura ampliam detalhes. Em **Código**, as marcações revelam medidas e trechos da implementação.

## Projetos

- **DiPaula** — catálogo com filtros, simulação de orçamento, quantidades, capa personalizada e prévia da mensagem. Os valores iniciais são ilustrativos. A demonstração não transmite pedidos.
- **FCEMP** — busca por serviço, sigla ou atividade em oito áreas de engenharia.
- **[Kovenza Sports](https://kovenzasports.com.br/)** — projeto de João Paulo e Kauan. Compare a apresentação pública com a entrada do [aplicativo web](https://kovenzasports.com.br/app/). A experiência de replay simula um feed com um trecho do vídeo da página pública. Não acessa câmeras, contas ou partidas reais.

As imagens representam os projetos dos respectivos titulares. As demonstrações foram adaptadas para este portfólio. Os trechos apresentados em Código pertencem ao próprio portfólio.

## Contato e privacidade

O rodapé reúne o e-mail, LinkedIn, GitHub, Instagram, WhatsApp e a navegação interna. Os links `#privacidade` e `#termos` abrem os documentos em português. Use `#privacy` e `#terms` para as versões em inglês. O texto e a data de atualização ficam em `legal.ts`. Revise as duas línguas se mudar os serviços, as formas de coleta ou a hospedagem.

## Desenvolvimento

Use Node.js 22.12+ ou 24 e npm.

```sh
npm ci
npm run dev
```

### Versão para hospedagem

```sh
npm run build
npm run preview -- --port 3000
```

O build valida o TypeScript e prepara os arquivos estáticos em `dist/`. Em hospedagens como a Vercel, selecione Vite, comando `npm run build` e diretório de saída `dist`. Não há backend nem variáveis secretas.

### HTML independente

```sh
npm run offline
```

Abra `Portfolio-JPS.html` diretamente em um navegador com JavaScript. Fontes, CSS, imagens, vídeo e scripts ficam incorporados ao arquivo. Os links para outros sites precisam de internet. O HTML em `dist/` é destinado a um servidor HTTP.

## Testes

Os testes usam Playwright com Chromium. A variável `CHROME` pode indicar o executável quando ele não está em `/usr/bin/chromium`.

- `npm run check` gera os dois builds e testa as demonstrações com a rede desativada.
- Com a prévia ativa, `node test-motion.mjs` verifica o Fluxo com WebGL, Canvas 2D e sem contexto gráfico, a pausa, a retomada e a escolha persistente. Use `OFFLINE=1 node test-motion.mjs` para conferir a versão independente.
- Com a prévia na porta 3000, execute `npm test` para verificar navegação, idioma, som, acessibilidade por teclado e alternativa sem WebGL. Execute `node features.mjs` para testar também o tema, o modo Código e as demonstrações na versão hospedada. A variável `URL` permite trocar o endereço local.

- `node test-footer.mjs` verifica as rotas, os idiomas, o nome exibido, o LinkedIn, a navegação pelo histórico e os estados de carregamento em rede lenta.

- `node test-navigation.mjs` verifica os menus do topo e do rodapé no computador e no celular, a chegada do foco às seções e os atalhos com animações pausadas.

## Organização

- `index.html`, `main.ts` e `interface.ts` definem a navegação, o tema e o conteúdo pessoal.
- `projects.ts`, `gallery.ts` e `spots.ts` controlam a galeria e o zoom em cada dispositivo.
- `demo.ts`, `flows.ts` e `replay.ts` implementam as interações dos três projetos.
- `source.ts` seleciona os trechos exibidos no inspetor.
- `flux.ts` e `sculpture.ts` desenham o Fluxo em WebGL 2. O clique reúne as partículas no desenho da marca jps. Outro clique solta a corrente. Arraste ou use as setas para girar. Enter e espaço também acionam a transformação.
- `flow-control.ts` controla gestos, rotação, interpolação e suspensão fora da tela. `particles.ts` gera a assinatura tipográfica e uma versão animada de 13 mil partículas em Canvas 2D quando o WebGL 2 fica indisponível. Sem nenhum contexto gráfico, duas imagens por tema preservam o clique.
- `motion.ts` unifica a preferência de movimento para a página, o Fluxo, as demos e a galeria. O controle ao lado da instrução de gesto liga e pausa as animações. As animações começam ativas, inclusive quando o sistema pede movimento reduzido. Só a pausa escolhida no site desativa o movimento por padrão nas próximas visitas.
- `terrain.mjs` calcula um relevo sintético e extrai curvas de nível com [D3 Contour](https://d3js.org/d3-contour). Execute `npm run terrain` após editar o gerador.
- `public/` e `media/` guardam as capturas e mídias usadas. As fontes são locais. Os avisos de licença estão em `licenses/`.

O tema e a escolha de movimento ficam salvos no navegador quando o armazenamento local está disponível. A tecla Esc sai do zoom, fecha o painel atual ou retorna à galeria.
