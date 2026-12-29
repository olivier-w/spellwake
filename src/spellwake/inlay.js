import { CanvasTexture, Mesh, ShaderMaterial, SRGBColorSpace } from 'three'
import { range } from '../rules.js'
import { keyTexture, objectTexture } from './paint.js'
import { sets } from './relics.js'

// Keep the ivory back, contact shadow and movable jewel in one draw per tile.
const vertexShader = `
 varying vec2 tileUV;
 varying vec3 lighting;
 void main(){
   tileUV=uv;
   lighting=color;
   gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.0);
 }
`
const fragmentShader = `
 uniform sampler2D ivory;
 uniform sampler2D jewel;
 uniform float lift;
 uniform float sweep;
 uniform float flash;
 varying vec2 tileUV;
 varying vec3 lighting;
 void main(){
   vec3 base=texture2D(ivory,tileUV).rgb;
   vec2 uv=(tileUV-vec2(0.5,0.515+0.023*lift))/(0.762+0.075*lift)+0.5;
   vec4 objectColor=texture2D(jewel,uv);
   vec2 offset=vec2(-0.014,0.045+0.033*lift);
   float shade=texture2D(jewel,uv+offset,1.65+lift).a;
   base*=1.0-vec3(0.30,0.41,0.45)*shade;
   float ray=uv.x+0.34*uv.y-(-0.28+1.9*sweep);
   float sheen=1.0-smoothstep(0.0,0.155,abs(ray));
   vec3 surface=objectColor.rgb*(1.0+lift*0.105)+vec3(0.36,0.31,0.22)*sheen*sheen;
   vec3 enamel=mix(base,surface,objectColor.a)*lighting;
   float rim=smoothstep(0.32,0.5,max(abs(tileUV.x-0.5),abs(tileUV.y-0.5)));
   enamel+=vec3(1.,0.73,0.36)*(0.17*lift*rim+flash*(0.095+rim*0.82));
   gl_FragColor=vec4(enamel,1.0);
   #include <colorspace_fragment>
 }
`
function texture(canvas) {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

export function inlays(scene, geometry, renderer, camera) {
  const bases = range(4).map((id) => texture(keyTexture(id)))
  const objects = range(4).map(() => texture(null))
  let current = -1,
    frame
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pieces = range(25).map(() => {
    const material = new ShaderMaterial({
      vertexColors: true,
      vertexShader,
      fragmentShader,
      uniforms: {
        ivory: { value: bases[0] },
        jewel: { value: objects[0] },
        lift: { value: 0 },
        sweep: { value: 0 },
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
      u.sweep.value = f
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
      u.ivory.value = bases[color]
      u.jewel.value = objects[color]
      if (selected !== part.selected) {
        part.selected = selected
        part.start = null
        u.lift.value = 0
        u.sweep.value = 0
        if (selected && !reduced.matches) {
          part.start = performance.now()
          if (!frame) frame = requestAnimationFrame(pulse)
        }
      }
      return part.mesh
    },
  }
}
