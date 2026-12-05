import { h, useEffect } from '../react.js'
import { CAIT_UNIT_VAR } from '../helpers.js'
import { escapeRegExp } from '../rpc.js'

function Spinner() {
  return h('span', { className: 'cait-spinner', 'aria-hidden': true })
}

// SVG width/height attributes are fixed pixels; route them through the same
// unit as the CSS so icons grow with the panel.

function scaledLength(value) {
  return `calc(${value}px * var(${CAIT_UNIT_VAR}, 1))`
}

function Icon({ name, size = 16 }) {
  const paths = {
    plus: ['M8 3v10', 'M3 8h10'],
    upload: ['M8 11V2', 'M5 5l3-3 3 3', 'M2 12v1.5a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5V12'],
    download: ['M8 2v9', 'M5 8l3 3 3-3', 'M2 12v1.5a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5V12'],
    settings: ['M2 4h12', 'M2 8h12', 'M2 12h12', 'M5 2.5v3', 'M11 6.5v3', 'M7 10.5v3'],
    sliders: ['M2 5h12', 'M2 11h12', 'M6 3v4', 'M10 9v4'],
    chevronRight: ['M6 3l5 5-5 5'],
    chevronLeft: ['M10 3L5 8l5 5'],
    chevronDown: ['M3 6l5 5 5-5'],
    search: ['M7.2 12.4a5.2 5.2 0 1 0 0-10.4 5.2 5.2 0 0 0 0 10.4Z', 'M10.9 10.9L14 14'],
    sparkles: [
      'M8 2l1.3 3.7L13 7l-3.7 1.3L8 12l-1.3-3.7L3 7l3.7-1.3L8 2Z',
      'M13 12l.6 1.4L15 14l-1.4.6L13 16l-.6-1.4L11 14l1.4-.6L13 12Z',
    ],
    book: [
      'M2 3.5A1.5 1.5 0 0 1 3.5 2H7v12H3.5A1.5 1.5 0 0 1 2 12.5v-9Z',
      'M14 3.5A1.5 1.5 0 0 0 12.5 2H9v12h3.5a1.5 1.5 0 0 0 1.5-1.5v-9Z',
    ],
    database: [
      'M8 2c3.3 0 5.5.9 5.5 2s-2.2 2-5.5 2-5.5-.9-5.5-2S4.7 2 8 2Z',
      'M2.5 4v8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2V4',
      'M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2',
    ],
    close: ['M3 3l10 10', 'M13 3L3 13'],
    trash: ['M3 4h10', 'M6 4V2.5h4V4', 'M5 4l.6 9.5h4.8L11 4'],
    copy: ['M5.5 5.5h7v8h-7z', 'M3.5 3.5h7v2'],
    file: ['M4 1.5h5L13 5v9.5H4z', 'M9 1.5V5h4'],
    refresh: ['M13 8a5 5 0 1 1-1.5-3.6', 'M13 2v3h-3'],
    arrowUp: ['M8 13V3', 'M4 7l4-4 4 4'],
    arrowDown: ['M8 3v10', 'M4 9l4 4 4-4'],
    arrowRight: ['M2 8h11', 'M9 4l4 4-4 4'],
    arrowLeft: ['M14 8H3', 'M7 4L3 8l4 4'],
    swap: ['M3 4h8', 'M8.5 1.8L11 4l-2.5 2.2', 'M13 12H5', 'M7.5 9.8L5 12l2.5 2.2'],
  arrowUp: ['M8 13V3', 'M4 7l4-4 4 4'],
  arrowDown: ['M8 3v10', 'M4 9l4 4 4-4'],
    play: ['M4 2l9 6-9 6z'],
    globe: [
      'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12Z',
      'M2.5 8h11',
      'M8 2c2 2 2 10 0 12',
      'M8 2c-2 2-2 10 0 12',
    ],
    alert: ['M8 2L14 13H2L8 2Z', 'M8 6v3.5', 'M8 11.5v.2'],
    save: ['M3 2h8l2 2v10H3z', 'M5 2v4h6V2', 'M5 14v-4h6v4'],
    pencil: ['M11 2.5l2.5 2.5-8 8L2 14l1-3.5 8-8Z', 'M9.5 4l2.5 2.5'],
    languages: [
      'M2 4h7',
      'M5.5 4v2c0 2-1.5 4-3.5 5',
      'M4 8c0 1.5 2 3 4.5 3.5',
      'M9 13l3-7 3 7',
      'M10 11h4',
    ],
    check: ['M3 8.5l3.2 3.2L13 4.3'],
    align: ['M2 5h8', 'M2 11h5', 'M12 3v10', 'M10 11l2 2 2-2'],
    folder: ['M2 4h4l1.5 2H14v6.5H2z'],
    chart: ['M3 13V8', 'M8 13V3', 'M13 13V6', 'M2 14h12'],
    message: ['M2 3h12v8H8l-3 3v-3H2z'],
    lock: ['M4 7h8v6H4z', 'M6 7V5a2 2 0 0 1 4 0v2'],
    unlock: ['M4 7h8v6H4z', 'M6 7V5a2 2 0 0 1 3.8-1'],
  }
  const shape = paths[name] || paths.file
  return h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 16 16',
      fill: 'none',
      style: { width: scaledLength(size), height: scaledLength(size), flex: '0 0 auto' },
      stroke: 'currentColor',
      strokeWidth: 1.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      focusable: false,
    },
    shape.map((d, index) =>
      h('path', {
        key: index,
        d,
        ...(name === 'play' ? { fill: 'currentColor', stroke: 'none' } : {}),
      }),
    ),
  )
}

function CaitMark({ size = 16 }) {
  return h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 32 32',
      fill: 'none',
      style: { width: scaledLength(size), height: scaledLength(size), flex: '0 0 auto' },
      'aria-hidden': true,
      focusable: false,
    },
    h('path', {
      d: 'M7.2 3.8H15.6L19.6 7.8V22.2C19.6 23.97 18.17 25.4 16.4 25.4H7.2C5.43 25.4 4 23.97 4 22.2V7C4 5.23 5.43 3.8 7.2 3.8Z',
      fill: 'var(--dsw-alias-bg-base, #ffffff)',
      stroke: 'currentColor',
      strokeWidth: 2.1,
      strokeLinejoin: 'round',
    }),
    h('path', {
      d: 'M15.6 3.8V7.8H19.6',
      stroke: 'currentColor',
      strokeWidth: 2.1,
      strokeLinejoin: 'round',
    }),
    h('path', {
      d: 'M7.8 12H15.4',
      stroke: 'currentColor',
      strokeWidth: 2.1,
      strokeLinecap: 'round',
    }),
    h('path', {
      d: 'M9 17H14.2',
      stroke: 'currentColor',
      strokeWidth: 2.1,
      strokeLinecap: 'round',
      opacity: 0.6,
    }),
    h('path', {
      d: 'M25.4 16.8C25.75 20.1 27.7 21.85 30.8 22.2C27.7 22.55 25.75 24.3 25.4 27.6C25.05 24.3 23.1 22.55 20 22.2C23.1 21.85 25.05 20.1 25.4 16.8Z',
      fill: 'var(--dsw-alias-brand-primary, currentColor)',
    }),
  )
}

function highlightSource(text, hits) {
  const terms = [...new Set((hits || []).map((hit) => hit.term).filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  )
  if (!terms.length) return text
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi')
  return String(text)
    .split(pattern)
    .map((part, index) => {
      const hit = (hits || []).find(
        (item) => item.term.toLowerCase() === String(part).toLowerCase(),
      )
      if (!hit) return part
      return h('mark', { key: `m${index}`, title: `${hit.term} → ${hit.target}` }, part)
    })
}

function Modal({ title, children, onClose, wide, tone }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return h(
    'div',
    {
      className: 'cait-overlay',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose()
      },
    },
    h(
      'div',
      {
        className: `cait-modal${wide ? ' cait-modal-wide' : ''}${tone ? ` is-${tone}` : ''}`,
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': title,
      },
      h(
        'div',
        { className: 'cait-modal-head' },
        h('h3', null, title),
        h(
          'button',
          { className: 'cait-iconbtn', onClick: onClose, 'aria-label': 'Close' },
          h(Icon, { name: 'close', size: 14 }),
        ),
      ),
      h('div', { className: 'cait-modal-body' }, children),
    ),
  )
}

function Toast({ toast }) {
  const icon = toast.kind === 'error' ? 'alert' : toast.kind === 'info' ? 'sparkles' : 'check'
  return h(
    'div',
    { className: `cait-toast cait-toast-${toast.kind || 'success'}`, role: 'status' },
    h(Icon, { name: icon, size: 14 }),
    h('span', null, toast.message),
    toast.action
      ? h(
          'button',
          {
            type: 'button',
            className: 'cait-toast-action',
            onClick: () => toast.action.onClick(),
          },
          toast.action.label,
        )
      : null,
  )
}

export { Spinner, scaledLength, Icon, CaitMark, highlightSource, Modal, Toast }
