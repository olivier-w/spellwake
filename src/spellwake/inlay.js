import { CanvasTexture, Mesh, ShaderMaterial, SRGBColorSpace } from 'three'
import { range } from '../rules.js'
import { objectTexture } from './paint.js'
import { sets } from './relics.js'

// A warm white face and a shallow lower edge share the moving tile mesh.
const vertexShader = `
 varying vec2 tileUV;
 void main(){
   tileUV=uv;
   gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.0);
 }
`
const fragmentShader = `
 uniform sampler2D jewel;
 uniform float lift;
 uniform float flash;
 varying vec2 tileUV;
 void main(){
   vec2 corner=max(abs(tileUV-vec2(.5,.53))-vec2(.315,.284),vec2(0.));
   float edge=smoothstep(.15,.161,length(corner));
   vec3 base=mix(vec3(1.,.991,.947),vec3(.74,.78,.72),edge);
   vec2 uv=(tileUV-vec2(.5,.535+.012*lift))/(.765+.075*lift)+.5;
   vec4 objectColor=texture2D(jewel,uv);
   vec3 printColor=mix(base,objectColor.rgb,objectColor.a);
   gl_FragColor=vec4(mix(printColor,base,.52*flash),1.);
   #include <colorspace_fragment>
 }
`
function texture(canvas) {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

export function inlays(scene, geometry, renderer, camera) {
  const objects = range(4).map(() => texture(null))
  let current = -1,
    frame
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pieces = range(25).map(() => {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        jewel: { value: objects[0] },
        lift: { value: 0 },
        flash: { value: 0 },
      },
    })
    const mesh = new Mesh(geometry, material)
    mesh.visible = false
    scene.add(mesh)
    return { mesh, selected: false, start: null }
  })
  function pulse(now) {
    frame = 0
    let moving = false
    for (const part of pieces) {
      if (part.start === null) continue
      const f = Math.min(1, Math.max(0, (now - part.start) / 265))
      const u = part.mesh.material.uniforms
      u.lift.value = 1 - Math.exp(-6 * f) * Math.cos(10 * f)
      if (f === 1) {
        u.lift.value = 1
        part.start = null
      } else moving = true
    }
    renderer.render(scene, camera)
    if (moving) frame = requestAnimationFrame(pulse)
  }
  return {
    prepare(chapter) {
      if (current === chapter) return
      current = chapter
      for (const [id, item] of sets[chapter].entries()) {
        objects[id].image = objectTexture(item)
        objects[id].needsUpdate = true
      }
    },
    piece(i, color, selected) {
      const part = pieces[i],
        u = part.mesh.material.uniforms
      u.jewel.value = objects[color]
      if (selected !== part.selected) {
        part.selected = selected
        part.start = null
        u.lift.value = 0
        if (selected && !reduced.matches) {
          part.start = performance.now()
          if (!frame) frame = requestAnimationFrame(pulse)
        }
      }
      return part.mesh
    },
  }
}
