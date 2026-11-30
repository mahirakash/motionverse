'use client';
import { createElement, useEffect, useRef } from 'react';
import { mount } from '../dist/motionverse.esm.js';

/** <Motionverse effect="black-hole" color="#5ee6a8" height={520}>children</Motionverse> */
export function Motionverse({ effect, height = 520, className, style, children, ...options }) {
  const ref = useRef(null);
  const key = effect + JSON.stringify(options);
  useEffect(() => mount(ref.current, effect, options), [key]);
  return createElement('div', { ref, className, style: { position: 'relative', height, ...style } }, children);
}
export default Motionverse;
