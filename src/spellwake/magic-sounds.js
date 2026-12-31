// Spells have different directions, textures and decay times. Keep the first
// impact short so the player can hear the tiles land through the tail.
export function magicSound(kind, { tone, air, mallet }, variant) {
  const flip = variant ? -1 : 1
  function glint(at, f, v, pan) {
    tone(at, f, v, 0.094, { pan, rise: 0.003 })
    tone(at + 0.003, f * 2.01, v * 0.3, 0.044, { pan: -pan, rise: 0.001 })
    tone(at + 0.011, f * 0.501, v * 0.66, 0.085, { rise: 0.009 })
  }
  function burst(at, f, v) {
    tone(at, f, v, 0.105, { bend: 206, sweep: 0.019, rise: 0.002 })
    tone(at + 0.003, f * 2, v * 0.59, 0.074, { bend: 155, sweep: 0.016 })
    tone(at, f * 3.02, v * 0.32, 0.041, { bend: 259, sweep: 0.013 })
    air(at, 0.13, v * 0.86)
  }
  switch (kind) {
    case 'gale':
      air(0, 0.208, 0.37, true)
      tone(0, 610, 0.125, 0.082, { bend: -410, sweep: 0.049, rise: 0.014, pan: -0.4 })
      tone(0.044, 367, 0.119, 0.087, { bend: 310, sweep: 0.053, rise: 0.02, pan: 0.4 })
      break
    case 'torrent':
      for (let i = 0; i < 4; i++)
        tone(i * 0.042, 735 - i * 144, 0.131, 0.054, {
          bend: 267,
          sweep: 0.016,
          pan: i % 2 ? 0.12 : -0.12,
        })
      break
    case 'nova':
      burst(0, 110, 0.279)
      tone(0.029, 330, 0.103, 0.108, { bend: 72, rise: 0.008 })
      air(0.008, 0.24, 0.185)
      break
    case 'time':
      mallet(0, 494, 0.134, -0.16, 0.061)
      mallet(0.138, 659, 0.132, 0.16, 0.097)
      break
    case 'comet':
      for (const side of [-1, 1]) {
        const at = side < 0 ? 0 : 0.052
        tone(at, 336, 0.14, 0.071, { bend: 529, sweep: 0.048, pan: -side * 0.48 })
        tone(at + 0.024, 673, 0.1, 0.055, { bend: -346, sweep: 0.058, pan: side * 0.45 })
      }
      break
    case 'prism':
      glint(0.002, 782, 0.122, -0.23)
      glint(0.047, 982, 0.102, 0.22)
      glint(0.088, 1176, 0.097, -0.12)
      break
    case 'cross':
      air(0, 0.194, 0.31, true)
      for (const side of [-1, 1])
        tone(0.012, 494, 0.136, 0.106, { bend: side * 298, sweep: 0.036, pan: side * 0.43 })
      burst(0.068, 165, 0.194)
      break
    case 'starfall':
      burst(0.009, 110, 0.215)
      air(0.02, 0.412, 0.26, true)
      for (let i = 0; i < 7; i++)
        glint(
          0.04 + i * 0.034,
          [659, 987, 1318][i % 3],
          0.081 - i * 0.005,
          flip * (i * 0.14 - 0.42),
        )
      break
    case 'charge':
      tone(0, 493, 0.156, 0.148, { bend: -281, sweep: 0.047, rise: 0.013, pan: 0.18 })
      tone(0.02, 740, 0.11, 0.126, { bend: -351, sweep: 0.057, rise: 0.026, pan: -0.22 })
      air(0, 0.202, 0.19, true)
      break
    case 'star':
      glint(0, 784, 0.127, -0.13)
      glint(0.071, 1176, 0.099, 0.12)
      break
    case 'pearl':
      tone(0, 684, 0.13, 0.049, { bend: -381, sweep: 0.019, pan: -0.18 })
      tone(0.069, 540, 0.113, 0.061, { bend: -273, sweep: 0.016, pan: 0.21 })
      break
    case 'vanquish':
      air(0, 0.305, 0.149, true)
      burst(0.36, 110, 0.241)
      mallet(0.418, 330, 0.134, -0.19, 0.189)
      mallet(0.516, 494, 0.121, 0.19, 0.164)
      break
    case 'parry':
      glint(0.017, 988, 0.131, 0.15)
      tone(0, 330, 0.145, 0.086, { bend: 223 })
      break
    case 'impact':
      burst(0, 135, 0.211)
      break
    case 'attack-storm':
    case 'attack-stone':
      burst(0.144, kind === 'attack-stone' ? 96 : 123, 0.182)
      break
    case 'win':
      // A warm, open body with flecks of light that ring into the reward reveal.
      burst(0, 131, 0.225)
      mallet(0.016, 262, 0.173, -0.14, 0.298)
      tone(0.037, 392, 0.135, 0.339, { pan: 0.14, rise: 0.021 })
      tone(0.108, 523, 0.097, 0.391, { pan: -0.07, rise: 0.036 })
      glint(0.062, 659, 0.112, 0.21)
      glint(0.129, 785, 0.109, -0.22)
      glint(0.214, 1047, 0.112, 0.14)
      tone(0.23, 1048, 0.058, 0.355, { pan: -0.2, rise: 0.026 })
      air(0.08, 0.341, 0.13, true)
      break
    case 'reveal':
      tone(0.103, 196, 0.091, 0.066, { bend: 95 })
      glint(0.425, 784, 0.08, -0.14)
      break
    case 'timeout':
    case 'spent':
      tone(0, 220, 0.161, 0.115, { bend: 46, rise: 0.006 })
      mallet(0.116, kind === 'timeout' ? 196 : 165, 0.137, 0.1, 0.136)
      break
    default:
      return false
  }
  return true
}
