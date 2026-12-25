// Tiny helpers for building the interface.
export function make(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** Appends children and returns the parent. */
export function fill(parent, ...children) {
  parent.append(...children);
  return parent;
}

/** Returns a setter that touches the page only when the text really changes. */
export function textSetter(node) {
  let last = null;
  return (text) => {
    if (text === last) return;
    last = text;
    node.textContent = text;
  };
}

export function classSetter(node, name) {
  let last = null;
  return (on) => {
    if (on === last) return;
    last = on;
    node.classList.toggle(name, on);
  };
}

/** A colour number as the page writes it. */
export { css } from '../core/color.js';
