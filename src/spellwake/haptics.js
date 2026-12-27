// Each step corresponds to a native iPhone feedback generator.
export const strengths = ['Off', 'Low', 'Med', 'High']
export function preference(saved) {
  if (strengths.includes(saved?.strength)) return saved.strength
  return saved?.touchEnabled === false ? 'Off' : 'High'
}
const impacts = {
  Low: ['tick', 'tick', 'light', 'light'],
  Med: ['tick', 'light', 'medium', 'heavy'],
  High: ['light', 'medium', 'heavy', 'heavy'],
}
export function linkImpact(length, strength) {
  return impacts[strength]?.[length < 3 ? 0 : length < 5 ? 1 : length < 7 ? 2 : 3]
}

export function hapticKit(send, strength, clock = performance) {
  let last = -Infinity
  let next = null
  let accent = null
  function cancel() {
    clearTimeout(next)
    clearTimeout(accent)
    next = accent = null
  }
  function pulse(style) {
    if (strength === 'Off') return
    last = clock.now()
    send(style)
  }
  // A single pointer event can cross multiple cells. Keep the strongest
  // pending contact within one audio tick, without a backlog after release.
  function contact(style) {
    cancel()
    if (strength === 'Off') return
    const wait = 41 - (clock.now() - last)
    if (wait <= 0) pulse(style)
    else
      next = setTimeout(() => {
        next = null
        pulse(style)
      }, wait)
  }
  return {
    link(length) {
      contact(linkImpact(length, strength))
      if (strength === 'High' && length >= 6 && length % 3 === 0) {
        accent = setTimeout(() => pulse('rigid'), 92)
      } else if (strength === 'Med' && length >= 9 && length % 3 === 0) {
        accent = setTimeout(() => pulse('light'), 93)
      }
    },
    back() {
      contact('tick')
    },
    cast(count, enchanted) {
      if (strength === 'Off') return
      clearTimeout(accent)
      // Leave room for the final link when the player lifts immediately.
      const delay = next ? 99 : Math.max(0, 65 - (clock.now() - last))
      accent = setTimeout(() => {
        if (strength === 'Low') {
          pulse('light')
          return
        }
        pulse(strength === 'High' || count >= 6 || enchanted ? 'heavy' : 'medium')
        if (strength === 'High' ? count >= 6 || enchanted : count >= 6 && enchanted)
          accent = setTimeout(() => pulse('rigid'), 86)
      }, delay)
    },
    win() {
      cancel()
      pulse(strength === 'Low' ? 'light' : 'success')
    },
    setStrength(value) {
      if (!strengths.includes(value)) return
      cancel()
      strength = value
      pulse(linkImpact(5, value))
    },
    cancel,
  }
}
