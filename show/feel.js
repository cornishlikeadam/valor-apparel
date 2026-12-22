/* Feel: cloth that answers the mouse before anyone presses anything.
   Feel.make() gives one garment its feel; Feel.inject(shader, feel) puts it in a material; feel.brush() and feel.tick() run it.
   The hem trails when the garment moves, and a touch runs through the fabric as a ripple. */
window.Feel = (() => {
  const T = THREE;
  function make(top = 1, bottom = 0) {
    const u = { fHem: { value: new T.Vector2(top, bottom) }, fSway: { value: new T.Vector3() }, fPoke: { value: new T.Vector4(0, 0, 0, 0) }, fDir: { value: new T.Vector3(0, 0, 1) }, fWave: { value: 0 } };
    const s = { x: 0, z: 0, vx: 0, vz: 0, tx: 0, tz: 0, poke: 0 };
    return {
      u, s,
      /* p: where the cursor meets the cloth, dir: which way it pushes, both in the garment's own space; speed 0..1 */
      brush(p, dir, vx, speed) { u.fPoke.value.x = p.x; u.fPoke.value.y = p.y; u.fPoke.value.z = p.z; u.fDir.value.copy(dir); s.poke = Math.min(1, s.poke + speed * .5); s.vx += dir.z * vx; s.vz += -dir.x * vx },
      /* side to side push from outside: the rail sliding, a neighbour knocked, a draft */
      push(x, z = 0) { s.vx += x; s.vz += z },
      tick(dt, breath = 0) {
        s.vx += (-(s.x - breath) * 46 - s.vx * 4.6) * dt; s.vz += (-s.z * 46 - s.vz * 4.6) * dt; s.x += s.vx * dt; s.z += s.vz * dt;
        const lim = v => Math.max(-.34, Math.min(.34, v)); u.fSway.value.set(lim(s.x), lim(s.z), 0);
        s.poke *= Math.exp(-2.6 * dt); u.fPoke.value.w = s.poke; u.fWave.value += dt * 11;
        return Math.abs(s.x - breath) + Math.abs(s.vx) * .1 + Math.abs(s.z) + Math.abs(s.vz) * .1 + s.poke > .004;
      },
      still() { s.x = s.z = s.vx = s.vz = s.poke = 0; u.fSway.value.set(0, 0, 0); u.fPoke.value.w = 0 },
    };
  }
  function inject(shader, feel) {
    Object.assign(shader.uniforms, feel.u);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 fHem; uniform vec3 fSway,fDir; uniform vec4 fPoke; uniform float fWave;')
      .replace('#include <project_vertex>', `
        { float hang=clamp((fHem.x-transformed.y)/max(.01,fHem.x-fHem.y),0.,1.35); hang*=hang; transformed.x+=fSway.x*hang; transformed.z+=fSway.y*hang;
          if(fPoke.w>.001){ vec3 away=transformed-fPoke.xyz; float r=length(away),near=exp(-r*r*16.);
            float push=fPoke.w*near*(.034+.022*sin(r*40.-fWave)); transformed-=fDir*push;
            float slope=fPoke.w*near*(.022*40.*cos(r*40.-fWave)); vNormal=normalize(vNormal+normalMatrix*(away/max(r,.01))*slope*.55); } }
        #include <project_vertex>`);
  }
  return { make, inject };
})();
