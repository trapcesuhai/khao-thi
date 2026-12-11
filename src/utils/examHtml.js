import '../styles/exam-html.css'

const TAG_IN_TEXT = /<\s*\/?\s*[a-z]/i

function promoteLiteralHtml(root) {
  let guard = 0
  let changed = true
  while (changed && guard < 5) {
    changed = false
    guard += 1
    const nodes = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let current = walker.nextNode()
    while (current) {
      nodes.push(current)
      current = walker.nextNode()
    }
    for (const node of nodes) {
      let text = node.textContent || ''
      for (let i = 0; i < 3 && text.includes('&lt;'); i += 1) {
        const area = document.createElement('textarea')
        area.innerHTML = text
        if (!area.value || area.value === text) break
        text = area.value
      }
      if (!TAG_IN_TEXT.test(text)) continue
      const holder = document.createElement('template')
      holder.innerHTML = text
      const hasElement = Array.from(holder.content.childNodes).some((child) => child.nodeType === Node.ELEMENT_NODE)
      if (!hasElement) continue
      node.replaceWith(holder.content)
      changed = true
    }
  }
}

function normalizeRuby(root) {
  root.querySelectorAll('ruby').forEach((ruby) => {
    const reading = (
      ruby.getAttribute('data-furigana')
      || [...ruby.querySelectorAll('rt')].map((rt) => rt.textContent || '').join('')
    ).replace(/\s+/g, '').trim()
    const clone = ruby.cloneNode(true)
    clone.querySelectorAll('rt, rp').forEach((el) => el.remove())
    const kanji = (ruby.getAttribute('data-kanji') || clone.textContent || '').replace(/\uFEFF/g, '').trim()
    if (!kanji) return
    ruby.classList.add('ql-furigana')
    ruby.setAttribute('data-kanji', kanji)
    ruby.replaceChildren(document.createTextNode(kanji))
    if (!reading) {
      ruby.removeAttribute('data-furigana')
      return
    }
    ruby.setAttribute('data-furigana', reading)
    const rt = document.createElement('rt')
    rt.textContent = reading
    ruby.append(rt)
  })
}

/** Biến HTML bị escape (ví dụ &lt;p&gt;どちら&lt;/p&gt;) thành HTML thật để v-html render được. */
export function prepareExamHtml(html) {
  if (!html) return ''
  const current = String(html)
  if (typeof document === 'undefined') return current

  const root = document.createElement('div')
  root.innerHTML = current
  promoteLiteralHtml(root)
  normalizeRuby(root)
  root.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'))
  return root.innerHTML
}

export function cleanQuestionHtml(html) {
  return prepareExamHtml(html)
    .replace(/<p>問題\d+\s*[-—–]\s*/g, '<p>')
    .replace(/問題\d+\s*[-—–]\s*/g, '')
}
