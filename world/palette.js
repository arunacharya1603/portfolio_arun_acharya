// The environment is lit independently of the exhibits, logo and project screens.
// These display RGB values are emitted as GLSL constants when the material is built.
const colors = {
  zenith:   0x030911,
  horizon:  0x345875,
  mist:     0x79b5bd,
  rock:     0x060d16,
  shale:    0x314960,
  ridge:    0x77a3b9,
  deep:     0x010711,
  current:  0x258cfc,
  lagoon:   0x16cabe,
  mint:     0x81f7d4,
  frost:    0xd0f8ff
};
export const light = Object.fromEntries(Object.entries(colors).map(([name,hex]) => {
  const values=[16,8,0].map(shift=>(((hex>>shift)&255)/255).toFixed(4));
  return [name,'vec3('+values.join(',')+')'];
}));
