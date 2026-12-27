// Turns the mentor Visualizer's own compiled Tailwind 4 stylesheet into a copy that only applies
// inside .viz-scope, so it can live next to Emple's Tailwind 3 without either one affecting the other.
//   node scripts/build-visualizer-css.mjs <built css of the mentor app>
// Regenerate (after `npm run build` in the mentor app) whenever its source changes.
import { readFileSync, writeFileSync } from 'node:fs'
import postcss from 'postcss'

// :not(#_) lifts every mentor rule above Emple's utilities of the same name (Tailwind 3 and 4 differ,
// e.g. space-y-*), while the rules keep their order among themselves.
const SCOPE = '.viz-scope:not(#_)'
const root = postcss.parse(readFileSync(process.argv[2], 'utf8'))

// Fonts are loaded by the Visualizer layout through next/font.
root.walkAtRules('font-face', (rule) => rule.remove())
root.walkRules((rule) => { if (/^\.__/.test(rule.selector) || rule.selector.includes('geist')) rule.remove() })

// Emple's CSS is not layered, and unlayered rules beat layered ones, so the layers are flattened:
// layer contents first in layer order, then the mentor's unlayered rules (which must keep winning).
const layered = []
for (const name of ['properties', 'theme', 'base', 'components', 'utilities']) {
  root.walkAtRules('layer', (layer) => {
    if (layer.params.trim() !== name) return
    layered.push(...(layer.nodes || []).map((node) => node.clone()))
    layer.remove()
  })
}
root.walkAtRules('layer', (layer) => layer.remove())
const unlayered = root.nodes.map((node) => node.clone())
root.removeAll()
root.append(...layered, ...unlayered)
// Emple's base styles cap every svg at max-width:100%, which lets icons shrink to nothing in narrow rows.
root.append(postcss.rule({ selector: 'svg', nodes: [postcss.decl({ prop: 'max-width', value: 'none' })] }))
// The mentor page starts from the browser's 16px; Emple shrinks its own body text on small screens.
root.append(postcss.rule({ selector: ':root', nodes: [postcss.decl({ prop: 'font-size', value: '1rem' })] }))

const scope = (selector) => {
  const s = selector.trim()
  if (/^(:root|:host|html|body)$/.test(s)) return SCOPE
  if (/^(:root|html|body)\b/.test(s)) return s.replace(/^(:root|html|body)/, SCOPE)
  if (s === '*') return `${SCOPE}, ${SCOPE} *`
  if (/^:{1,2}(before|after|backdrop|placeholder|selection|file-selector-button|-webkit|-moz)/.test(s)) return `${SCOPE} ${s}`
  return `${SCOPE} ${s}`
}
root.walkRules((rule) => {
  for (let p = rule.parent; p && p.type !== 'root'; p = p.parent) {
    if (p.type === 'rule') return // nested rules inherit the scope of their parent
    if (p.type === 'atrule' && p.name.endsWith('keyframes')) return
  }
  rule.selectors = [...new Set(rule.selectors.map(scope))]
})

// Tailwind 3 expresses translate/rotate/scale utilities through `transform`, Tailwind 4 through its own
// properties. Where both define the same class they would add up, so Emple's `transform` is cancelled.
// Inline transforms set by the animations still apply.
root.walkDecls(/^(translate|rotate|scale)$/, (decl) => {
  const rule = decl.parent
  for (let p = rule; p && p.type !== 'root'; p = p.parent) if (p.type === 'atrule' && p.name.endsWith('keyframes')) return
  if (!rule.some((node) => node.prop === 'transform')) rule.prepend(postcss.decl({ prop: 'transform', value: 'none' }))
})

const out = `/* GENERATED from the mentor Visualizer build by scripts/build-visualizer-css.mjs. Do not edit. */\n${root.toString()}\n`
writeFileSync(new URL('../src/features/visualizer/visualizer.css', import.meta.url), out)
console.log(`visualizer.css: ${out.length} bytes`)
