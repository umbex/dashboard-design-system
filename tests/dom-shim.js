class ClassList {
  constructor(owner) {
    this.owner = owner;
    this.tokens = new Set();
  }

  _sync() {
    this.owner._className = Array.from(this.tokens).join(' ');
  }

  add(...names) {
    names.forEach((name) => {
      if (!name) return;
      this.tokens.add(String(name));
    });
    this._sync();
  }

  remove(...names) {
    names.forEach((name) => this.tokens.delete(String(name)));
    this._sync();
  }

  contains(name) {
    return this.tokens.has(String(name));
  }

  toggle(name, force) {
    const key = String(name);
    const shouldAdd = typeof force === 'boolean' ? force : !this.tokens.has(key);
    if (shouldAdd) this.tokens.add(key);
    else this.tokens.delete(key);
    this._sync();
    return shouldAdd;
  }

  setFromString(value) {
    this.tokens = new Set(String(value || '').trim().split(/\s+/).filter(Boolean));
    this._sync();
  }
}

class ElementNode {
  constructor(tagName) {
    this.tagName = String(tagName || 'div').toUpperCase();
    this.nodeType = 1;
    this.parentNode = null;
    this.children = [];
    this.attributes = new Map();
    this.style = {};
    this.dataset = {};
    this._className = '';
    this.classList = new ClassList(this);
    this.textContent = '';
    this.value = '';
  }

  get className() {
    return this._className;
  }

  set className(value) {
    this.classList.setFromString(value);
  }

  set id(value) {
    this.setAttribute('id', value);
  }

  get id() {
    return this.getAttribute('id');
  }

  setAttribute(name, value) {
    const key = String(name);
    const str = String(value);
    this.attributes.set(key, str);
    if (key === 'class') this.className = str;
    if (key.startsWith('data-')) {
      const dataKey = key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      this.dataset[dataKey] = str;
    }
  }

  getAttribute(name) {
    const key = String(name);
    if (key === 'class') return this.className;
    return this.attributes.has(key) ? this.attributes.get(key) : null;
  }

  appendChild(child) {
    if (child == null) return child;
    if (typeof child === 'string') {
      const textNode = new ElementNode('#text');
      textNode.textContent = child;
      textNode.parentNode = this;
      this.children.push(textNode);
      return textNode;
    }
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  remove() {
    if (!this.parentNode) return;
    const idx = this.parentNode.children.indexOf(this);
    if (idx >= 0) this.parentNode.children.splice(idx, 1);
    this.parentNode = null;
  }

  addEventListener() {}

  closest(selector) {
    let node = this;
    while (node) {
      if (matchesSelector(node, selector)) return node;
      node = node.parentNode;
    }
    return null;
  }

  querySelectorAll(selector) {
    const out = [];
    walk(this, (node) => {
      if (node !== this && matchesSelector(node, selector)) out.push(node);
    });
    return out;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

function walk(root, fn) {
  (root.children || []).forEach((child) => {
    fn(child);
    walk(child, fn);
  });
}

function matchesSelector(node, selector) {
  if (!node || node.nodeType !== 1 || !selector) return false;
  const sel = String(selector).trim();
  if (sel.startsWith('.')) return node.classList.contains(sel.slice(1));
  if (sel.startsWith('#')) return node.id === sel.slice(1);
  return node.tagName.toLowerCase() === sel.toLowerCase();
}

class DocumentShim {
  constructor() {
    this.documentElement = new ElementNode('html');
    this.body = new ElementNode('body');
    this.documentElement.appendChild(this.body);
  }

  createElement(tagName) {
    return new ElementNode(tagName);
  }

  createTextNode(text) {
    const node = new ElementNode('#text');
    node.textContent = String(text || '');
    return node;
  }

  querySelectorAll(selector) {
    return this.documentElement.querySelectorAll(selector);
  }

  querySelector(selector) {
    return this.documentElement.querySelector(selector);
  }

  addEventListener() {}
}

function createDOMShim() {
  const document = new DocumentShim();
  const window = {
    document,
    addEventListener() {},
    removeEventListener() {},
    localStorage: {
      _store: new Map(),
      getItem(key) {
        return this._store.has(key) ? this._store.get(key) : null;
      },
      setItem(key, value) {
        this._store.set(String(key), String(value));
      }
    }
  };
  return { window, document };
}

module.exports = { createDOMShim };
