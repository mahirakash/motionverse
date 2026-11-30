import { defineComponent, h, ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { mount } from '../dist/motionverse.esm.js';

/** <Motionverse effect="aurora" :height="520" color="#5ee6a8" /> */
export const Motionverse = defineComponent({
  name: 'Motionverse',
  inheritAttrs: false,
  props: { effect: { type: String, required: true }, height: { type: Number, default: 520 } },
  setup(props, { attrs, slots }) {
    const el = ref(null); let destroy;
    const start = () => { destroy && destroy(); const { class: _c, style: _s, ...o } = attrs; destroy = mount(el.value, props.effect, o); };
    onMounted(start); watch(() => [props.effect, JSON.stringify(attrs)], start);
    onBeforeUnmount(() => destroy && destroy());
    return () => h('div', { ref: el, class: attrs.class, style: [{ position: 'relative', height: props.height + 'px' }, attrs.style] }, slots.default && slots.default());
  }
});
export default Motionverse;
