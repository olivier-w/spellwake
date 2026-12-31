// Each step has a low body and a shorter octave that carries on a small speaker.
// On a long stroke, change the resonance instead of climbing into a shrill register.
const pitches = [164.81, 196, 220, 261.63, 293.66, 329.63, 392, 440]
export const linkHz = (n) => pitches[n <= 8 ? Math.max(0, n - 1) : 5 + ((n - 9) % 3)]

function tile({ tone, air }, n, material, variant) {
  const f = linkHz(n)
  const side = variant ? -0.14 : 0.14
  const energy = n < 3 ? 0.78 : n < 5 ? 0.89 : n > 8 && n % 3 ? 0.79 : 1
  const life = [0.072, 0.082, 0.066, 0.058][material]
  const bend = [0.11, 0.013, 0.052, 0.075][material]
  const partial = [2.94, 4.12, 3, 2.63][material]
  // The body, rim and strike decay separately. All four colors share the same pitch.
  tone(0, f, 0.177 * energy, life, { rise: 0.001, bend: f * bend, sweep: 0.009 })
  tone(0.001, f * 2.002, [0.133, 0.113, 0.138, 0.094][material] * energy, life * 0.8, {
    rise: 0.0014,
    bend: material === 0 ? -f * 0.45 : f * 0.06,
    sweep: 0.008,
    pan: side,
  })
  tone(
    0,
    f * partial,
    [0.045, 0.066, 0.054, 0.074][material] * energy,
    material === 1 ? 0.049 : 0.024,
    { rise: 0.0007, pan: -side },
  )
  tone(0, 182 + material * 19, 0.105, 0.013, { bend: 312, sweep: 0.004, rise: 0.00055 })
  air(0, 0.015, 0.135)
  // A bubble inside the bottle, a ringing glass edge, a glint and a felt tap.
  if (material === 0)
    tone(0.012, f * 2.5, 0.081, 0.036, { bend: -f * 1.16, sweep: 0.018, pan: -side })
  if (material === 1) tone(0.004, f * 3.997, 0.052, 0.071, { rise: 0.004, pan: side })
  if (material === 2) tone(0.019, f * 3.99, 0.069, 0.038, { bend: 24, rise: 0.003, pan: side })
  if (material === 3) air(0.001, 0.039, 0.273)
  if (n >= 3) tone(0.005, f * 1.5, 0.058, 0.072, { pan: -side, rise: 0.006 })
  if (n >= 5) {
    tone(0.003, f / 2, 0.128, 0.076, { bend: 63, sweep: 0.012 })
    tone(0.016, f * 3.003, n === 7 ? 0.065 : 0.034, 0.046, { rise: 0.005, pan: side })
  }
  if (n >= 8) {
    tone(0.017, f * 2.5, 0.058, 0.047, { pan: -side, rise: 0.006 })
    if (n % 3 === 0) tone(0.01, 196, 0.105, 0.074, { pan: side, rise: 0.005 })
  }
}

function release({ tone, mallet, air }, n, variant) {
  const full = n >= 5
  const power = Math.max(0, Math.min(1, (n - 4) / 8))
  const side = variant ? -1 : 1
  // A short, felted strike, then the small tiles lift out in a fan.
  tone(0, 124, 0.265, 0.064, { bend: 192, sweep: 0.012, rise: 0.0013 })
  tone(0.001, 248, 0.145, 0.042, { bend: 231, sweep: 0.009, rise: 0.001 })
  air(0, 0.073, 0.21, true)
  const count = n >= 7 ? 5 : full ? 4 : n >= 4 ? 3 : 2
  for (let i = 0; i < count; i++) {
    const at = 0.008 + i * (full ? 0.036 : 0.026)
    const f = full ? [330, 494, 660, 825, 990][i] : [392, 523, 659][i]
    const pan = side * (i % 2 ? -0.32 : 0.26)
    tone(at, f, 0.138 - i * 0.012, 0.046 + power * 0.033, {
      pan,
      bend: -0.115 * f,
      sweep: 0.005,
      rise: 0.0011,
    })
    tone(at, f * 2.01, 0.034, 0.02, { pan, rise: 0.0008 })
  }
  tone(0.003, 165, 0.146, 0.089, { bend: 46, sweep: 0.019 })
  if (full) {
    mallet(0.028, 247, 0.163, -0.07, 0.128 + power * 0.063)
    tone(0.049, 330, 0.098, 0.16, { rise: 0.014, pan: 0.18 })
    if (n >= 7) {
      tone(0.057, 494, 0.074, 0.216, { rise: 0.018, pan: -0.17 })
      tone(0.093, 660, 0.061, 0.195, { rise: 0.019, pan: 0.18 })
    }
  }
}

function settle({ tone, air }, n, variant) {
  // One cluster per fall. More tiles give a heavier, slightly wider landing.
  const hits = n >= 7 ? 4 : n >= 4 ? 3 : 2
  for (let i = 0; i < hits; i++) {
    const t = [0, 0.014, 0.032, 0.057][i]
    const f = (variant ? 1.06 : 1) * [247, 330, 196, 392][i]
    const pan = i * 0.16 - 0.24
    tone(t, f, 0.103 - i * 0.011, 0.024, { pan, bend: 128, sweep: 0.005, rise: 0.0006 })
    tone(t, f * 2.59, 0.056, 0.012, { pan, bend: 120, sweep: 0.007, rise: 0.0004 })
    air(t, 0.012, 0.17)
  }
}

export function boardSound(kind, tools, n, material, variant) {
  const { tone, mallet, air } = tools
  switch (kind) {
    case 'link':
      tile(tools, n, material, variant)
      break
    case 'cast':
      release(tools, n, variant)
      break
    case 'land':
      settle(tools, n, variant)
      break
    case 'back':
      tone(0, 225, 0.138, 0.027, { bend: 256, sweep: 0.011, rise: 0.0008 })
      tone(0.001, 444, 0.08, 0.026, { bend: 283, sweep: 0.007 })
      air(0, 0.022, 0.14)
      break
    case 'miss':
      tone(0, 147, 0.152, 0.061, { bend: 115, sweep: 0.035 })
      tone(0.002, 294, 0.072, 0.046, { bend: 211, sweep: 0.03 })
      tone(0.056, 165, 0.07, 0.045, { bend: 35 })
      break
    case 'step':
      tone(0, 183, 0.13, 0.029, { bend: 103, sweep: 0.008 })
      tone(0.002, 370, 0.065, 0.016, { bend: 74 })
      air(0.001, 0.028, 0.19)
      break
    case 'fish':
      tone(0, 660, 0.144, 0.065, { bend: -369, sweep: 0.022 })
      tone(0.035, 990, 0.066, 0.038, { bend: -288, pan: 0.19 })
      break
    case 'key':
      mallet(0, 588, 0.131, -0.06, 0.059)
      tone(0.026, 1176, 0.06, 0.067, { pan: 0.09 })
      break
    case 'purr':
      for (let i = 0; i < 14; i++) {
        const amp = 0.054 + 0.046 * Math.sin((Math.PI * i) / 14)
        tone(i * 0.036, 116, amp, 0.026, { bend: 83, rise: 0.004, noise: 0.16 })
      }
      tone(0.008, 496, 0.112, 0.128, { bend: -208, sweep: 0.075, rise: 0.024 })
      tone(0.012, 992, 0.044, 0.106, { bend: -416, sweep: 0.075, rise: 0.025 })
      tone(0.131, 296, 0.083, 0.093, { bend: 178, sweep: 0.06, rise: 0.027 })
      break
    default:
      return false
  }
  return true
}
