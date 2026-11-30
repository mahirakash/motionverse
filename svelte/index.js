import { mount } from '../dist/motionverse.esm.js';

/** Svelte action: <div use:motionverse={{ effect: 'aurora', color: '#5ee6a8' }} style="height:520px" /> */
export function motionverse(node, params) {
  let destroy = mount(node, params.effect, params);
  return {
    update(p) { destroy(); destroy = mount(node, p.effect, p); },
    destroy() { destroy(); }
  };
}
export default motionverse;
