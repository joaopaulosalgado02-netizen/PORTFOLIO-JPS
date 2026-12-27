import { build } from 'vite'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const data = (name, mime) =>
  'data:image/' + mime + ';base64,' + readFileSync('public/' + name).toString('base64')
const assets = Object.fromEntries(
  readdirSync('public')
    .filter((n) => n.endsWith('.webp'))
    .map((n) => [n.slice(0, -5), data(n, 'webp')]),
)
const output = await build({
  configFile: false,
  build: {
    modulePreload: false,
    write: false,
    assetsInlineLimit: 2000000,
    cssCodeSplit: false,
    rolldownOptions: { input: 'main.ts', output: { format: 'iife', codeSplitting: false } },
  },
})
const files = (output[0] ?? output).output
const js = files.find((f) => f.type === 'chunk').code
const css = files.find((f) => f.fileName.endsWith('css')).source
const html = readFileSync('index.html', 'utf8')
  .replace('/mark.svg', data('mark.svg', 'svg+xml'))
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script>window.pics=' +
      JSON.stringify(assets) +
      ';' +
      js.replaceAll('</script', '<\\/script') +
      '</script>',
  )
writeFileSync(process.env.HTML_OUTPUT || 'Portfolio-JPS.html', html)
