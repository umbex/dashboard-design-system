const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { createDOMShim } = require('./dom-shim');

function setupDOM() {
  const { window, document } = createDOMShim();
  global.window = window;
  global.document = document;
}

function clearDOM() {
  delete global.window;
  delete global.document;
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function normalizeAsRootConfig(json) {
  if (Array.isArray(json)) return { components: json };
  if (json && (Array.isArray(json.components) || Array.isArray(json.sections))) return json;
  if (json && typeof json === 'object' && json.type) return { components: [json] };
  return { components: [] };
}

test('smoke: render all examples without throwing', () => {
  setupDOM();
  const DashboardBuilder = require('../src/design-system.js');
  const examplesDir = path.join(__dirname, '..', 'examples');
  const files = fs.readdirSync(examplesDir).filter((f) => f.endsWith('.json'));

  files.forEach((file) => {
    const config = normalizeAsRootConfig(loadJson(path.join(examplesDir, file)));
    const builder = DashboardBuilder.fromJSON(config);
    const rendered = builder.render();
    assert.ok(rendered, `render should return an element for ${file}`);
    assert.equal(rendered.className, 'shell', `rendered root should be shell for ${file}`);
  });

  clearDOM();
});

test('theme toggle + inspect labels are initialized on render', () => {
  setupDOM();
  const DashboardBuilder = require('../src/design-system.js');
  const config = {
    meta: { theme: 'dark' },
    components: [
      {
        type: 'hero-section',
        title: 'Test',
        configNavigation: [
          { label: 'Dark/Light', href: '#theme-toggle' }
        ]
      }
    ]
  };

  const builder = DashboardBuilder.fromJSON(config);
  const shell = builder.render();
  document.body.appendChild(shell);

  const themeBtn = document.querySelector('.hero-theme-toggle');
  const inspectBtn = document.querySelector('.hero-inspect-toggle');

  assert.ok(themeBtn, 'theme toggle button should exist');
  assert.ok(inspectBtn, 'inspect toggle button should exist');
  assert.equal(themeBtn.textContent, 'Light', 'dark theme should show Light as next action');
  assert.equal(inspectBtn.textContent, 'Inspect OFF', 'inspect should initialize to OFF');

  clearDOM();
});
