import { h } from '../react.js'

// Locale strings carry `{brand}` where the product name belongs. Rendering the
// name as a node lets CSS give it its own weight and colour, which a plain
// string inside a larger sentence cannot do.
export function withBrand(t, text) {
  const brand = t('app.title')
  const parts = String(text ?? '').split('{brand}')
  const nodes = []
  parts.forEach((part, index) => {
    if (part) nodes.push(part)
    if (index < parts.length - 1) {
      nodes.push(h('strong', { key: `brand-${index}`, className: 'cait-brand-inline' }, brand))
    }
  })
  return nodes
}
