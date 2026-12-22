/* The Valor Show: a live 3D runway. Models walk in the clothes, the crowd claps, and you take the pictures.
   ValorShow.mount(root, { looks, onWear(look), onClap(look), onPhoto(url, look) }) -> { start, stop, send(look), clap, shoot, seat } */
window.ValorShow = (() => {
  const { Spring, soft, project, clamp, calm } = Fluid, T = THREE;
  const NAVY = 0x13213c, SAND = 0xecd3b4;
  const load = src => new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)?.dataset.ok) return ok(); const s = document.createElement('script'); s.src = src; s.onload = () => { s.dataset.ok = 1; ok() }; s.onerror = no; document.head.append(s) });
  const bytes = b64 => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer };
  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src });

  /* ---------- fabric: color, weave and the printed artwork, all placed by where the cloth sits on the body ---------- */
  const texCache = {};
  function tex(img, w, h, tint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h); if (tint) { x.globalCompositeOperation = 'source-in'; x.fillStyle = tint; x.fillRect(0, 0, w, h) } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }
  function words(s) { const c = document.createElement('canvas'); c.width = 1024; c.height = 460; const x = c.getContext('2d'), L = s.toUpperCase().split('\n').slice(0, 2); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    L.forEach((l, i) => { let z = 250; do { x.font = `italic 800 ${z}px "Barlow Condensed"` } while (x.measureText(l).width > 980 && (z -= 8) > 40); x.fillText(l, 512, L.length > 1 ? 118 + i * 224 : 230) }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }
  const blank = (() => { const t = new T.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t })();
  /* where the leg runs inside the cloth, so a picture can wrap round it and a wide leg can flare from it */
  const LIMBS = `
        uniform vec3 jA,jB,jC; uniform vec4 shape,arm;
        vec3 legLine(vec3 p){ vec3 c=p.y>jB.y?mix(jB,jA,clamp((p.y-jB.y)/(jA.y-jB.y),0.,1.)):mix(jC,jB,clamp((p.y-jC.y)/(jB.y-jC.y),0.,1.)); return vec3(c.x*(p.x<0.?-1.:1.),p.y,c.z); }`;
  function cloth(color, o = {}) {
    const m = new T.MeshPhysicalMaterial({ color, roughness: .92, metalness: 0, sheen: o.sheen ?? .22, sheenRoughness: .7, sheenColor: new T.Color(color).lerp(new T.Color(0xffffff), .18), envMapIntensity: .7, side: T.DoubleSide });
    const u = m.userData.u = { a: { value: o.a || blank }, b: { value: o.b || blank }, ra: { value: o.ra || new T.Vector4(9, 9, 1, 1) }, rb: { value: o.rb || new T.Vector4(9, 9, 1, 1) }, ink: { value: new T.Color(o.ink ?? SAND) }, back: { value: o.back ? 1 : 0 }, rib: { value: new T.Vector2(o.rib0 ?? -9, o.rib1 ?? -9) }, pk: { value: new T.Vector3(...(o.pocket || [-9, -9, 0])) }, knit: { value: o.knit || 0 },
      jA: { value: o.leg?.[0] || new T.Vector3(.1, 1, 0) }, jB: { value: o.leg?.[1] || new T.Vector3(.1, .5, 0) }, jC: { value: o.leg?.[2] || new T.Vector3(.1, 0, 0) }, arm: { value: o.arm || new T.Vector4(9, 9, 1, 0) }, shape: { value: new T.Vector4(o.wide || 0, o.puff || 0, o.panel ? 1 : 0, o.stripe ? 1 : 0) }, line: { value: new T.Color(o.stripe || 0) }, panel: { value: o.panel || blank }, wa: { value: o.wrist?.[0] || new T.Vector3() }, wb: { value: o.wrist?.[1] || new T.Vector3(9, 9, 9) } };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rest; attribute float face; varying vec3 vR; varying float vF;' + LIMBS).replace('#include <begin_vertex>', `#include <begin_vertex>
        vR=rest; vF=face;`).replace('#include <skinning_vertex>', `#include <skinning_vertex>
        if(shape.x>0.){ vec3 c=legLine(rest); float v=smoothstep(jA.y+.02,jC.y+.12,rest.y); vec2 o=rest.xz-c.xz; o.x*=o.x*c.x<0.?.55:1.; transformed.xz+=o*shape.x*v; transformed.y-=.03*shape.x*smoothstep(jB.y,jC.y,rest.y); }
        if(shape.y>0.){ float along=dot(vec2(abs(rest.x),rest.y)-arm.xy,arm.zw),k=abs(rest.x)>arm.x+.015?along:rest.y; transformed+=normalize(objectNormal)*shape.y*(.3+.7*pow(abs(sin(k*31.)),.5)); }`);
      if (o.feel) Feel.inject(s, o.feel);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vR; varying float vF; uniform sampler2D a,b; uniform vec4 ra,rb; uniform vec3 ink,pk; uniform vec2 rib; uniform float back,knit; uniform vec3 line,wa,wb; uniform sampler2D panel; ${LIMBS}
        float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
        float art(sampler2D t,vec2 p,vec4 r){vec2 q=(p-r.xy)/r.zw+.5; vec2 g=step(vec2(0),q)*step(q,vec2(1)); return texture2D(t,q).a*g.x*g.y;}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(abs(vR.x)>arm.x&&arm.x<8.){ float past=dot(vec3(abs(vR.x),vR.yz)-wa,wb); if(past>1.) discard; if(past>.84) diffuseColor.rgb*=.9; diffuseColor.rgb*=1.-.3*smoothstep(.012,.004,abs(past-.84)); }
        float far=smoothstep(.25,1.6,length(fwidth(vR))*600.);
        float fz=n3(vR*420.)*.6+n3(vR*150.)*.4; diffuseColor.rgb*=mix(.86+.28*fz,1.,far*.7);
        if(vR.y<rib.y&&vR.y>rib.x){float an=atan(vR.x,vR.z+.02)*1.; diffuseColor.rgb*=.8+.24*smoothstep(-.4,.6,sin(an*150.));}
        if(knit>.5){float an=atan(vR.x,vR.z); diffuseColor.rgb*=.66+.42*smoothstep(-.7,.7,sin(an*110.));}
        if(vF>0.&&pk.z>0.){float t=(vR.y-pk.x)/(pk.y-pk.x),w=pk.z-.075*max(0.,t-.25)/.75,d=min(abs(abs(vR.x)-w),abs(t-1.)*(pk.y-pk.x)); if(t>0.&&t<1.02&&abs(vR.x)<w+.004) diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.004,d));}
        if(shape.y>0.){float along=dot(vec2(abs(vR.x),vR.y)-arm.xy,arm.zw),k=abs(vR.x)>arm.x+.015?along:vR.y; diffuseColor.rgb*=.52+.48*pow(abs(sin(k*31.)),.42);}
        if(shape.z>0.||shape.w>0.){ vec3 c=legLine(vR); vec2 q=vec2(atan(vR.x-c.x,vR.z-c.z)/6.28318+.5,(vR.y-jC.y)/(jA.y+.06-jC.y)); vec2 gx=dFdx(q),gy=dFdy(q); gx.x-=floor(gx.x+.5); gy.x-=floor(gy.x+.5);
          if(shape.z>0.&&arm.x>8.){ vec3 w=textureGrad(panel,q,gx,gy).rgb; diffuseColor.rgb=mix(diffuseColor.rgb,w*(.9+.2*fz),smoothstep(1.02,1.,q.y)); }
          if(shape.w>0.){ float on; if(arm.x>8.) on=smoothstep(.026,.02,abs(q.x-(vR.x<0.?.25:.75))); else { vec2 e=vec2(abs(vR.x),vR.y)-arm.xy; float l=dot(e,arm.zw),t=dot(e,vec2(-arm.w,arm.z)); on=l>-.02&&t>0.&&abs(vR.x)>arm.x-.05?smoothstep(.016,.011,abs(vR.z-mix(.02,.16,smoothstep(.2,.48,l)))):0.; } diffuseColor.rgb=mix(diffuseColor.rgb,line,on); } }
        float A=vF>0.?art(a,vR.xy,ra):0.; vec2 bp=vec2(-vR.x,vR.y); float B=(back>.5?vF<0.:vF>0.)?art(b,back>.5?bp:vR.xy,rb):0.;
        float I=max(A,B); diffuseColor.rgb=mix(diffuseColor.rgb,ink*(.94+.1*fz),I);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float e=n3(vR*300.); vec3 g=vec3(dFdx(e),dFdy(e),0.); normal=normalize(normal-g*.35*(1.-far));}`) };
    return m;
  }

  /* ---------- people ---------- */
  const bank = {};
  async function person(name) {
    if (bank[name]) return bank[name];
    return bank[name] = (async () => {
      await load(`show/${name}.js`);
      const g = await new Promise((ok, no) => new T.GLTFLoader().parse(bytes(ValorCast[name]), '', ok, no)); delete ValorCast[name];
      const root = g.scene, N = {}, B = {}; root.updateMatrixWorld(true);
      root.traverse(o => { if (o.isBone) B[o.name] = o; if (o.isSkinnedMesh || o.isMesh) { const k = ['body', 'eyes', 'brow', 'lash', 'hair', 'shoes', 'pants', 'jacket', 'beanie', 'pullover'].find(k => o.name.startsWith(k) || o.parent?.name === k); (N[k] ||= []).push(o); o.frustumCulled = false; o.castShadow = !/brow|lash|eyes/.test(k); o.receiveShadow = true } });
      const v = new T.Vector3(), p = n => B[n].getWorldPosition(new T.Vector3());
      for (const k of ['pants', 'jacket', 'pullover', 'beanie']) for (const m of N[k]) { const c = m.geometry.attributes.position.count, r = new Float32Array(c * 3), f = new Float32Array(c); for (let i = 0; i < c; i++) { m.getVertexPosition(i, v); m.localToWorld(v); v.toArray(r, i * 3); f[i] = m.geometry.attributes.normal.getZ(i) } m.geometry.setAttribute('rest', new T.BufferAttribute(r, 3)); m.geometry.setAttribute('face', new T.BufferAttribute(f, 1)) }
      root.traverse(o => { const m = o.material; if (!m) return; if (m.map) m.map.anisotropy = 8;
        if (/^(brow|lash|hair|eyes)/.test(m.name)) { m.transparent = !/hair/.test(m.name); m.alphaTest = /hair/.test(m.name) ? .4 : .02; m.depthWrite = /hair/.test(m.name); m.side = /hair/.test(m.name) ? 2 : 0 } if (/hair/.test(m.name)) { m.color.set(name === 'cole' ? 0x9a7b5c : 0x3a3230); m.roughness = .6 } if (/skin/.test(m.name)) { m.roughness = .55; if (name === 'cole' || name === 'mina') m.color.set(0xf0dccb) } if (/tee/.test(m.name)) m.color.set(0x10131a) });
      const clip = n => g.animations.find(a => a.name.startsWith(n)), foot = B.foot_l, mix = new T.AnimationMixer(root), w = mix.clipAction(clip('walk')); w.play(); let lo = 9, hi = -9, gap = 9, pass = 0;
      for (let i = 0; i < 24; i++) { mix.setTime(w.getClip().duration * i / 24); root.updateMatrixWorld(true); const z = p('foot_l').z; lo = Math.min(lo, z); hi = Math.max(hi, z); const g2 = Math.abs(z - p('foot_r').z) + Math.abs(p('foot_l').y - p('foot_r').y) * .5; if (g2 < gap) { gap = g2; pass = i / 24 } } mix.stopAllAction(); mix.uncacheRoot(root);
      return { root, clips: { walk: clip('walk'), idle: clip('idle') }, speed: 2 * (hi - lo) / w.getClip().duration * .93, pass, at: { neck: p('neck_01'), hand: p('hand_l'), hip: p('thigh_l'), sh: p('upperarm_l'), knee: p('calf_l'), head: p('head'), foot: p('foot_l'), elbow: p('lowerarm_l') } };
    })();
  }
  const INK = c => new T.Color(c).getHSL({}, T.SRGBColorSpace).l > .5 ? NAVY : SAND;
  /* pictures that only some clothes need: the church window that wraps each leg, and the word on the waistband */
  let legPic = null;
  const legs = () => legPic ||= (async () => {
    await load('show/goods-art.js'); const [g1, g2, word] = await Promise.all([GoodsArt.glass, GoodsArt.glass2, GoodsArt.word].map(image)), c = document.createElement('canvas'); c.width = 1024; c.height = 1536; const x = c.getContext('2d');
    x.fillStyle = '#0c4a30'; x.fillRect(0, 0, 1024, 1536);
    for (const m of [0, 512, 1024]) for (const [g, y, h, w] of [[g1, 96, 770, 400], [g2, 880, 540, 392]]) { x.save(); x.beginPath(); const l = m - w / 2; x.moveTo(l, y + h); x.lineTo(l, y + h * .3); x.quadraticCurveTo(l + 8, y + h * .1, m, y); x.quadraticCurveTo(l + w - 8, y + h * .1, l + w, y + h * .3); x.lineTo(l + w, y + h); x.closePath(); x.clip(); x.drawImage(g, l, y, w, h); x.restore() }
    x.fillStyle = '#0c4a30'; x.fillRect(0, 1424, 1024, 112); const tint = document.createElement('canvas'); tint.width = 300; tint.height = 66; const t = tint.getContext('2d'); t.drawImage(word, 0, 0, 300, 66); t.globalCompositeOperation = 'source-in'; t.fillStyle = '#e9cf98'; t.fillRect(0, 0, 300, 66);
    for (const m of [0, 512, 1024]) x.drawImage(tint, m - 150, 1446); x.fillStyle = '#c99b45'; x.fillRect(0, 1420, 1024, 7);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.wrapS = T.RepeatWrapping; const wc = document.createElement('canvas'); wc.width = 300; wc.height = 66; wc.getContext('2d').drawImage(word, 0, 0, 300, 66);
    return { map, word: new T.CanvasTexture(wc) };
  })();
  /* the archive pictures some one-of-ones are printed with */
  const pics = {}, picture = id => pics[id] ||= (async () => { await load('show/prints.js'); const t = new T.Texture(await image(ArchivePrints[id])); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t })();
  /* look: { model, garment: 'pullover' | 'jacket' | 'none', hex, pants, beanie, cap, back, print…,
             puff: 1 for a puffer, stripe: colour down the sleeves and legs, wide: 0..1 leg flare, legs: 'window', only: 'pants' }
     d.wear(look) changes the clothes on the same body, so a colour can be tried on live. */
  async function dress(look, art) {
    const P = await person(look.model), root = T.cloneSkinned(P.root), a = P.at, lk = {}, feel = Feel.make(a.head.y - .1, .1); let worn = [];
    root.traverse(o => { if (!o.isMesh) return; const k = ['body', 'eyes', 'brow', 'lash', 'hair', 'shoes', 'pants', 'jacket', 'beanie', 'pullover'].find(k => o.name.startsWith(k) || o.parent?.name === k); (lk[k] ||= []).push(o) });
    const show = (k, on) => lk[k]?.forEach(m => m.visible = on), use = (k, m) => { worn.push(m); lk[k].forEach(x => { x.material = m }) };
    const leg = [new T.Vector3(a.hip.x, a.hip.y, a.hip.z), new T.Vector3(a.knee.x, a.knee.y, a.knee.z), new T.Vector3(a.foot.x, a.foot.y, a.foot.z)], ad = new T.Vector2(a.elbow.x - a.sh.x, a.elbow.y - a.sh.y).normalize(), arm = new T.Vector4(a.sh.x, a.sh.y, ad.x, ad.y), fore = a.hand.clone().sub(a.elbow), wrist = [a.elbow, fore.clone().divideScalar(fore.lengthSq())];
    async function wear(look) {
    if (look.art && !look.print) look = { ...look, print: await picture(look.art) };
    const old = worn; worn = []; const set = look.garment === 'jacket', col = new T.Color(look.hex || '#222222'), pic = look.legs === 'window' ? await legs() : null;
    show('jacket', set); show('pullover', look.garment === 'pullover'); show('beanie', !!look.beanie); show('hair', !look.beanie);
    const ink = look.ink ?? (set ? (col.getHSL({}).l > .4 ? 0x16181d : 0xffffff) : INK(look.hex));
    const waist = a.hip.y + (a.neck.y - a.hip.y) * .16, below = o => cloth(new T.Color(look.pants || (pic ? 0x0c4a30 : set ? look.hex : 0x1b1d22)), { sheen: .3, leg, wide: look.wide, stripe: look.stripe, panel: pic?.map, feel, ...(pic ? { a: pic.word, ra: new T.Vector4(0, waist - .012, .17, .034), ink: 0xe9cf98, rib0: waist - .04, rib1: waist + .2 } : {}), ...o });
    if (set) { const lion = art.lion; use('jacket', cloth(col, { a: lion, ra: new T.Vector4(.095, a.sh.y - .13, .085, .1), ink, sheen: .25, arm, wrist, puff: look.puff ? .034 : 0, stripe: look.stripe, feel })); use('pants', below(pic ? {} : { a: lion, ra: new T.Vector4(.14, a.hip.y - .16, .06, .07), ink: look.pants ? INK(look.pants) : ink, sheen: .25 })) }
    else { const hem = a.hip.y - .035; use('pullover', cloth(col, { a: look.print ? blank : art.crest, ra: new T.Vector4(.09, a.sh.y - .135, .105, .12), b: look.back ? words(look.back) : art.back, rb: new T.Vector4(0, a.sh.y - .235, .31, look.back ? .14 : .137), back: true, ink, rib0: hem - .075, rib1: hem + .002, pocket: [hem + .035, hem + .235, .165], arm, wrist, feel }));
      use('pants', below()) }
    if (look.beanie) use('beanie', cloth(new T.Color(look.cap || 0x16233f), { b: art.cap, rb: new T.Vector4(0, a.head.y + .135, .1, .045), ink: SAND, knit: 1, sheen: .6, feel }));
    if (look.print) {
      const fabric = lk[set ? 'jacket' : 'pullover'][0].material;
      const original = fabric.onBeforeCompile;
      fabric.customProgramCacheKey = () => 'archive-print';
      fabric.onBeforeCompile = shader => {
        original(shader);
        shader.uniforms.printMap = { value: look.print };
        shader.uniforms.cut = { value: new T.Vector4(a.sh.y-.22, 1-look.y, look.reverse ? -1 : 1, look.style==='glass'?1:0) };
        shader.fragmentShader = 'uniform sampler2D printMap; uniform vec4 cut;\n' + shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
          vec2 design = vec2(vR.x*cut.z,(vR.y-cut.x));
          vec2 uvPrint=design*vec2(2.02,.64)+vec2(.5,cut.y);
          float fade=1.-smoothstep(.15,.205,max(abs(design.x),abs(design.y)*.84));
          uvPrint.x=mix(uvPrint.x,.5+.575*sin(design.x*3.9),cut.w);
          float mask=mix(fade*step(.01,vF*cut.z),1.,cut.w);
          vec3 shown=texture2D(printMap,clamp(uvPrint,.01,.99)).rgb;
          /* an all-over print: sleeves and hood take a mirrored tile of the glass, so nothing smears */
          if(cut.w>.5){ float s=smoothstep(arm.x-.005,arm.x+.03,abs(vR.x)); vec2 t=mix(vec2(vR.x,vR.y)*vec2(3.2,2.4),vec2(vR.z*3.2,dot(vec2(abs(vR.x),vR.y)-arm.xy,arm.zw)*2.2),step(.5,s)); t=abs(fract(t*.5)*2.-1.);
            shown=mix(shown,texture2D(printMap,mix(vec2(.14,.05),vec2(.86,.3),t)).rgb,max(s,smoothstep(.44,.46,uvPrint.y))); }
          diffuseColor.rgb=mix(diffuseColor.rgb,shown,mask);
          #include <roughnessmap_fragment>`);
      };
    }
    old.forEach(m => m.dispose());
    }
    await wear(look);
    const mix = new T.AnimationMixer(root), walk = mix.clipAction(P.clips.walk), idle = mix.clipAction(P.clips.idle); walk.play(); idle.play(); idle.weight = 0; walk.time = Math.random();
    return { root, mix, walk, idle, speed: P.speed, pass: P.pass, h: a.head.y, at: a, feel, wear };
  }

  /* ---------- sound: made here, no files ---------- */
  let ac; const audio = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume() } catch {} return ac };
  let noise; const nb = c => noise ||= (() => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b })();
  function clapSound(n = 1, vol = .3) { const c = audio(); if (!c) return; for (let i = 0; i < n; i++) { const t = c.currentTime + Math.random() * (n > 2 ? .55 : .02), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = nb(c); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1100; f.Q.value = 1.1; p.pan.value = Math.random() * 1.6 - .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * (.4 + Math.random() * .6), t + .002); g.gain.exponentialRampToValueAtTime(.001, t + .09); s.connect(f).connect(g).connect(p).connect(c.destination); s.start(t, Math.random() * .8, .12) } }
  function shutterSound() { const c = audio(); if (!c) return;[0, .07].forEach((d, i) => { const t = c.currentTime + d, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb(c); f.type = 'highpass'; f.frequency.value = i ? 2600 : 3800; g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .035); s.connect(f).connect(g).connect(c.destination); s.start(t, .1 * i, .05) }) }
  let beat = null;
  function music(on) { const c = audio(); if (!c) return; if (!on) { clearInterval(beat?.i); beat?.g.gain.setTargetAtTime(0, c.currentTime, .15); beat = null; return } if (beat) return;
    const g = c.createGain(); g.gain.value = .22; g.connect(c.destination); let n = 0, next = c.currentTime + .05; const notes = [43.65, 43.65, 51.91, 38.89];
    const at = t => { const k = n % 16, bar = (n >> 4) % 4; if (k % 4 === 0) { const o = c.createOscillator(), e = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .11); e.gain.setValueAtTime(.9, t); e.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(e).connect(g); o.start(t); o.stop(t + .3) }
      if (k % 4 === 2 || k === 15) { const s = c.createBufferSource(), f = c.createBiquadFilter(), e = c.createGain(); s.buffer = nb(c); f.type = 'highpass'; f.frequency.value = 7000; e.gain.setValueAtTime(.16, t); e.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f).connect(e).connect(g); s.start(t, .2, .06) }
      if ([0, 3, 6, 10, 11].includes(k)) { const o = c.createOscillator(), f = c.createBiquadFilter(), e = c.createGain(); o.type = 'sawtooth'; o.frequency.value = notes[bar] * (k === 10 ? 1.5 : 1); f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(110, t + .22); e.gain.setValueAtTime(.4, t); e.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(f).connect(e).connect(g); o.start(t); o.stop(t + .3) } n++ };
    beat = { g, i: setInterval(() => { while (next < c.currentTime + .15) { at(next); next += 60 / 104 / 4 } }, 40) } }

  /* ---------- the hall ---------- */
  function hall(art) {
    const s = new T.Scene(); s.background = new T.Color(0x0a1122); s.fog = new T.Fog(0x0a1122, 14, 34);
    const mat = (c, r = .9, o) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o }), box = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; s.add(b); return b };
    box(40, .1, 44, mat(0x0d1730, .85), 0, -.45, 0); box(3.2, .4, 17.6, mat(0x828a9e, .36, { metalness: .05 }), 0, -.2, 0);
    const glow = c => new T.MeshBasicMaterial({ color: c, toneMapped: false }), strip = glow(0xffe3bd); for (const x of [-1.62, 1.62]) box(.03, .03, 17.6, strip, x, -.03, 0); box(3.26, .03, .03, strip, 0, -.03, 8.81);
    /* back wall: a dark doorway cut in a lit wall, with the mark above */
    const wall = mat(0x1a2b4e, .95); box(9, 9, .4, wall, -5.75, 4, -9); box(9, 9, .4, wall, 5.75, 4, -9); box(2.5, 5.4, .4, wall, 0, 6.2, -9);
    for (const x of [-1.27, 1.27]) box(.04, 3.55, .06, strip, x, 1.75, -8.78); box(2.58, .04, .06, strip, 0, 3.52, -8.78); box(2.5, 3.6, .1, new T.MeshBasicMaterial({ color: 0x05080f }), 0, 1.75, -9.6);
    const lion = new T.Mesh(new T.PlaneGeometry(2.6, 3.38), new T.MeshBasicMaterial({ map: art.lionSand, transparent: true, toneMapped: false })); lion.position.set(0, 5.75, -8.77); s.add(lion);
    s.add(new T.HemisphereLight(0x9db2dd, 0x1a2033, .55));
    const key = new T.SpotLight(0xfff1de, 260, 30, .62, .7, 1.6); key.position.set(3.4, 8.5, 9.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.camera.near = 3; key.shadow.camera.far = 24; s.add(key, key.target);
    const rim = new T.SpotLight(0x9fbcff, 190, 26, .7, .8, 1.6); rim.position.set(-4.5, 7, -6.5); s.add(rim, rim.target); const fill = new T.SpotLight(0xffd9ae, 60, 24, .8, 1, 1.6); fill.position.set(-5, 4, 9); s.add(fill, fill.target);
    const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: 2, vertexShader: 'varying float y;varying vec3 n,e;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float y;varying vec3 n,e;void main(){float f=pow(abs(dot(n,e)),2.);gl_FragColor=vec4(1.,.93,.82,.055*f*pow(y,1.6));}' });
    for (const z of [-5, -1, 3, 7]) for (const x of [-2.6, 2.6]) { const b = new T.Mesh(new T.CylinderGeometry(.08, 1.25, 8, 24, 1, true), beamM); b.position.set(x * .62, 3.9, z); b.rotation.z = -x * .1; s.add(b); box(.22, .3, .22, mat(0x060a14), x, 7.9, z); box(.15, .02, .15, strip, x * .99, 7.74, z) }
    /* the crowd: three rows a side, with the odd phone up */
    const phone = new T.PlaneGeometry(.07, .13), seats = [];
    const screenTex = () => { const c = document.createElement('canvas'); c.width = 56; c.height = 104; const x = c.getContext('2d'); x.fillStyle = '#05080f'; x.fillRect(0, 0, 56, 104); x.fillStyle = '#26365e'; x.fillRect(4, 5, 48, 94); x.fillStyle = '#b9c6e4'; x.beginPath(); x.moveTo(22, 48); x.lineTo(34, 48); x.lineTo(52, 82); x.lineTo(4, 82); x.fill(); x.fillStyle = '#e4d3bb'; x.fillRect(25, 32, 7, 20); x.fillStyle = '#10182c'; x.fillRect(25, 51, 7, 20); x.fillStyle = '#fff'; x.beginPath(); x.arc(28, 91, 4.5, 0, 7); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t };
    for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) if (Math.random() > .08) seats.push({ x: sd * (2.45 + r * .85), y: -.05 + r * .24, z: -7.1 + i * .7 + (r % 2) * .3 + (Math.random() - .5) * .14, sd, k: Math.random() * 6.28, h: .93 + Math.random() * .16, ph: Math.random() < .2 });
    for (let r = 0; r < 3; r++) for (const sd of [-1, 1]) box(.8, .24 * (r + 1), 16, mat(0x111c36), sd * (2.45 + r * .85), -.4 + .12 * r, .3);
    /* everyone in the crowd is one of the cast, photographed from eight sides and seated in the dark */
    const im = (g, m, n) => { const x = new T.InstancedMesh(g, m, n); x.frustumCulled = false; s.add(x); return x }, N = seats.length, pg = new T.PlaneGeometry(1, 1), I = (k, n, f) => pg.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(seats.flatMap(f)), n));
    I('at', 4, q => [q.x, q.y, q.z, q.h]); I('who', 4, q => [Math.random() * 8 | 0, q.k, .45 + Math.random() * .4, Math.random() * .3]);
    const pm = new T.ShaderMaterial({ side: 2, uniforms: { map: { value: null }, t: { value: 0 }, heat: { value: 0 }, look: { value: new T.Vector3() }, fogC: { value: s.fog.color } }, vertexShader: `attribute vec4 at,who; uniform float t,heat; uniform vec3 look; varying vec2 u; varying float l,d; varying vec2 v0;
      void main(){ vec3 c=vec3(at.x+sin(t*.7+who.y)*.015,at.y+.62+smoothstep(.78,1.,heat)*(.1+.05*fract(who.y*3.7))+heat*.05*abs(sin(t*7.+who.y)),at.z); vec3 dir=cameraPosition-c; float face=atan(look.x-c.x,look.z-c.z),cam=atan(dir.x,dir.z); float k=mod(floor((cam-face)/.7853982+.5),8.);
      vec3 rt=normalize(vec3(dir.z,0.,-dir.x)); vec3 p=c+rt*position.x*.95*at.w+vec3(0.,position.y*.95*at.w,0.); u=(uv+vec2(k,who.x))/8.; v0=uv; l=who.z; d=length(dir); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 fogC; varying vec2 u,v0; varying float l,d; void main(){ if(v0.x<.02||v0.x>.98||v0.y<.01||v0.y>.97) discard; vec4 c=texture2D(map,u); if(c.a<.5) discard; vec3 k=c.rgb/c.a*l*mix(.28,1.,smoothstep(.1,.75,v0.y)); gl_FragColor=vec4(mix(k,fogC,smoothstep(12.,34.,d)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    const people = im(pg, pm, N); people.visible = false; const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), O = new T.Vector3(1, 1, 1), Z = new T.Vector3(0, 0, 0);
    for (let i = 0; i < N; i++) people.setMatrixAt(i, M);
    const hands = im(new T.SphereGeometry(.05, 8, 6).scale(.8, 1.1, .5), mat(0xffffff, .8), N * 2), phones = im(phone, new T.MeshBasicMaterial({ map: screenTex(), side: 2, toneMapped: false }), seats.filter(q => q.ph).length), c = new T.Color(); seats.forEach((q, i) => { c.set([0x2a1a13, 0x40291d, 0x5a3f30][i % 3]); hands.setColorAt(i * 2, c); hands.setColorAt(i * 2 + 1, c) });
    function crowd(t, heat, look) { let n = 0; pm.uniforms.t.value = t; pm.uniforms.heat.value = heat; pm.uniforms.look.value.copy(look); seats.forEach((q, i) => { const up = heat * .05 * Math.abs(Math.sin(t * 7 + q.k)) + clamp((heat - .78) / .22, 0, 1) * .12, yaw = Math.atan2(look.x - q.x, look.z - q.z), fx = Math.sin(yaw), fz = Math.cos(yaw), cl = Math.abs(Math.sin(t * (13 + q.k % 3) + q.k)); E.set(0, yaw, 0); Q.setFromEuler(E);
        for (const h of [-1, 1]) { const o = (.03 + .1 * cl) * h; M.compose(P.set(q.x + fx * .3 + fz * o, q.y + .5 + Math.min(1, heat * 1.6) * .22 + up, q.z + fz * .3 - fx * o), Q, heat > .03 && q.k % 1 < .4 + heat ? O : Z); hands.setMatrixAt(i * 2 + (h > 0 ? 1 : 0), M) }
        if (q.ph) { M.compose(P.set(q.x + fx * .32, q.y + .86 + up, q.z + fz * .32), Q, O); phones.setMatrixAt(n++, M) } }); for (const x of [hands, phones]) x.instanceMatrix.needsUpdate = true }
    crowd.fill = tx => { pm.uniforms.map.value = tx; people.visible = true };
    const flashes = [...Array(5)].map(() => { const f = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: art.star, toneMapped: false })); s.add(f); return f });
    return { s, key, rim, fill, crowd, seats, flashes };
  }

  /* ---------- seats: where you can sit ---------- */
  const SEATS = { front: { p: [-2.25, 1.0, 3.6], fov: 54, follow: 1 }, pit: { p: [.9, 1.25, 12.6], fov: 21, follow: 1 }, balcony: { p: [6.6, 4.6, 8.4], fov: 32, follow: .75 }, stage: { p: [1.15, 1.5, -6.6], fov: 42, follow: .9 } };

  async function mount(root, o) {
    const cv = document.createElement('canvas'); cv.className = 'show-cv'; root.prepend(cv);
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    const im = Object.fromEntries(await Promise.all(Object.entries(ValorArt).map(async ([k, v]) => [k, await image(v)])));
    const star = document.createElement('canvas'); star.width = star.height = 64; { const x = star.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }
    const art = { crest: tex(im.crest, 609, 697), back: tex(im.back, 882, 388), cap: tex(im.cap, 965, 434), lion: tex(im.lion, 512, 666), lionSand: tex(im.lion, 768, 998, '#f6dcb8'), star: new T.CanvasTexture(star) };
    await document.fonts.load('italic 800 40px "Barlow Condensed"').catch(() => {});
    const H = hall(art), sc = H.s; { const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; sc.environmentIntensity = .32 }
    const cam = new T.PerspectiveCamera(46, 1, .1, 60), on = [], queue = []; let looks = o.looks, idx = 0, t = 0, last = 0, raf = 0, live = false, busy = false, heat = 0, boost = 0, focus = null, seat = 'front', paused = false;
    /* the camera is all springs: seat, zoom, aim, and your own look-around on top */
    const sp = (v, res) => new Spring(v, () => {}, { response: res, eps: .0005 }), C = { x: sp(-2.15, 1), y: sp(1.02, 1), z: sp(3.1, 1), f: sp(46, .8), yaw: sp(0, .5), pitch: sp(0, .5), zoom: sp(1, .35) }; const aim = new T.Vector3(0, 1.2, -4), want = new T.Vector3();
    function sit(k) { seat = k; const s = SEATS[k]; C.x.to(s.p[0]); C.y.to(s.p[1]); C.z.to(s.p[2]); C.f.to(s.fov); C.yaw.to(0, { response: .7 }); C.pitch.to(0, { response: .7 }); C.zoom.to(1) }
    const YL = 1.1, PL = .45; let y0, p0;
    Fluid.drag(cv, { slop: 0, start() { y0 = C.yaw.grab(); p0 = C.pitch.grab() }, move(m) { const k = cam.fov / 46 * .0042 / C.zoom.x; C.yaw.set(soft(y0 + m.dx * k, -YL, YL, 1)); C.pitch.set(soft(p0 + m.dy * k, -PL, PL, .6)) },
      end(m) { const k = cam.fov / 46 * .0042 / C.zoom.x, go = (s, v, l) => s.to(clamp(s.x + project(v * k, .996), -l, l), { velocity: v * k, response: .5, damping: 1 }); go(C.yaw, m.vx, YL); go(C.pitch, m.vy, PL) } });
    cv.addEventListener('wheel', e => { if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return; e.preventDefault(); C.zoom.to(clamp(C.zoom.target * Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0016)), 1, 3.2), { response: .25 }) }, { passive: false });
    const tp = new Map(); let d0 = 0, z0 = 1; cv.addEventListener('pointerdown', e => { tp.set(e.pointerId, e); if (tp.size === 2) { const [a, b] = [...tp.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); z0 = C.zoom.grab() } }); cv.addEventListener('pointermove', e => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, e); if (tp.size === 2) { const [a, b] = [...tp.values()]; C.zoom.set(soft(z0 * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / d0, 1, 3.2, 1)) } }); const tu = e => { if (tp.delete(e.pointerId) && tp.size === 1) C.zoom.to(clamp(C.zoom.x, 1, 3.2)) }; addEventListener('pointerup', tu); addEventListener('pointercancel', tu);
    cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Live 3D runway. Arrow keys look around, plus and minus zoom.'); cv.addEventListener('keydown', e => { const k = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); C.yaw.to(clamp(C.yaw.target + k[0], -YL, YL)); C.pitch.to(clamp(C.pitch.target + k[1], -PL, PL)) } if ('+=-'.includes(e.key)) C.zoom.to(clamp(C.zoom.target * (e.key === '-' ? .8 : 1.25), 1, 3.2)) });

    async function next() {
      if (busy) return; busy = true; const look = queue.shift() || looks[idx++ % looks.length];
      try { const d = await dress(look, art), w = { ...d, look, z: -9.7, x: -.45, st: 'out', yaw: 0, turn: 0, k: 1 }; w.root.position.set(w.x, 0, w.z); sc.add(w.root); on.push(w) } finally { busy = false }
    }
    function step(dt) {
      t += dt; heat = Math.max(0, heat - dt * .35); boost = Math.max(0, boost - dt); const END = 7.1;
      const lastOut = on.at(-1); if (!busy && on.length < (queue.length ? 4 : 3) && (!lastOut || lastOut.z > (queue.length ? -6 : -2.2) || lastOut.st !== 'out')) next();
      for (const w of [...on]) {
        let target = 1; if (w.st === 'pose') { target = 0; w.hold -= dt; if (w.hold < 0) { w.st = 'turn' } }
        w.k += (target - w.k) * Math.min(1, dt * 5); { /* stop with the feet together: finish the step, then settle */
          const L = w.walk.getClip().duration, ph = (w.walk.time / L) % 1, near = Math.min(...[w.pass, w.pass + .5].map(q => Math.abs(((ph - q) % 1 + 1.5) % 1 - .5))); w.walk.timeScale = target ? Math.max(.2, w.k) : near < .035 ? 0 : Math.max(.45, w.k); w.idle.weight = (1 - w.k) * .5; w.walk.weight = 1 - w.idle.weight; w.mix.update(dt) }
        const v = w.speed * w.k * dt; if (w.st === 'out') { w.z += v; if (w.z > END - .3) { w.st = 'pose'; w.hold = 2.6 } }
        if (w.st === 'turn') { w.yaw = Math.min(Math.PI, w.yaw + dt * 2.5 * (.4 + .6 * w.k)); w.x += (.45 - w.x) * Math.min(1, dt * 2); w.z -= v * Math.max(0, -Math.cos(w.yaw)); if (w.yaw >= Math.PI) w.st = 'back' } else if (w.st === 'back') { w.x += (.45 - w.x) * Math.min(1, dt * 2); w.z -= v; if (w.z < -9.9) { sc.remove(w.root); w.mix.stopAllAction(); on.splice(on.indexOf(w), 1); continue } }
        w.root.position.set(w.x, 0, w.z); w.root.rotation.y = w.yaw + (w.st === 'pose' ? Math.sin(Math.max(0, 2.6 - w.hold) * 1.2) * .22 : 0);
      }
      /* watch whoever is closest and coming your way */
      const see = w => { const d = Math.hypot(w.x - C.x.x, w.z - C.z.x); return d + (w.st === 'back' ? 5 : 0) + (w.z < -8.2 ? 6 : 0) }; let best = on.slice().sort((a, b) => see(a) - see(b))[0]; if (best && focus && focus !== best && on.includes(focus) && see(focus) - see(best) < 1.6) best = focus;
      if (best !== focus) { focus = best; focus && o.onWear?.(focus.look) }
      const f = focus, S = SEATS[seat]; if (f) want.set(f.x * S.follow, seat === 'pit' ? 1.0 : .98, f.z * S.follow); aim.lerp(want, 1 - Math.exp(-dt * 3.2));
      H.crowd(t, heat, aim); const kz = f ? f.z : 0; H.key.target.position.set(0, 1, kz); H.rim.target.position.set(0, 1.2, kz); H.fill.target.position.set(0, 1, kz);
      H.flashes.forEach((q, i) => { q.material.opacity *= Math.exp(-dt * 14); if (Math.random() < dt * (.35 + heat * 1.5 + (heat > .9 ? 5 : 0))) { const s = H.seats[Math.random() * H.seats.length | 0]; q.position.set(s.x, s.y + .8, s.z); q.material.opacity = calm() ? 0 : .8 } q.quaternion.copy(cam.quaternion) });
      place();
    }
    const dir = new T.Vector3(), UP = new T.Vector3(0, 1, 0), side = new T.Vector3();
    function place() { cam.position.set(C.x.x, C.y.x, C.z.x); dir.copy(aim).sub(cam.position); dir.applyAxisAngle(UP, C.yaw.x); side.crossVectors(dir, UP).normalize(); dir.applyAxisAngle(side, C.pitch.x); cam.lookAt(dir.add(cam.position)); const nar = cam.aspect < .8 ? 1.25 : 1; cam.fov = clamp(C.f.x * nar / C.zoom.x, 8, 75); cam.updateProjectionMatrix() }
    let slow = 0, pr = Math.min(devicePixelRatio, 1.75);
    function frame(now) { raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); slow = slow * .95 + (now - last) * .05; last = now; if (slow > 30 && pr > .9) { pr *= .85; slow = 16; size() } if (!paused) step(dt); else place(); r.render(sc, cam) }
    function size() { const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; r.setPixelRatio(pr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() } new ResizeObserver(size).observe(root); size();

    /* a picture: the model sharp, the room soft behind, then a little film grain */
    function shoot() {
      if (!on.length) return null; const W = 1080, Ht = 1350, asp = cam.aspect, fov = cam.fov, bg = sc.background, fog = sc.fog; shutterSound();
      cam.aspect = W / Ht; const f = focus, d = f ? cam.position.distanceTo(want.set(f.x, 1, f.z)) : 6; cam.fov = clamp(2 * Math.atan(1.22 / d) * 57.3, 6, Math.max(fov, 74)); if (f) { const q = cam.quaternion.clone(); cam.lookAt(f.x, 1.0, f.z); const free = Math.abs(C.yaw.x) + Math.abs(C.pitch.x); if (free > .12) { cam.quaternion.copy(q); cam.fov = fov } } cam.updateProjectionMatrix();
      r.setPixelRatio(1); r.setSize(W, Ht, false); const flash = new T.SpotLight(0xffffff, 13 * Math.max(1, d * d / 14), 40, .5, .8, 2); flash.position.copy(cam.position); flash.target.position.set(f?.x || 0, 1, f?.z || 0); sc.add(flash, flash.target);
      const c = document.createElement('canvas'); c.width = W; c.height = Ht; const x = c.getContext('2d'); if (f) f.root.visible = false; r.render(sc, cam); if ('filter' in x) x.filter = 'blur(7px)'; x.drawImage(cv, -14, -14, W + 28, Ht + 28); x.filter = 'none';
      if (f) { f.root.visible = true; const hid = sc.children.filter(k => k !== f.root && k.visible && (k.isMesh || k.isGroup || on.some(w => w.root === k))); hid.forEach(k => k.visible = false); sc.background = null; r.setClearColor(0, 0); r.render(sc, cam); x.drawImage(cv, 0, 0); hid.forEach(k => k.visible = true) }
      sc.background = bg; sc.fog = fog; sc.remove(flash, flash.target);
      const g = x.createRadialGradient(W / 2, Ht / 2, Ht * .35, W / 2, Ht / 2, Ht * .78); g.addColorStop(0, 'rgba(8,12,24,0)'); g.addColorStop(1, 'rgba(8,12,24,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, Ht); const gr = document.createElement('canvas'); gr.width = gr.height = 200; const gx = gr.getContext('2d'), gi = gx.createImageData(200, 200); for (let i = 0; i < gi.data.length; i += 4) { gi.data[i] = gi.data[i + 1] = gi.data[i + 2] = Math.random() * 255; gi.data[i + 3] = 13 } gx.putImageData(gi, 0, 0); x.fillStyle = x.createPattern(gr, 'repeat'); x.fillRect(0, 0, W, Ht);
      cam.aspect = asp; cam.fov = fov; size(); place(); r.render(sc, cam); const url = c.toDataURL('image/jpeg', .9); o.onPhoto?.(url, f?.look); return url;
    }
    const api = {
      start() { if (live) return; live = true; last = performance.now(); size(); raf = requestAnimationFrame(frame) }, stop() { live = false; cancelAnimationFrame(raf); music(false) },
      clap() { heat = Math.min(1, heat + .16); clapSound(1, .5); clapSound(4 + heat * 26 | 0, .16); focus && o.onClap?.(focus.look); return heat }, shoot, seat: sit, get seatName() { return seat }, music, send(l) { queue.unshift(l); return on.length }, looks(l) { looks = l }, pause(p) { paused = p }, get now() { return focus?.look }, _: { cam, on, C, r, sc }
    };
    /* photograph the cast for the crowd */
    async function castCrowd() {
      const z = 256, rt = new T.WebGLRenderTarget(z * 8, z * 8, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 4 }), ss = new T.Scene(), oc = new T.OrthographicCamera(-.475, .475, .475, -.475, .1, 10), l = new T.DirectionalLight(0xffe9cc, 2.2); ss.environment = sc.environment; ss.environmentIntensity = .35; l.position.set(1, 2, 3); ss.add(l, new T.HemisphereLight(0x8fa8dd, 0x101828, .8));
      const W = [['#2b2f3a', 'pullover', 0], ['#7b6a55', 'jacket', 0], ['#1f2a44', 'jacket', 1], ['#5b6275', 'pullover', 0], ['#3a3029', 'jacket', 0], ['#a9a297', 'pullover', 1], ['#22252d', 'pullover', 0], ['#46506b', 'jacket', 0]];
      for (let i = 0; i < 8; i++) { const d = await dress({ model: ['dre', 'nia', 'cole', 'mina'][i % 4], garment: W[i][1], hex: W[i][0], beanie: W[i][2] }, { ...art, crest: blank, back: blank, lion: blank, cap: blank }); d.walk.weight = 0; d.idle.weight = 1; d.mix.setTime(i * .3); ss.add(d.root);
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, y = d.h - .26; oc.position.set(Math.sin(a) * 4, y, Math.cos(a) * 4); oc.lookAt(0, y, 0); rt.viewport.set(k * z, i * z, z, z); rt.scissor.set(k * z, i * z, z, z); rt.scissorTest = true; r.setRenderTarget(rt); const bg = r.getClearAlpha(); r.setClearColor(0, 0); r.clear(); r.render(ss, oc) } r.setRenderTarget(null); ss.remove(d.root); await new Promise(requestAnimationFrame) }
      H.crowd.fill(rt.texture);
    }
    await person(looks[0].model); await next(); on[0].z = -7.6; api.start(); (async () => { for (const l of looks) await person(l.model); await castCrowd() })(); return api;
  }
  return { mount, load, SEATS, dress };
})();
