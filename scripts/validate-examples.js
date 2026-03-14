#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const EXAMPLES_DIR = path.join(ROOT, 'examples');
const SCHEMAS_DIR = path.join(ROOT, 'schemas');

const ROOT_SCHEMA = readJson(path.join(SCHEMAS_DIR, 'dashboard-root.schema.json'));

const COMPONENT_SCHEMA_BY_TYPE = {
  'hero-section': 'hero-section.schema.json',
  panel: 'panel.schema.json',
  'panel-grid': 'panel-grid.schema.json',
  'priority-list': 'priority-list.schema.json',
  timeline: 'timeline.schema.json',
  'review-timeline': 'review-timeline.schema.json',
  'review-scale': 'review-scale.schema.json',
  'bar-chart': 'bar-chart.schema.json',
  'rolling-metrics': 'rolling-metrics.schema.json',
  'domain-card': 'domain-card.schema.json',
  'metrics-table': 'metrics-table.schema.json',
  'table-responsive': 'table-responsive.schema.json',
  badge: 'badge.schema.json',
  'section-header': 'section-header.schema.json',
  'open-point-list': 'open-point-list.schema.json',
  'source-links': 'source-links.schema.json',
  'stat-card': 'stat-card.schema.json',
  'summary-card': 'stat-card.schema.json',
  'metadata-block': 'metadata-block.schema.json',
  'finder-link': 'finder-link.schema.json',
  'supermeeting-block': 'supermeeting-block.schema.json',
  'card-grid': 'card-grid.schema.json',
  'prompt-section': 'prompt-section.schema.json',
  custom: 'custom-component.schema.json',
  'custom-component': 'custom-component.schema.json'
};

const COMPONENT_TYPES = new Set(Object.keys(COMPONENT_SCHEMA_BY_TYPE));
const SCHEMAS = {};
Object.values(COMPONENT_SCHEMA_BY_TYPE).forEach((schemaFile) => {
  if (!SCHEMAS[schemaFile]) {
    SCHEMAS[schemaFile] = readJson(path.join(SCHEMAS_DIR, schemaFile));
  }
});

let hasErrors = false;
let validatedComponents = 0;

const exampleFiles = fs.readdirSync(EXAMPLES_DIR).filter((f) => f.endsWith('.json')).sort();
for (const file of exampleFiles) {
  const filePath = path.join(EXAMPLES_DIR, file);
  const json = readJson(filePath);
  const errors = [];

  const rootConfig = normalizeAsRootConfig(json);
  validateRoot(rootConfig, errors);

  const topLevelComponents = Array.isArray(rootConfig.components)
    ? rootConfig.components
    : (rootConfig.sections || []);
  topLevelComponents.forEach((component, idx) => {
    validateComponentRecursive(component, `$components[${idx}]`, errors);
  });

  if (errors.length > 0) {
    hasErrors = true;
    console.error(`\n[ERROR] ${file}`);
    errors.forEach((error) => console.error(`  - ${error}`));
  } else {
    console.log(`[OK] ${file}`);
  }
}

  if (hasErrors) {
  process.exitCode = 1;
} else {
  console.log(`\nValidated ${exampleFiles.length} example files and ${validatedComponents} component nodes.`);
}

function validateComponentRecursive(node, pointer, errors) {
  if (!node || typeof node !== 'object') return;

  const type = node.type;
  if (!type || !COMPONENT_TYPES.has(type)) {
    errors.push(`${pointer}: unsupported or missing component type "${String(type)}"`);
    return;
  }

  const schemaName = COMPONENT_SCHEMA_BY_TYPE[type];
  const schema = SCHEMAS[schemaName];
  validateComponentAtRuntimeContract(node, schema, pointer, errors);
  validatedComponents += 1;

  Object.entries(node).forEach(([key, value]) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (item && typeof item === 'object' && typeof item.type === 'string' && COMPONENT_TYPES.has(item.type)) {
          validateComponentRecursive(item, `${pointer}.${key}[${index}]`, errors);
        }
      });
      return;
    }
    if (typeof value.type === 'string' && COMPONENT_TYPES.has(value.type)) {
      validateComponentRecursive(value, `${pointer}.${key}`, errors);
    }
  });
}

function normalizeAsRootConfig(json) {
  if (Array.isArray(json)) return { components: json };
  if (json && typeof json === 'object' && (Array.isArray(json.components) || Array.isArray(json.sections))) {
    return json;
  }
  if (json && typeof json === 'object' && typeof json.type === 'string') {
    return { components: [json] };
  }
  return { components: [] };
}

function validateRoot(rootConfig, errors) {
  if (!rootConfig || typeof rootConfig !== 'object' || Array.isArray(rootConfig)) {
    errors.push('$: root config must be an object');
    return;
  }
  const hasComponents = Array.isArray(rootConfig.components);
  const hasSections = Array.isArray(rootConfig.sections);
  if (!hasComponents && !hasSections) {
    errors.push('$: root must include "components" (preferred) or "sections" (legacy alias)');
  }
  if (ROOT_SCHEMA.properties?.meta && rootConfig.meta && typeof rootConfig.meta !== 'object') {
    errors.push('$.meta: expected object');
  }
}

function validateComponentAtRuntimeContract(component, schema, pointer, errors) {
  if (!schema || typeof schema !== 'object') return;

  // Check top-level required fields for each component contract.
  (schema.required || []).forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(component, key)) {
      errors.push(`${pointer}: missing required property "${key}"`);
    }
  });

  // Check "type" const when present.
  const typeConst = schema.properties?.type?.const;
  if (typeConst && component.type !== typeConst) {
    errors.push(`${pointer}: expected type "${typeConst}" but got "${component.type}"`);
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}
