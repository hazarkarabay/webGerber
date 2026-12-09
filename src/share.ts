import { BACKGROUNDS, MASKS, SILKS, defaultLook } from './board/palette'
import type { Look } from './types'

const HEX = /^#[0-9a-f]{6}$/i

// only values that differ from the defaults go into the link
export function shareHash(src: string, look: Look): string {
  const d = defaultLook()
  const p = new URLSearchParams({ src })
  if (look.mask !== d.mask) p.set('mask', look.mask)
  if (look.silk !== d.silk) p.set('silk', look.silk)
  if (look.finish !== d.finish) p.set('finish', look.finish)
  if (look.copperVisibility !== d.copperVisibility) p.set('copper', String(look.copperVisibility))
  if (look.background !== d.background) p.set('bg', look.background)
  for (const [file, on] of Object.entries(look.enabled)) if (!on) p.append('off', file)
  return `#${p}`
}

export function parseShareHash(hash: string): { src: string; look: Look } | null {
  const p = new URLSearchParams(hash.slice(1))
  const src = p.get('src')
  if (!src) return null
  const look = defaultLook()
  const pick = (key: string, ok: (v: string) => boolean) => { const v = p.get(key); return v !== null && ok(v) ? v : null }
  look.mask = pick('mask', v => HEX.test(v) || MASKS.some(m => m.id === v)) ?? look.mask
  look.matte = MASKS.find(m => m.id === look.mask)?.matte ?? false
  look.silk = pick('silk', v => SILKS.some(s => s.id === v)) ?? look.silk
  look.finish = (pick('finish', v => v === 'hasl' || v === 'enig') ?? look.finish) as Look['finish']
  const copper = Number(p.get('copper'))
  if (p.has('copper') && copper >= 0 && copper <= 2) look.copperVisibility = copper
  look.background = pick('bg', v => HEX.test(v) || BACKGROUNDS.some(b => b.id === v)) ?? look.background
  look.enabled = Object.fromEntries(p.getAll('off').map(f => [f, false]))
  return { src, look }
}
