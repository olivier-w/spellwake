// The same line weight and rounded terminals apply to all game controls.
const symbols = {
  settings:
    '<path d="M9.6 2h4.8l.7 2.7 1.7 1 2.8-.7 2.3 4-2 2v2l2 2-2.3 4-2.8-.7-1.7 1-.7 2.7H9.6l-.7-2.7-1.7-1-2.8.7-2.3-4 2-2v-2l-2-2 2.3-4 2.8.7 1.7-1Z"/><circle cx="12" cy="12" r="3.3"/>',
  restart: '<path d="M4 11a8.2 8.2 0 1 1 1.8 6.4M4 4.5V11h6.5"/>',
  play: '<path d="M6 4.3c0-1.4 1.4-2.1 2.5-1.4l12.3 7.7c1 .6 1 2.2 0 2.8L8.5 21.1C7.4 21.8 6 21 6 19.7Z" fill="currentColor" stroke="none"/>',
  keys: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M9 15h6"/>',
  check: '<path d="m5 12 4.5 4.5L19 7" stroke-width="2.6"/>',
  book: '<path d="M12 6C9 4 6 3.7 2 4.4v14c4-.7 7-.4 10 1.6 3-2 6-2.3 10-1.6v-14C18 3.7 15 4 12 6v14"/><path d="M6 9q1-.15 2 .25M6 13q1-.15 2 .25M16 9.25q1-.4 2-.25M16 13.25q1-.4 2-.25" stroke-width="1.4"/>',
  sound:
    '<path d="M2 9h4l5-4v14l-5-4H2z" fill="currentColor"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M2 9h4l5-4v14l-5-4H2z" fill="currentColor"/><path d="m16 10 5 5m0-5-5 5"/>',
  undo: '<path stroke-width="2.4" d="M9 4 3 10l6 6M4 10h10q7 0 7 7v2"/>',
  hint: '<path d="m3 19 11-11 2.7 2.7-11 11zM11 11l2.7 2.7"/><path d="m18 1 1.1 3L22 5l-2.9 1.1L18 9l-1.1-2.9L14 5l2.9-1zM5 4l.8 2.2L8 7l-2.2.8L5 10l-.8-2.2L2 7l2.2-.8zM19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7z" fill="#eea42b" stroke="#eea42b" stroke-width=".9"/>',
  home: '<path d="M3 21V10l4-6 4 6v3h3V7l3-5 4 5v14H3Zm0-11h8m3-3h7M7 14v1m10-4v1M10 21v-3a2 2 0 1 1 4 0v3"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  spark:
    '<path d="M12 1Q13.7 10 22 12Q13.7 14 12 23Q10 14 2 12Q10.3 10 12 1Z" fill="#f6b734" stroke="#e39726" stroke-width="1.2"/>',
  star: '<path d="m12 2 3.2 6.4L22 9.5l-4.9 4.9 1.1 7L12 18l-6.2 3.4 1.1-7L2 9.5l6.8-1.1z"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7Z" fill="currentColor"/>',
  chest: '<path d="M2 12V8q0-4 4-4h12q4 0 4 4v12H2Zm0-1h20M6 5v14M18 5v14M12 10v4"/>',
  gem: '<path d="m2 9 4-5h12l4 5-10 12ZM2 9h20M12 4 8 9l4 12 4-12Z"/>',
  medal:
    '<path d="m6 15-2 7 5-2 3 2 3-2 5 2-2-7"/><circle cx="12" cy="10" r="8" fill="#ffca53"/><path d="M12 5q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5" fill="currentColor" stroke="none"/>',
  map: '<path d="M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16M15 5v16"/>',
  key: '<circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 10 10m-2-2 3-3M15 15l2-2" stroke-width="2.7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
}
export function emblem(name) {
  return `<svg class="emblem icon-${name}" aria-hidden="true" viewBox="0 0 24 24">${symbols[name]}</svg>`
}

// Draw the guide once. Mood changes only swap the eyes and mouth.
export const wizard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112" fill="none" aria-hidden="true">
  <g stroke-linejoin="round" stroke-linecap="round">
    <path fill="#344b6a" d="M20 97Q25 76 55 74T94 97Q60 111 20 97"/>
    <path fill="#e45747" d="M34 82Q15 100 4 85L11 82 8 73Q25 86 41 72L68 77 83 85Q53 109 34 82"/>
    <path fill="#fa8261" d="M40 76Q18 97 9 81Q20 85 36 73"/>
    <path fill="#9eb9c0" d="M22 52Q13 61 18 69L14 73Q11 84 26 85Q24 91 41 92Q45 104 64 108Q60 104 61 101Q75 105 81 91Q99 88 92 77Q103 63 84 49Z"/>
    <path fill="#fffefa" d="M22 54Q14 69 25 69Q11 79 31 80Q29 89 46 88Q45 99 59 104L57 95Q75 102 79 87Q96 85 87 74Q96 70 89 56L57 41Z"/>
    <path fill="#ffc08c" d="M28 50C23 54 28 68 39 72Q48 76 60 75Q87 76 88 56L85 44Z"/>
    <ellipse cx="34" cy="65" rx="5" ry="3" fill="#f18b70"/>
    <ellipse cx="80" cy="63" rx="5" ry="3" fill="#f18b70"/>
    <g fill="#253248" class="calm"><ellipse cx="44" cy="61" rx="3.2" ry="4.3"/><ellipse cx="71" cy="59" rx="3.2" ry="4.3"/></g>
    <path class="happy" style="display:none" stroke="#253248" stroke-width="3.6" d="M40 63q3-8 8-1m19-1q4-8 8-1"/>
    <path stroke="#fffdf4" stroke-width="4.6" d="M38 55q4-3 10-2m18-1q5-3 10 0"/>
    <path class="grin" fill="#683842" d="M48 75Q59 84 70 74Q61 96 48 75"/>
    <path class="laugh" style="display:none" fill="#ca574c" d="M46 74Q60 66 72 73Q64 100 46 74"/>
    <path fill="#c2d4d6" d="M58 71Q43 64 30 77Q36 87 59 76Q72 84 87 75Q70 65 58 71"/>
    <path fill="#fffef6" d="M59 68C44 61 42 75 27 72Q40 87 59 73Q76 84 88 69C75 74 74 61 59 68"/>
    <ellipse cx="59" cy="68" rx="7" ry="5.4" fill="#f5976b"/>
    <g transform="translate(0 -3)">
    <path d="M14 55C1 49 23 39 34 35C45 9 66 1 89 8C92 9 92 12 89 13Q76 16 84 35C110 36 115 47 91 49Q30 62 14 55Z" fill="#293d5b"/>
    <path d="M29 42Q48 -3 88 10Q60 15 64 39Z" fill="#49699b"/>
    <path d="M28 44 34 34Q52 26 82 28L85 37Z" fill="#ee614c"/>
    <path d="M30 41 34 34Q44 29 61 28L60 36Z" fill="#ff8760"/>
    <path fill="#344f82" d="M8 50Q11 39 58 35T104 43Q63 38 8 50"/>
    <path fill="#ffd168" d="m61 12 1.4 5 5.1.7-4.3 2.9.8 5-4-3.2-4.5 2.3 1.8-4.7-3.6-3.6 5 .3Z"/>
    <circle cx="46" cy="28" r="1.6" fill="#ffedb6"/>
    </g>
    <path d="M20 19Q21 26 27 27Q21 28 20 35Q19 28 13 27Q19 26 20 19M98 58Q99 65 105 66Q99 67 98 74Q97 67 91 66Q97 65 98 58" fill="#f2ad33"/>
  </g>
</svg>`
