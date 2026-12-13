// Saneado del HTML del bloc de notas (SPEC 13). Lista blanca sin atributos: lo demás se quita
// dejando su texto. Se usa al cargar (antes de asignarlo al DOM) y al guardar.

const ALLOWED = new Set(['b', 'i', 'u', 's', 'ul', 'li', 'br', 'div'])
const ALIASES: Record<string, string> = { strong: 'b', em: 'i', strike: 's', del: 's' }
const VOID = new Set(['br'])

const escapeText = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Formato que `execCommand` escribe como estilo en línea (p. ej. `<b style="text-decoration-line:
 * line-through">` al mezclar subrayado y tachado): se convierte en etiquetas para no perderlo al
 * quitar los atributos.
 */
function styleTags(element: Element): string[] {
  const style = (element as HTMLElement).style as CSSStyleDeclaration | undefined
  if (!style) return []
  const tags: string[] = []
  const weight = style.fontWeight
  if (weight === 'bold' || weight === 'bolder' || Number(weight) >= 600) tags.push('b')
  if (style.fontStyle === 'italic' || style.fontStyle === 'oblique') tags.push('i')
  const decoration = `${style.textDecorationLine} ${style.textDecoration}`
  if (decoration.includes('underline')) tags.push('u')
  if (decoration.includes('line-through')) tags.push('s')
  return tags
}

function serialize(node: Node): string {
  let out = ''
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      out += escapeText(child.textContent ?? '')
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const raw = (child as Element).localName
      const tag = ALIASES[raw] ?? raw
      let inner = serialize(child)
      if (VOID.has(tag)) {
        out += `<${tag}>`
        continue
      }
      for (const extra of styleTags(child as Element)) {
        if (extra !== tag) inner = `<${extra}>${inner}</${extra}>`
      }
      out += ALLOWED.has(tag) ? `<${tag}>${inner}</${tag}>` : inner
    }
    // Comentarios y demás nodos se descartan.
  }
  return out
}

/**
 * Reconstruye `html` con solo `b`, `i`, `u`, `s`, `ul`, `li`, `br` y `div`, sin atributos
 * (`strong`→`b`, `em`→`i`, `strike`/`del`→`s`; negrita, cursiva, subrayado o tachado escritos
 * como estilo en línea pasan a su etiqueta). Se analiza dentro de un `<template>` inerte:
 * nada se ejecuta ni se carga.
 */
export function sanitizeNoteHtml(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html
  return serialize(template.content)
}

/** Sin texto visible tras quitar espacios (p. ej. `<div><br></div>`). */
export function isEmptyNote(html: string): boolean {
  const template = document.createElement('template')
  template.innerHTML = html
  return (template.content.textContent ?? '').trim() === ''
}

/** Etiquetas que empiezan y terminan un renglón (además de `<br>`, que lo termina). */
const BLOCK = new Set(['div', 'li', 'ul'])

/** Texto plano con `\n` donde el bloc pinta un salto de renglón. */
function plainLines(node: Node): string {
  let out = ''
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      out += child.textContent ?? ''
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const tag = (child as Element).localName
      if (tag === 'br') out += '\n'
      else if (BLOCK.has(tag)) out += `\n${plainLines(child)}\n`
      else out += plainLines(child)
    }
  }
  return out
}

/**
 * Primer renglón con texto de la nota, en texto plano y sin espacios en los extremos (resumen
 * de la nota contraída, SPEC 16). Sin formato ni viñeta; `''` si no hay texto.
 */
export function firstNoteLine(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html
  const lines = plainLines(template.content)
    .replace(/\u00a0/g, ' ')
    .split('\n')
  return lines.map((line) => line.trim()).find((line) => line !== '') ?? ''
}
