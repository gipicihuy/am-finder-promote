// LIDI kit — the finishing chain. What makes this look read as drawn, not as a 3D render:
//   1. INK: a black line on the edges of the whole 3D world (found from depth and surface direction), drawn BEFORE the
//      lens blur so far lines soften with their surface and near lines stay crisp
//   2. LENS: a strong blur off the focus distance — the eye goes to the figure
//   3. GLOW: bright areas bleed a little
//   4. GRADE: bold colour, warm highlights, cool shadows, a lifted floor (never pure black), vignette, fine grain
// scene (MSAA) → AO → ink → lens → glow → tone map → SMAA → grade. Profile "hemat" leaves out AO and lens.

import React, { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { type Camera, Color, DepthTexture, DoubleSide, HalfFloatType, MeshNormalMaterial, NearestFilter, type PerspectiveCamera, type Scene, ShaderMaterial, UnsignedIntType, Vector2, Vector3, WebGLRenderTarget, type WebGLRenderer } from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { FullScreenQuad, Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { FX_LAYER, withoutFx, type Shot } from "../../core/render/Post.tsx";
import { efekBerat, pasangSMAA } from "../../core/render/kualitas.ts";
import { useSmaaSiap } from "../../core/render/smaaSiap.ts";
import { TINTA } from "./tokoh.tsx";

const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }";

/** Ink on the world's edges: where the depth bends sharply (a silhouette, a step) or the surface turns (a corner). */
class TintaPass extends Pass {
  private rt: WebGLRenderTarget;
  private normal = new MeshNormalMaterial({ side: DoubleSide });
  private quad: FullScreenQuad;
  uniforms: ShaderMaterial["uniforms"];
  constructor(private scene: Scene, private camera: Camera, w: number, h: number) {
    super();
    this.rt = new WebGLRenderTarget(w, h, { minFilter: NearestFilter, magFilter: NearestFilter });
    this.rt.depthTexture = new DepthTexture(w, h, UnsignedIntType);
    const m = new ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, tNormal: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture }, uRes: { value: new Vector2(w, h) }, uNear: { value: 0.3 }, uFar: { value: 900 }, uTebal: { value: 1.6 }, uKuat: { value: 0.92 }, uWarna: { value: new Color(TINTA) }, uJauh: { value: 70 } },
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse; uniform sampler2D tNormal; uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear; uniform float uFar;
        uniform float uTebal; uniform float uKuat; uniform vec3 uWarna; uniform float uJauh; varying vec2 vUv;
        float z(vec2 uv){ float d = texture2D(tDepth, uv).x; return (uNear * uFar) / (uFar - d * (uFar - uNear)); }
        vec3 n(vec2 uv){ return texture2D(tNormal, uv).xyz * 2.0 - 1.0; }
        void main(){
          vec4 c = texture2D(tDiffuse, vUv);
          vec2 o = uTebal * (min(uRes.x, uRes.y) / 1080.0) / uRes;
          float zc = z(vUv);
          float zl = z(vUv - vec2(o.x, 0.0)), zr = z(vUv + vec2(o.x, 0.0)), zu = z(vUv + vec2(0.0, o.y)), zd = z(vUv - vec2(0.0, o.y));
          // second difference: zero on any flat plane however steeply it is seen, large at a step
          float dd = (abs(zl + zr - 2.0 * zc) + abs(zu + zd - 2.0 * zc)) / zc;
          float tepiZ = smoothstep(0.035, 0.09, dd);
          vec3 nc = n(vUv);
          float dn = (1.0 - dot(nc, n(vUv - vec2(o.x, 0.0)))) + (1.0 - dot(nc, n(vUv + vec2(o.x, 0.0)))) + (1.0 - dot(nc, n(vUv + vec2(0.0, o.y)))) + (1.0 - dot(nc, n(vUv - vec2(0.0, o.y))));
          float tepiN = smoothstep(0.35, 0.9, dn);
          float tepi = max(tepiZ, tepiN) * (1.0 - smoothstep(uJauh * 0.5, uJauh, zc)) * step(zc, uFar * 0.4);
          gl_FragColor = vec4(mix(c.rgb, uWarna, tepi * uKuat), c.a);
        }`,
    });
    this.uniforms = m.uniforms;
    this.quad = new FullScreenQuad(m);
  }
  render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget) {
    const cam = this.camera as PerspectiveCamera, prev = this.scene.overrideMaterial, bg = this.scene.background, fog = this.scene.fog;
    cam.layers.disable(FX_LAYER);
    this.scene.overrideMaterial = this.normal; this.scene.background = null; this.scene.fog = null;
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(this.scene, cam);
    this.scene.overrideMaterial = prev; this.scene.background = bg; this.scene.fog = fog;
    cam.layers.enable(FX_LAYER);
    this.uniforms.tDiffuse.value = readBuffer.texture;
    this.uniforms.uNear.value = cam.near; this.uniforms.uFar.value = cam.far;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
}

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new Vector2(1080, 1920) },
    uJenuh: { value: 1.22 }, uKontras: { value: 0.34 }, uBayang: { value: new Vector3(-0.02, 0.0, 0.06) }, uSorot: { value: new Vector3(0.03, 0.012, -0.03) },
    uLantai: { value: new Vector3(0.04, 0.035, 0.075) }, uVinyet: { value: 0.3 }, uButir: { value: 0.014 },
  },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; uniform float uJenuh; uniform float uKontras; uniform vec3 uBayang; uniform vec3 uSorot;
    uniform vec3 uLantai; uniform float uVinyet; uniform float uButir; varying vec2 vUv;
    float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
    void main(){
      vec3 c = clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0);
      c = mix(c, c * c * (3.0 - 2.0 * c), uKontras);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, uJenuh);
      c += (1.0 - smoothstep(0.0, 0.5, l)) * uBayang + smoothstep(0.55, 1.0, l) * uSorot;
      // the floor: the darkest tone is a deep blue, never black
      c = uLantai + clamp(c, 0.0, 1.0) * (1.0 - uLantai);
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.2);
      c *= 1.0 - uVinyet * smoothstep(0.38, 0.98, length(d));
      c += (hash(vUv * uRes + uTime * 17.0) - 0.5) * uButir;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export type Rupa3D = {
  /** ink line: width in px at 1080 wide, strength 0…1 */
  tinta?: [number, number];
  /** lens: how fast things blur off the focus distance, and the most they blur */
  lensa?: [number, number];
  pendar?: number;
  jenuh?: number; kontras?: number; bayang?: [number, number, number]; sorot?: [number, number, number]; lantai?: [number, number, number]; vinyet?: number;
};

export const Pasca: React.FC<{ shot: Shot; frame: number; rupa?: Rupa3D }> = ({ shot, frame, rupa = {} }) => {
  const { gl, scene, camera, size } = useThree();
  const chain = useMemo(() => {
    const w = size.width, h = size.height;
    const composer = new EffectComposer(gl, new WebGLRenderTarget(w, h, { type: HalfFloatType, samples: 4 }));
    composer.setPixelRatio(1);
    composer.setSize(w, h);
    composer.addPass(new RenderPass(scene, camera));
    const berat = efekBerat();
    if (berat) {
      const gtao = new GTAOPass(scene, camera, w, h);
      gtao.blendIntensity = 1.0;
      gtao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.8, thickness: 0.5, scale: 1.0, samples: 16, distanceFallOff: 1.0, screenSpaceRadius: false });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 });
      composer.addPass(withoutFx(gtao, camera));
    }
    const tinta = new TintaPass(scene, camera, w, h);
    composer.addPass(tinta);
    const dof = withoutFx(new BokehPass(scene, camera, { focus: 10, aperture: 0.002, maxblur: 0.01 }), camera);
    if (berat) composer.addPass(dof);
    const bloom = new UnrealBloomPass(new Vector2(w, h), 0.24, 0.75, 0.93);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    const smaa = pasangSMAA(composer, w, h);
    const grade = new ShaderPass(GradeShader);
    grade.uniforms.uRes.value.set(w, h);
    composer.addPass(grade);
    return { composer, tinta, dof, bloom, grade, smaa };
  }, [gl, scene, camera, size.width, size.height]);
  useSmaaSiap(chain.smaa);

  useLayoutEffect(() => {
    const u = chain.dof.uniforms as unknown as Record<string, { value: number }>;
    const [laju, maks] = rupa.lensa ?? [1, 1];
    u.focus.value = shot.focus;
    u.aperture.value = 0.0011 * laju;
    u.maxblur.value = 0.0105 * maks;
    chain.tinta.uniforms.uTebal.value = rupa.tinta?.[0] ?? 1.6;
    chain.tinta.uniforms.uKuat.value = rupa.tinta?.[1] ?? 0.92;
    chain.bloom.strength = rupa.pendar ?? 0.24;
    const g = chain.grade.uniforms;
    g.uTime.value = frame % 997;
    g.uJenuh.value = rupa.jenuh ?? 1.22;
    g.uKontras.value = rupa.kontras ?? 0.34;
    g.uBayang.value.set(...(rupa.bayang ?? [-0.02, 0.0, 0.06]));
    g.uSorot.value.set(...(rupa.sorot ?? [0.03, 0.012, -0.03]));
    g.uLantai.value.set(...(rupa.lantai ?? [0.04, 0.035, 0.075]));
    g.uVinyet.value = rupa.vinyet ?? 0.3;
  }, [frame, chain, shot, rupa]);

  useFrame(() => { chain.composer.render(); }, 1);
  return null;
};
