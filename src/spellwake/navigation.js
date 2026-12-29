// Center each mark in a square viewBox, independent of the system font.
const paths = {
  back: 'M15.5 4 7.5 12 15.5 20',
  next: 'M8.5 4 16.5 12 8.5 20',
  close: 'M5 5 19 19M19 5 5 19',
  plus: 'M4 12H20M12 4V20',
  minus: 'M4 12H20',
}
export function glyph(name) {
  return '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[name] + '"/></svg>'
}
