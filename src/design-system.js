/**
 * ================================================================
 * DASHBOARD DESIGN SYSTEM - BUILDER PATTERN
 *
 * Unified library for composing dashboards from generic modules.
 * Supports:
 *   - Dynamic dashboard generation from JSON
 *   - Builder API with chainable methods
 *   - Template-based rendering (cloneNode)
 *   - Flexible JSON schema with defaults
 *   - Responsive design integration
 *   - Light/Dark theme support
 *
 * Usage:
 *   const dashboard = DashboardBuilder.create()
 *     .addHeroSection({ title: "..." })
 *     .addPanel({ title: "Item", items: [...] })
 *     .render();
 * ================================================================
 */

class DashboardBuilder {
  constructor() {
    this.components = [];
    this.meta = {
      theme: 'dark',
      locale: 'en',
      responsive: true,
    };
    this.inspect = {
      enabled: false,
      mode: 'always',
    };
    this.promptRuntime = {
      overlayReady: false,
      overlayElement: null,
      overlayConfig: null,
      listenersBound: false,
      lastResizeAt: 0,
    };
    this.componentRegistry = new Map();
    this.templateCache = new Map();
    this.themeStorageKey = 'dashboard-theme';
  }

  /**
   * Create new builder instance
   */
  static create() {
    return new DashboardBuilder();
  }

  /**
   * Set theme (dark/light)
   */
  setTheme(theme) {
    this.meta.theme = this._normalizeTheme(theme);
    this._applyTheme(this.meta.theme);
    return this;
  }

  _normalizeTheme(theme) {
    return String(theme || '').toLowerCase() === 'light' ? 'light' : 'dark';
  }

  _getStoredTheme() {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    try {
      const value = window.localStorage.getItem(this.themeStorageKey);
      if (!value) return null;
      return this._normalizeTheme(value);
    } catch {
      return null;
    }
  }

  _persistTheme(theme) {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(this.themeStorageKey, this._normalizeTheme(theme));
    } catch {
      // no-op (private mode/quota/etc.)
    }
  }

  _applyTheme(theme, { persist = true } = {}) {
    const normalized = this._normalizeTheme(theme);
    this.meta.theme = normalized;
    if (typeof document !== 'undefined') {
      document.documentElement?.setAttribute('data-theme', normalized);
      document.body?.setAttribute('data-theme', normalized);
      document.querySelectorAll('.shell').forEach((el) => el.setAttribute('data-theme', normalized));
    }
    this._syncThemeToggleState();
    if (persist) this._persistTheme(normalized);
  }

  _toggleTheme() {
    const next = this.meta.theme === 'light' ? 'dark' : 'light';
    this._applyTheme(next, { persist: true });
  }

  /**
   * Enable/disable inspect overlay labels
   */
  setInspect(enabled = true, mode = 'always') {
    this.inspect.enabled = !!enabled;
    this.inspect.mode = mode;
    return this;
  }

  /**
   * Backward-compatible alias
   */
  setDebug(enabled = true, mode = 'always') {
    this.inspect.enabled = !!enabled;
    this.inspect.mode = mode;
    return this;
  }

  /**
   * Register a component template
   */
  registerComponent(name, template, metadata = {}) {
    this.componentRegistry.set(name, {
      template,
      metadata: {
        name,
        displayName: metadata.displayName || name,
        description: metadata.description || '',
        tags: metadata.tags || [],
        usage: metadata.usage || [],
        responsive: metadata.responsive || 'auto',
        requiredFields: metadata.requiredFields || [],
        optionalFields: metadata.optionalFields || [],
        ...metadata
      }
    });
    return this;
  }

  /**
   * Add hero section
   */
  addHeroSection(data) {
    const defaults = {
      eyebrow: 'Dashboard',
      eyebrowHref: '/',
      title: 'Welcome',
      subtitle: '',
      quote: '',
      reflection: '',
      stats: [],
      modules: [],
      navigation: [],
      configNavigation: [],
    };
    const config = { ...defaults, ...data, type: 'hero-section' };
    this.components.push(config);
    return this;
  }

  /**
   * Add generic panel
   */
  addPanel(data) {
    const defaults = {
      title: 'Untitled',
      items: [],
      badge: null,
      responsive: 'auto',
      fullwidth: false,
    };
    const config = { ...defaults, ...data, type: 'panel' };
    this.components.push(config);
    return this;
  }

  /**
   * Add grid of panels
   */
  addPanelGrid(data) {
    const defaults = {
      columns: 'auto-fit',
      minWidth: 280,
      panels: [],
      gap: 'lg',
    };
    const config = { ...defaults, ...data, type: 'panel-grid' };
    this.components.push(config);
    return this;
  }

  /**
   * Add badge indicator
   */
  addBadge(data) {
    const defaults = {
      text: 'badge',
      badgeType: 'muted', // good, watch, bad, muted
      inline: true,
    };
    const config = { ...defaults, ...data, type: 'badge' };
    this.components.push(config);
    return this;
  }

  /**
   * Add priority list with items
   */
  addPriorityList(data) {
    const defaults = {
      title: 'Priorities',
      items: [],
      showDates: true,
      showBadges: true,
    };
    const config = { ...defaults, ...data, type: 'priority-list' };
    this.components.push(config);
    return this;
  }

  /**
   * Add timeline visualization
   */
  addTimeline(data) {
    const defaults = {
      title: 'Timeline',
      events: [],
      dateRange: { start: null, end: null },
      showScale: true,
    };
    const config = { ...defaults, ...data, type: 'timeline' };
    this.components.push(config);
    return this;
  }

  /**
   * Add review timeline with scale header and graphic tracks
   */
  addReviewTimeline(data) {
    const defaults = {
      title: 'Review Timeline',
      eyebrow: 'Timeline',
      items: [],
      dateRange: { start: null, end: null },
      scale: {
        months: [],
        weeks: []
      }
    };
    const config = { ...defaults, ...data, type: 'review-timeline' };
    this.components.push(config);
    return this;
  }

  /**
   * Add standalone review scale header
   */
  addReviewScale(data) {
    const defaults = {
      months: [],
      weeks: [],
    };
    const config = { ...defaults, ...data, type: 'review-scale' };
    this.components.push(config);
    return this;
  }

  /**
   * Add bar chart/progress bars
   */
  addBarChart(data) {
    const defaults = {
      title: 'Progress',
      bars: [],
      showLabels: true,
      showValues: true,
    };
    const config = { ...defaults, ...data, type: 'bar-chart' };
    this.components.push(config);
    return this;
  }

  /**
   * Add rolling metrics dashboard
   */
  addRollingMetrics(data) {
    const defaults = {
      title: 'Rolling Metrics',
      rule: '',
      summaryCards: [],
      months: [],
      observation: null,
    };
    const config = { ...defaults, ...data, type: 'rolling-metrics' };
    this.components.push(config);
    return this;
  }

  /**
   * Add domain section
   */
  addDomainCard(data) {
    const defaults = {
      eyebrow: 'domain',
      title: 'Domain Name',
      headline: '',
      status: 'active',
      updated: null,
      content: [],
      sourceLinks: [],
    };
    const config = { ...defaults, ...data, type: 'domain-card' };
    this.components.push(config);
    return this;
  }

  /**
   * Add table with metrics
   */
  addMetricsTable(data) {
    const defaults = {
      title: 'Metrics',
      headers: ['Metric', 'Current', 'Target', 'Status'],
      rows: [],
      responsive: true,
    };
    const config = { ...defaults, ...data, type: 'metrics-table' };
    this.components.push(config);
    return this;
  }

  /**
   * Alias for legacy schema/examples
   */
  addTableResponsive(data) {
    return this.addMetricsTable(data);
  }

  /**
   * Add section header metadata block
   */
  addSectionHeader(data) {
    const defaults = {
      eyebrow: '',
      title: '',
      meta: [],
      badge: null,
    };
    const config = { ...defaults, ...data, type: 'section-header' };
    this.components.push(config);
    return this;
  }

  /**
   * Add open point list
   */
  addOpenPointList(data) {
    const defaults = {
      title: 'Open Points',
      items: [],
    };
    const config = { ...defaults, ...data, type: 'open-point-list' };
    this.components.push(config);
    return this;
  }

  /**
   * Add source links list
   */
  addSourceLinks(data) {
    const defaults = {
      title: 'Sources',
      links: [],
    };
    const config = { ...defaults, ...data, type: 'source-links' };
    this.components.push(config);
    return this;
  }

  /**
   * Add stat card
   */
  addStatCard(data) {
    const defaults = {
      label: '',
      value: '',
      trend: '',
      unit: '',
      badge: null,
    };
    const config = { ...defaults, ...data, type: 'stat-card' };
    this.components.push(config);
    return this;
  }

  /**
   * Add finder link
   */
  addFinderLink(data) {
    const defaults = {
      label: 'Open',
      href: '#',
      title: '',
      target: '_blank',
    };
    const config = { ...defaults, ...data, type: 'finder-link' };
    this.components.push(config);
    return this;
  }

  /**
   * Add supermeeting block
   */
  addSupermeetingBlock(data) {
    const defaults = {
      title: '',
      items: [],
      metadata: '',
    };
    const config = { ...defaults, ...data, type: 'supermeeting-block' };
    this.components.push(config);
    return this;
  }

  /**
   * Add card grid
   */
  addCardGrid(data) {
    const defaults = {
      columns: '3col',
      gap: 'md',
      cards: [],
    };
    const config = { ...defaults, ...data, type: 'card-grid' };
    this.components.push(config);
    return this;
  }

  /**
   * Add metadata block
   */
  addMetadataBlock(data) {
    const defaults = {
      label: '',
      content: '',
      badge: null,
    };
    const config = { ...defaults, ...data, type: 'metadata-block' };
    this.components.push(config);
    return this;
  }

  /**
   * Add prompt section (chat-like form with file attachments)
   */
  addPromptSection(data) {
    const defaults = {
      title: 'Prompt',
      endpoint: '',
      method: 'POST',
      placeholder: 'Write your message...',
      submitLabel: 'Send',
      maxFiles: 10,
      accept: '',
      allowFiles: true,
      includeSelectionContext: true,
      showResponse: true,
      responseMode: 'json',
      extraFields: {},
      overlay: null,
    };
    const config = { ...defaults, ...data, type: 'prompt-section' };
    this.components.push(config);
    return this;
  }

  /**
   * Create custom component
   */
  addCustom(data) {
    const config = { ...data, type: data.type || 'custom-component' };
    this.components.push(config);
    return this;
  }

  /**
   * Render all components to DOM element
   */
  render(container = null) {
    this._applyTheme(this._getStoredTheme() || this.meta.theme, { persist: false });
    const shell = document.createElement('div');
    shell.className = 'shell';
    shell.setAttribute('data-theme', this.meta.theme);

    this.components.forEach((comp) => {
      const element = this._renderComponent(comp);
      if (element) {
        shell.appendChild(element);
      }
    });

    if (container) {
      container.appendChild(shell);
      this._applyInspectState();
      return container;
    }
    this._applyInspectState();
    return shell;
  }

  /**
   * Render to HTML string (for SSR/sending)
   */
  renderHTML() {
    const container = document.createElement('div');
    const rendered = this.render(container);
    return rendered.innerHTML;
  }

  /**
   * Export configuration as JSON
   */
  toJSON() {
    return {
      meta: this.meta,
      components: this.components,
    };
  }

  /**
   * Export as serializable config
   */
  toConfig() {
    return JSON.stringify(this.toJSON(), null, 2);
  }

  /**
   * Load from JSON/config
   */
  static fromJSON(config) {
    const builder = DashboardBuilder.create();
    const normalizedConfig = config || {};
    builder.meta = normalizedConfig.meta || builder.meta;

    const components = Array.isArray(normalizedConfig)
      ? normalizedConfig
      : normalizedConfig.components || normalizedConfig.sections || [];

    components.forEach((comp) => {
      switch (comp.type) {
        case 'hero-section':
          builder.addHeroSection(comp);
          break;
        case 'panel':
          builder.addPanel(comp);
          break;
        case 'panel-grid':
          builder.addPanelGrid(comp);
          break;
        case 'priority-list':
          builder.addPriorityList(comp);
          break;
        case 'timeline':
          builder.addTimeline(comp);
          break;
        case 'review-timeline':
          builder.addReviewTimeline(comp);
          break;
        case 'review-scale':
          builder.addReviewScale(comp);
          break;
        case 'bar-chart':
          builder.addBarChart(comp);
          break;
        case 'rolling-metrics':
          builder.addRollingMetrics(comp);
          break;
        case 'domain-card':
          builder.addDomainCard(comp);
          break;
        case 'metrics-table':
          builder.addMetricsTable(comp);
          break;
        case 'table-responsive':
          builder.addTableResponsive(comp);
          break;
        case 'section-header':
          builder.addSectionHeader(comp);
          break;
        case 'open-point-list':
          builder.addOpenPointList(comp);
          break;
        case 'source-links':
          builder.addSourceLinks(comp);
          break;
        case 'stat-card':
        case 'summary-card':
          builder.addStatCard(comp);
          break;
        case 'finder-link':
          builder.addFinderLink(comp);
          break;
        case 'supermeeting-block':
          builder.addSupermeetingBlock(comp);
          break;
        case 'card-grid':
          builder.addCardGrid(comp);
          break;
        case 'metadata-block':
          builder.addMetadataBlock(comp);
          break;
        case 'prompt-section':
          builder.addPromptSection(comp);
          break;
        case 'custom':
        case 'custom-component':
          builder.addCustom(comp);
          break;
        default:
          builder.addCustom(comp);
      }
    });

    return builder;
  }

  /**
   * Get component metadata by type
   */
  getComponentMetadata(type) {
    const comp = this.componentRegistry.get(type);
    return comp ? comp.metadata : null;
  }

  /**
   * Get all registered components
   */
  getAllComponents() {
    return Array.from(this.componentRegistry.entries()).map(([name, data]) => ({
      name,
      ...data.metadata
    }));
  }

  /**
   * Internal: Render individual component
   */
  _renderComponent(config) {
    const { type } = config;
    let element = null;

    switch (type) {
      case 'hero-section':
        element = this._renderHeroSection(config);
        break;
      case 'panel':
        element = this._renderPanel(config);
        break;
      case 'panel-grid':
        element = this._renderPanelGrid(config);
        break;
      case 'priority-list':
        element = this._renderPriorityList(config);
        break;
      case 'timeline':
        element = this._renderTimeline(config);
        break;
      case 'review-timeline':
        element = this._renderReviewTimeline(config);
        break;
      case 'review-scale':
        element = this._renderReviewScale(config);
        break;
      case 'bar-chart':
        element = this._renderBarChart(config);
        break;
      case 'rolling-metrics':
        element = this._renderRollingMetrics(config);
        break;
      case 'domain-card':
        element = this._renderDomainCard(config);
        break;
      case 'metrics-table':
      case 'table-responsive':
        element = this._renderMetricsTable(config);
        break;
      case 'badge':
        element = this._renderBadge(config);
        break;
      case 'section-header':
        element = this._renderSectionHeader(config);
        break;
      case 'open-point-list':
        element = this._renderOpenPointList(config);
        break;
      case 'source-links':
        element = this._renderSourceLinks(config);
        break;
      case 'stat-card':
      case 'summary-card':
      case 'metadata-block':
        element = this._renderStatCard(config);
        break;
      case 'finder-link':
        element = this._renderFinderLinks({ links: [config] });
        break;
      case 'supermeeting-block':
        element = this._renderSupermeetingBlock(config);
        break;
      case 'card-grid':
        element = this._renderCardGrid(config);
        break;
      case 'prompt-section':
        element = this._renderPromptSection(config);
        break;
      case 'custom':
      case 'custom-component':
        element = this._renderCustom(config);
        break;
      default:
        element = null;
    }

    return this._decorateModuleElement(element, type);
  }

  _decorateModuleElement(element, type) {
    if (!element || !element.classList || type === 'badge') return element;
    element.classList.add('ds-module');
    if (!element.getAttribute('data-module-type')) {
      element.setAttribute('data-module-type', type);
    }
    return element;
  }

  _applyInspectState() {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.toggle('inspect-modules', !!this.inspect.enabled);
    this._syncInspectButtonState();
    this._syncThemeToggleState();
    this._setupPromptOverlay();
  }

  _syncInspectButtonState(scopeRoot = null) {
    if (typeof document === 'undefined') return;
    const root = scopeRoot && typeof scopeRoot.querySelectorAll === 'function' ? scopeRoot : document;
    const enabled = document.body
      ? document.body.classList.contains('inspect-modules')
      : !!this.inspect.enabled;
    root.querySelectorAll('.hero-inspect-toggle').forEach((btn) => {
      btn.classList.toggle('is-current', enabled);
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.textContent = enabled ? 'Inspect ON' : 'Inspect OFF';
    });
  }

  _syncThemeToggleState(scopeRoot = null) {
    if (typeof document === 'undefined') return;
    const isLight = this.meta.theme === 'light';
    const root = scopeRoot && typeof scopeRoot.querySelectorAll === 'function' ? scopeRoot : document;
    root.querySelectorAll('.hero-theme-toggle').forEach((btn) => {
      const lightLabel = btn.getAttribute('data-label-light') || 'Light';
      const darkLabel = btn.getAttribute('data-label-dark') || 'Dark';
      btn.classList.toggle('is-current', isLight);
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.textContent = isLight ? darkLabel : lightLabel;
      btn.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    });
  }

  _isThemeToggleItem(item = {}) {
    const label = String(item.label || item.text || '').toLowerCase();
    const href = String(item.href || '').toLowerCase();
    const action = String(item.action || '').toLowerCase();
    return (
      item.themeToggle === true
      || action === 'toggle-theme'
      || href === '#theme-toggle'
      || label === 'dark/light'
      || label === 'theme'
    );
  }

  _toggleInspectMode(forceState) {
    if (typeof document === 'undefined' || !document.body) return;
    const shouldEnable = typeof forceState === 'boolean'
      ? forceState
      : !document.body.classList.contains('inspect-modules');
    this.inspect.enabled = shouldEnable;
    document.body.classList.toggle('inspect-modules', shouldEnable);
    this._syncInspectButtonState();
  }

  _setupPromptOverlay() {
    if (typeof document === 'undefined' || !document.body) return;
    if (this.promptRuntime.overlayReady) return;

    const overlayConfig = this._getPromptOverlayConfig();
    if (!overlayConfig?.enabled) {
      this.promptRuntime.overlayReady = true;
      return;
    }

    this.promptRuntime.overlayConfig = overlayConfig;
    // Lazy-create overlay element only when actually opened.
    this.promptRuntime.overlayElement = null;
    this._bindPromptOverlayListeners();
    this.promptRuntime.overlayReady = true;
  }

  _getPromptOverlayConfig() {
    const metaConfig = this.meta?.promptOverlay || {};
    const promptSection = this.components.find((c) => c.type === 'prompt-section');
    const sectionOverlay = promptSection?.overlay || {};
    const endpoint = sectionOverlay.endpoint || promptSection?.endpoint || metaConfig.endpoint || '';

    return {
      enabled: sectionOverlay.enabled ?? metaConfig.enabled ?? false,
      trigger: sectionOverlay.trigger || metaConfig.trigger || 'option-click',
      hotkey: sectionOverlay.hotkey || metaConfig.hotkey || 'Alt+K',
      endpoint,
      method: sectionOverlay.method || promptSection?.method || metaConfig.method || 'POST',
      title: sectionOverlay.title || metaConfig.title || 'Quick Prompt',
      submitLabel: sectionOverlay.submitLabel || promptSection?.submitLabel || 'Send',
      placeholder: sectionOverlay.placeholder || promptSection?.placeholder || 'Write your message...',
      maxFiles: sectionOverlay.maxFiles || promptSection?.maxFiles || 10,
      accept: sectionOverlay.accept || promptSection?.accept || '',
      includeSelectionContext: sectionOverlay.includeSelectionContext ?? promptSection?.includeSelectionContext ?? true,
      responseMode: sectionOverlay.responseMode || promptSection?.responseMode || 'json',
      extraFields: sectionOverlay.extraFields || promptSection?.extraFields || {},
      allowFiles: sectionOverlay.allowFiles ?? promptSection?.allowFiles ?? true,
    };
  }

  _bindPromptOverlayListeners() {
    if (this.promptRuntime.listenersBound || typeof document === 'undefined') return;
    const config = this.promptRuntime.overlayConfig;
    const supportsOptionClick = config.trigger === 'option-click' || config.trigger === 'both';
    const supportsHotkey = config.trigger === 'hotkey' || config.trigger === 'both';

    if (supportsOptionClick) {
      document.addEventListener('click', (event) => {
        const now = Date.now();
        if (now - (this.promptRuntime.lastResizeAt || 0) < 400) return;
        if (this.promptRuntime.overlayElement?.classList.contains('is-open')) return;
        if (event.target?.closest?.('.prompt-overlay-backdrop')) return;
        if (event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        if (!event.altKey) return;
        if (!event.target?.closest?.('.shell')) return;
        const selection = window.getSelection?.().toString().trim();
        if (!selection) return;
        event.preventDefault();
        this._openPromptOverlay(selection);
      });
    }

    window.addEventListener('resize', () => {
      this.promptRuntime.lastResizeAt = Date.now();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.promptRuntime.overlayElement?.classList.contains('is-open')) {
        event.preventDefault();
        this._closePromptOverlay();
        return;
      }

      if (supportsHotkey) {
        if (this._matchesHotkey(event, config.hotkey)) {
          event.preventDefault();
          const selection = window.getSelection?.().toString().trim() || '';
          this._openPromptOverlay(selection);
        }
      }
    });

    this.promptRuntime.listenersBound = true;
  }

  _matchesHotkey(event, hotkey) {
    if (!hotkey) return false;
    const normalized = String(hotkey).toLowerCase().replace(/\s+/g, '');
    const parts = normalized.split('+');
    const key = parts[parts.length - 1];
    const needsAlt = parts.includes('alt') || parts.includes('option');
    const needsCtrl = parts.includes('ctrl') || parts.includes('control');
    const needsShift = parts.includes('shift');
    const needsMeta = parts.includes('cmd') || parts.includes('meta') || parts.includes('command');

    if (!!event.altKey !== needsAlt) return false;
    if (!!event.ctrlKey !== needsCtrl) return false;
    if (!!event.shiftKey !== needsShift) return false;
    if (!!event.metaKey !== needsMeta) return false;

    const keyLower = key.toLowerCase();
    const eventKey = (event.key || '').toLowerCase();
    const eventCode = (event.code || '').toLowerCase();

    // Mac Option/Alt combos can emit "Dead" or special chars in event.key.
    // Prefer physical key matching via event.code when possible.
    let expectedCode = '';
    if (/^[a-z]$/.test(keyLower)) {
      expectedCode = `key${keyLower}`;
    } else if (/^[0-9]$/.test(keyLower)) {
      expectedCode = `digit${keyLower}`;
    } else if (keyLower === 'space') {
      expectedCode = 'space';
    } else if (keyLower === 'esc') {
      expectedCode = 'escape';
    } else if (keyLower.startsWith('key') || keyLower.startsWith('digit')) {
      expectedCode = keyLower;
    }

    if (expectedCode && eventCode === expectedCode) return true;
    return eventKey === keyLower;
  }

  _createPromptOverlayElement(config) {
    const backdrop = document.createElement('div');
    backdrop.className = 'prompt-overlay-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const panel = document.createElement('div');
    panel.className = 'prompt-overlay-panel';
    panel.addEventListener('click', (e) => e.stopPropagation());

    const head = document.createElement('div');
    head.className = 'prompt-overlay-head';

    const title = document.createElement('h3');
    title.textContent = config.title;
    head.appendChild(title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'prompt-overlay-close';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', () => this._closePromptOverlay());
    head.appendChild(closeBtn);

    panel.appendChild(head);

    const section = this._buildPromptForm(config, true);
    panel.appendChild(section);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this._closePromptOverlay();
    });

    backdrop.appendChild(panel);
    return backdrop;
  }

  _openPromptOverlay(selectionText = '') {
    if (!this.promptRuntime.overlayElement) {
      const config = this.promptRuntime.overlayConfig || this._getPromptOverlayConfig();
      if (!config?.enabled) return;
      this.promptRuntime.overlayElement = this._createPromptOverlayElement(config);
      document.body.appendChild(this.promptRuntime.overlayElement);
    }
    const overlay = this.promptRuntime.overlayElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    const textarea = overlay.querySelector('textarea[name="message"]');
    const selectionInput = overlay.querySelector('input[name="selection_context"]');
    if (selectionInput) selectionInput.value = selectionText;
    if (textarea && selectionText) {
      const prefix = textarea.dataset.promptPrefix || textarea.placeholder || 'Write your message...';
      textarea.value = `${prefix}\n${selectionText}\n\n`;
    }
    textarea?.focus();
  }

  _closePromptOverlay() {
    const overlay = this.promptRuntime.overlayElement;
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    // Remove from DOM to avoid compositor artifacts during resize/scroll.
    overlay.remove();
    this.promptRuntime.overlayElement = null;
  }

  _renderPromptSection(config) {
    const section = document.createElement('section');
    section.className = 'panel prompt-section';
    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      section.appendChild(h3);
    }
    section.appendChild(this._buildPromptForm(config, false));
    return section;
  }

  _buildPromptForm(config, isOverlay) {
    const wrapper = document.createElement('div');
    wrapper.className = isOverlay ? 'prompt-form prompt-form-overlay' : 'prompt-form';

    const form = document.createElement('form');
    form.className = 'prompt-form-body';

    const textarea = document.createElement('textarea');
    textarea.name = 'message';
    textarea.placeholder = config.placeholder || 'Write your message...';
    textarea.dataset.promptPrefix = config.placeholder || 'Write your message...';
    textarea.required = true;
    form.appendChild(textarea);

    const selectionInput = document.createElement('input');
    selectionInput.type = 'hidden';
    selectionInput.name = 'selection_context';
    selectionInput.value = '';
    form.appendChild(selectionInput);

    if (config.allowFiles) {
      let selectedFiles = [];
      const fileWrap = document.createElement('div');
      fileWrap.className = 'prompt-files';

      const fileLabel = document.createElement('label');
      fileLabel.textContent = 'Attach files';
      fileWrap.appendChild(fileLabel);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.name = 'files';
      fileInput.multiple = true;
      if (config.accept) fileInput.accept = config.accept;
      fileWrap.appendChild(fileInput);

      const dropzone = document.createElement('div');
      dropzone.className = 'prompt-dropzone';
      dropzone.textContent = 'Drag & drop files here or click to select';
      fileWrap.appendChild(dropzone);

      const selectedMeta = document.createElement('div');
      selectedMeta.className = 'prompt-files-meta';
      const selectedCount = document.createElement('div');
      selectedCount.className = 'prompt-files-count';
      const selectedList = document.createElement('div');
      selectedList.className = 'prompt-files-list';
      const clearAll = document.createElement('button');
      clearAll.type = 'button';
      clearAll.className = 'prompt-files-clear';
      clearAll.textContent = 'Clear all';
      clearAll.hidden = true;
      clearAll.addEventListener('click', () => {
        selectedFiles = [];
        updateFilesMeta();
      });
      selectedMeta.appendChild(selectedCount);
      selectedMeta.appendChild(selectedList);
      selectedMeta.appendChild(clearAll);
      fileWrap.appendChild(selectedMeta);

      const updateFilesMeta = () => {
        if (selectedFiles.length === 0) {
          selectedCount.textContent = 'No files selected';
          selectedList.innerHTML = '';
          clearAll.hidden = true;
          return;
        }
        selectedCount.textContent = `${selectedFiles.length} file(s) selected`;
        selectedList.innerHTML = '';
        clearAll.hidden = false;

        selectedFiles.forEach((file, index) => {
          const item = document.createElement('div');
          item.className = 'prompt-file-item';

          const name = document.createElement('span');
          name.className = 'prompt-file-name';
          name.textContent = file.name;
          item.appendChild(name);

          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'prompt-file-remove';
          remove.textContent = 'Remove';
          remove.addEventListener('click', () => {
            selectedFiles = selectedFiles.filter((_, i) => i !== index);
            updateFilesMeta();
          });
          item.appendChild(remove);

          selectedList.appendChild(item);
        });
      };

      const mergeFiles = (incoming) => {
        const maxFiles = config.maxFiles || 10;
        const current = [...selectedFiles];
        incoming.forEach((file) => {
          const key = `${file.name}:${file.size}:${file.lastModified}`;
          const exists = current.some((f) => `${f.name}:${f.size}:${f.lastModified}` === key);
          if (!exists) current.push(file);
        });
        selectedFiles = current.slice(0, maxFiles);
        updateFilesMeta();
      };

      fileInput.addEventListener('change', () => {
        mergeFiles(Array.from(fileInput.files || []));
        fileInput.value = '';
      });

      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
      dropzone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        if (!dropzone.contains(e.relatedTarget)) {
          dropzone.classList.remove('is-dragover');
        }
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        const dropped = Array.from(e.dataTransfer?.files || []);
        if (dropped.length > 0) mergeFiles(dropped);
      });

      updateFilesMeta();
      fileWrap._getSelectedFiles = () => selectedFiles;
      form.appendChild(fileWrap);
    }

    const status = document.createElement('div');
    status.className = 'prompt-status';
    form.appendChild(status);

    const actions = document.createElement('div');
    actions.className = 'prompt-actions';

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.textContent = config.submitLabel || 'Send';
    submit.className = 'hero-config-item';
    actions.appendChild(submit);
    form.appendChild(actions);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const endpoint = config.endpoint || this.meta?.promptEndpoint || '';
      if (!endpoint) {
        status.textContent = 'Missing endpoint configuration.';
        status.className = 'prompt-status error';
        return;
      }

      const data = new FormData();
      data.append('message', textarea.value);
      if (config.includeSelectionContext && selectionInput.value) {
        data.append('selection_context', selectionInput.value);
      }

      Object.entries(config.extraFields || {}).forEach(([k, v]) => {
        data.append(k, String(v));
      });

      const fileWrap = form.querySelector('.prompt-files');
      const selectedFiles = fileWrap?._getSelectedFiles?.() || [];
      if (selectedFiles.length > 0) {
        const files = selectedFiles.slice(0, config.maxFiles || 10);
        files.forEach((file) => data.append('files', file));
      }

      status.textContent = 'Sending...';
      status.className = 'prompt-status';
      submit.disabled = true;
      try {
        const response = await fetch(endpoint, {
          method: (config.method || 'POST').toUpperCase(),
          body: data,
        });
        const text = await response.text();
        if (!response.ok) throw new Error(text || `HTTP ${response.status}`);
        if (config.showResponse === false) {
          status.textContent = 'Sent.';
        } else {
          status.textContent = config.responseMode === 'json'
            ? (() => {
                try {
                  return JSON.stringify(JSON.parse(text), null, 2);
                } catch {
                  return text;
                }
              })()
            : text;
        }
        status.className = 'prompt-status success';
      } catch (err) {
        status.textContent = `Error: ${err.message}`;
        status.className = 'prompt-status error';
      } finally {
        submit.disabled = false;
      }
    });

    wrapper.appendChild(form);
    return wrapper;
  }

  _badgeClass(badge) {
    if (!badge) return 'muted';
    if (typeof badge === 'string') return badge;
    return badge.badgeType || badge.variant || badge.type || 'muted';
  }

  /**
   * Internal renderers - Hero Section
   */
  _renderHeroSection(config) {
    const hero = document.createElement('section');
    hero.className = 'hero';

    const header = document.createElement('div');
    header.className = 'hero-top';
    const left = document.createElement('div');
    left.className = 'hero-top-left';
    const right = document.createElement('div');
    right.className = 'hero-top-right';

    if (config.eyebrow) {
      const eyebrowLink = document.createElement('a');
      eyebrowLink.className = 'eyebrow eyebrow-link';
      eyebrowLink.href = typeof config.eyebrow === 'object'
        ? (config.eyebrow.href || config.eyebrowHref || '/')
        : (config.eyebrowHref || '/');
      eyebrowLink.textContent = typeof config.eyebrow === 'object'
        ? (config.eyebrow.label || 'Dashboard')
        : config.eyebrow;
      left.appendChild(eyebrowLink);
    }

    const configItems = config.configNavigation || [];
    if (configItems.length > 0) {
      const configNav = document.createElement('nav');
      configNav.className = 'hero-config-nav';
      configItems.forEach((item) => {
        const label = item.label || item.text || 'Action';
        if (this._isThemeToggleItem(item)) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'hero-config-item hero-theme-toggle';
          button.setAttribute('data-label-light', item.lightLabel || 'Light');
          button.setAttribute('data-label-dark', item.darkLabel || 'Dark');
          button.addEventListener('click', () => this._toggleTheme());
          configNav.appendChild(button);
          return;
        }
        if (item.href) {
          const a = document.createElement('a');
          a.href = item.href;
          a.textContent = label;
          a.className = 'hero-config-item';
          if (item.current || item.active || item.isCurrent) {
            a.classList.add('is-current');
            a.setAttribute('aria-current', 'page');
          }
          configNav.appendChild(a);
        } else {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'hero-config-item';
          button.textContent = label;
          configNav.appendChild(button);
        }
      });

      const inspectButton = document.createElement('button');
      inspectButton.type = 'button';
      inspectButton.className = 'hero-config-item hero-inspect-toggle';
      inspectButton.addEventListener('click', () => this._toggleInspectMode());
      configNav.appendChild(inspectButton);

      right.appendChild(configNav);
    } else {
      const configNav = document.createElement('nav');
      configNav.className = 'hero-config-nav';
      const inspectButton = document.createElement('button');
      inspectButton.type = 'button';
      inspectButton.className = 'hero-config-item hero-inspect-toggle';
      inspectButton.addEventListener('click', () => this._toggleInspectMode());
      configNav.appendChild(inspectButton);
      right.appendChild(configNav);
    }

    header.appendChild(left);
    header.appendChild(right);
    hero.appendChild(header);

    if (config.title) {
      const h1 = document.createElement('h1');
      h1.textContent = config.title;
      hero.appendChild(h1);
    }

    if (config.subtitle) {
      const p = document.createElement('p');
      p.textContent = config.subtitle;
      hero.appendChild(p);
    }

    if (config.quote) {
      const quote = document.createElement('div');
      quote.className = 'hero-quote';
      quote.textContent = `"${config.quote}"`;
      hero.appendChild(quote);
    }

    const reflection = config.reflection
      ? (() => {
          const el = document.createElement('div');
          el.className = 'hero-reflection';
          el.textContent = config.reflection;
          return el;
        })()
      : null;

    if (config.modules && config.modules.length > 0) {
      const moduleGrid = document.createElement('div');
      moduleGrid.className = 'hero-module-grid';

      config.modules.forEach((moduleData) => {
        const module = document.createElement('div');
        module.className = 'hero-module';

        if (moduleData.title) {
          const label = document.createElement('div');
          label.className = 'hero-prompts-label';
          label.textContent = moduleData.title;
          module.appendChild(label);
        }

        if (moduleData.items && moduleData.items.length > 0) {
          const list = document.createElement('ul');
          moduleData.items.forEach((item, index) => {
            const li = document.createElement('li');
            if (typeof item === 'string') {
              li.textContent = item;
            } else {
              const id = document.createElement('span');
              id.className = 'prompt-id';
              id.textContent = item.id || `Q${index + 1}`;
              const text = document.createElement('span');
              text.className = 'prompt-text';
              text.textContent = item.text || '';
              li.appendChild(id);
              li.appendChild(text);
            }
            list.appendChild(li);
          });
          module.appendChild(list);
        } else if (moduleData.emptyText) {
          const empty = document.createElement('p');
          empty.className = 'hero-module-empty';
          empty.textContent = moduleData.emptyText;
          module.appendChild(empty);
        }

        if (moduleData.footnote) {
          const footnote = document.createElement('div');
          footnote.className = 'hero-module-footnote';
          footnote.textContent = moduleData.footnote;
          module.appendChild(footnote);
        }

        moduleGrid.appendChild(module);
      });

      hero.appendChild(moduleGrid);
    }

    // Stats
    if (config.stats && config.stats.length > 0) {
      const topline = document.createElement('div');
      topline.className = 'topline hero-stats';

      config.stats.forEach((stat) => {
        const statDiv = document.createElement('div');
        statDiv.className = 'stat stat-chip';
        const value = document.createElement('span');
        value.className = 'value';
        value.textContent = stat.value;
        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = stat.label;
        statDiv.appendChild(value);
        statDiv.appendChild(label);
        topline.appendChild(statDiv);
      });

      hero.appendChild(topline);
    }

    // Navigation
    if (config.navigation && config.navigation.length > 0) {
      const nav = document.createElement('nav');
      nav.className = 'hero-main-nav';
      config.navigation.forEach((item) => {
        const a = document.createElement('a');
        a.href = item.href || '#';
        a.textContent = item.label;
        if (item.current || item.active || item.isCurrent) {
          a.classList.add('is-current');
          a.setAttribute('aria-current', 'page');
        }
        nav.appendChild(a);
      });

      const navRow = document.createElement('div');
      navRow.className = 'hero-nav-row';
      navRow.appendChild(nav);
      if (reflection) {
        navRow.appendChild(reflection);
      }
      hero.appendChild(navRow);
    } else if (reflection) {
      const navRow = document.createElement('div');
      navRow.className = 'hero-nav-row';
      navRow.appendChild(document.createElement('div'));
      navRow.appendChild(reflection);
      hero.appendChild(navRow);
    }

    this._syncInspectButtonState(hero);
    this._syncThemeToggleState(hero);

    return hero;
  }

  /**
   * Internal renderers - Panel
   */
  _renderPanel(config) {
    const panel = document.createElement('div');
    panel.className = 'panel';
    if (config.fullwidth) panel.classList.add('fullwidth');

    if (config.title || config.badge) {
      const head = document.createElement('div');
      head.className = 'panel-head';

      if (config.title) {
        const h3 = document.createElement('h3');
        h3.textContent = config.title;
        head.appendChild(h3);
      }

      if (config.badge) {
        const badge = document.createElement('span');
        badge.className = `badge ${this._badgeClass(config.badge)}`;
        badge.textContent = config.badge.text;
        head.appendChild(badge);
      }

      panel.appendChild(head);
    }

    if (config.items && config.items.length > 0) {
      const ul = document.createElement('ul');
      config.items.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = typeof item === 'string' ? item : item.text;
        ul.appendChild(li);
      });
      panel.appendChild(ul);
    }

    return panel;
  }

  /**
   * Internal renderers - Panel Grid
   */
  _renderPanelGrid(config) {
    const grid = document.createElement('div');
    grid.className = `grid grid--${config.columns || 'auto-fit'}`;
    grid.style.gap = `var(--gap-${config.gap || 'lg'})`;

    (config.panels || []).forEach((panelConfig) => {
      const panel = this._renderComponent({ ...panelConfig, type: panelConfig.type || 'panel' });
      grid.appendChild(panel);
    });

    return grid;
  }

  /**
   * Internal renderers - Priority List
   */
  _renderPriorityList(config) {
    const container = document.createElement('div');
    container.className = 'priority-list-container';

    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      container.appendChild(h3);
    }

    const ul = document.createElement('ul');
    ul.className = 'priority-list';

    (config.items || []).forEach((item) => {
      const li = document.createElement('li');

      const head = document.createElement('div');
      head.className = 'item-head';

      const strong = document.createElement('strong');
      strong.textContent = item.title;
      head.appendChild(strong);

      if (config.showBadges && item.badge) {
        const badge = document.createElement('span');
        badge.className = `badge ${this._badgeClass(item.badge)}`;
        badge.textContent = item.badge.text;
        head.appendChild(badge);
      }

      li.appendChild(head);

      if (item.description) {
        const desc = document.createElement('div');
        desc.textContent = item.description;
        li.appendChild(desc);
      }

      if (config.showDates && item.dueDate) {
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = `Due ${item.dueDate}`;
        li.appendChild(meta);
      }

      ul.appendChild(li);
    });

    container.appendChild(ul);
    return container;
  }

  /**
   * Internal renderers - Timeline
   */
  _renderTimeline(config) {
    const container = document.createElement('div');
    container.className = 'timeline-container';

    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      container.appendChild(h3);
    }

    const ol = document.createElement('ol');
    ol.className = 'review-items';

    (config.events || []).forEach((event) => {
      const li = document.createElement('li');
      li.className = 'review-item';

      const copy = document.createElement('div');
      copy.className = 'review-item-copy';

      const strong = document.createElement('strong');
      strong.textContent = event.title;
      copy.appendChild(strong);

      const span = document.createElement('span');
      span.textContent = `${event.category} · ${event.date}`;
      copy.appendChild(span);

      li.appendChild(copy);

      if (event.track) {
        const track = document.createElement('div');
        track.className = 'review-track';
        const marker = document.createElement('span');
        marker.className = 'review-marker';
        marker.style.left = `${event.position}%`;
        track.appendChild(marker);

        const chip = document.createElement('span');
        chip.className = 'review-date-chip';
        chip.style.left = `${event.position}%`;
        chip.textContent = event.date;
        track.appendChild(chip);
        li.appendChild(track);
      }

      ol.appendChild(li);
    });

    container.appendChild(ol);
    return container;
  }

  /**
   * Internal renderers - Review Timeline with Scale
   */
  _renderReviewTimeline(config) {
    const container = document.createElement('div');
    container.className = 'review-strip';

    // Header section with eyebrow and title
    const header = document.createElement('div');
    header.className = 'domain-header';

    if (config.eyebrow) {
      const eyebrow = document.createElement('p');
      eyebrow.className = 'eyebrow';
      eyebrow.textContent = config.eyebrow;
      header.appendChild(eyebrow);
    }

    if (config.title) {
      const title = document.createElement('h2');
      title.textContent = config.title;
      header.appendChild(title);
    }

    const domainMeta = document.createElement('div');
    domainMeta.className = 'domain-meta';
    header.appendChild(domainMeta);

    container.appendChild(header);

    // Timeline scale header (months and weeks)
    if (config.scale && (config.scale.months?.length > 0 || config.scale.weeks?.length > 0)) {
      const scaleHead = document.createElement('div');
      scaleHead.className = 'review-timeline-head';

      const label = document.createElement('div');
      label.className = 'review-timeline-label';
      label.textContent = 'Review item';
      scaleHead.appendChild(label);

      const scaleContainer = document.createElement('div');
      scaleContainer.className = 'review-scale';

      // Months row
      if (config.scale.months && config.scale.months.length > 0) {
        const monthsRow = document.createElement('div');
        monthsRow.className = 'review-scale-months';

        config.scale.months.forEach(month => {
          const span = document.createElement('span');
          span.style.width = month.width + '%';
          span.textContent = month.label;
          monthsRow.appendChild(span);
        });

        scaleContainer.appendChild(monthsRow);
      }

      // Weeks row
      if (config.scale.weeks && config.scale.weeks.length > 0) {
        const weeksRow = document.createElement('div');
        weeksRow.className = 'review-scale-weeks';

        config.scale.weeks.forEach(week => {
          const span = document.createElement('span');
          span.style.width = week.width + '%';
          span.textContent = week.label;
          weeksRow.appendChild(span);
        });

        scaleContainer.appendChild(weeksRow);
      }

      scaleHead.appendChild(scaleContainer);
      container.appendChild(scaleHead);
    }

    // Timeline items list
    const ol = document.createElement('ol');
    ol.className = 'review-items';

    (config.items || []).forEach((item) => {
      const li = document.createElement('li');
      li.className = 'review-item';

      const copy = document.createElement('div');
      copy.className = 'review-item-copy';

      const strong = document.createElement('strong');
      strong.textContent = item.title;
      copy.appendChild(strong);

      const span = document.createElement('span');
      span.textContent = `${item.category || 'Item'} · ${item.date}`;
      copy.appendChild(span);

      li.appendChild(copy);

      // Graphic track for each item
      const track = document.createElement('div');
      track.className = 'review-track';

      // Week grid background
      if (item.weekGrids && item.weekGrids.length > 0) {
        const grid = document.createElement('div');
        grid.className = 'review-track-grid';

        item.weekGrids.forEach(width => {
          const gridSpan = document.createElement('span');
          gridSpan.style.width = width + '%';
          grid.appendChild(gridSpan);
        });

        track.appendChild(grid);
      }

      // Marker and date chip at position
      if (item.position !== undefined) {
        const marker = document.createElement('span');
        marker.className = 'review-marker';
        marker.style.left = item.position + '%';
        track.appendChild(marker);

        const dateChip = document.createElement('span');
        dateChip.className = 'review-date-chip';
        dateChip.style.left = item.position + '%';
        dateChip.textContent = item.date;
        track.appendChild(dateChip);
      }

      li.appendChild(track);
      ol.appendChild(li);
    });

    container.appendChild(ol);
    return container;
  }

  _renderReviewScale(config) {
    const container = document.createElement('div');
    container.className = 'review-timeline-head';

    const label = document.createElement('div');
    label.className = 'review-timeline-label';
    label.textContent = 'Review item';
    container.appendChild(label);

    const scale = document.createElement('div');
    scale.className = 'review-scale';

    const monthsRow = document.createElement('div');
    monthsRow.className = 'review-scale-months';
    (config.months || []).forEach((month) => {
      const span = document.createElement('span');
      span.style.width = `${month.width || 0}%`;
      span.textContent = month.label || '';
      monthsRow.appendChild(span);
    });

    const weeksRow = document.createElement('div');
    weeksRow.className = 'review-scale-weeks';
    (config.weeks || []).forEach((week) => {
      const span = document.createElement('span');
      span.style.width = `${week.width || 0}%`;
      span.textContent = week.label || '';
      weeksRow.appendChild(span);
    });

    if ((config.months || []).length > 0) {
      scale.appendChild(monthsRow);
    }
    if ((config.weeks || []).length > 0) {
      scale.appendChild(weeksRow);
    }

    container.appendChild(scale);
    return container;
  }

  /**
   * Internal renderers - Bar Chart
   */
  _renderBarChart(config) {
    const container = document.createElement('div');
    container.className = 'bar-chart-container';

    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      container.appendChild(h3);
    }

    (config.bars || []).forEach((bar) => {
      const row = document.createElement('div');
      row.className = 'rolling-bar-row';

      if (config.showLabels) {
        const label = document.createElement('span');
        label.className = 'rolling-bar-label';
        label.textContent = bar.label;
        row.appendChild(label);
      }

      const track = document.createElement('div');
      track.className = 'rolling-bar-track';

      const fill = document.createElement('div');
      fill.className = `rolling-bar-fill ${bar.type || 'neutral'}`;
      fill.style.width = `${bar.value}%`;
      track.appendChild(fill);

      row.appendChild(track);

      if (config.showValues) {
        const value = document.createElement('span');
        value.className = 'rolling-bar-value';
        value.textContent = `${bar.value}%`;
        row.appendChild(value);
      }

      container.appendChild(row);
    });

    return container;
  }

  /**
   * Internal renderers - Rolling Metrics
   */
  _renderRollingMetrics(config) {
    const container = document.createElement('div');
    container.className = 'rolling-panel';

    if (config.title || config.rule || config.observation) {
      const head = document.createElement('div');
      head.className = 'rolling-head';

      const left = document.createElement('div');
      if (config.title) {
        const title = document.createElement('h3');
        title.textContent = config.title;
        left.appendChild(title);
      }
      if (config.rule) {
        const rule = document.createElement('p');
        rule.className = 'rolling-rule';
        rule.textContent = config.rule;
        left.appendChild(rule);
      }
      head.appendChild(left);

      if (config.observation) {
        const observation = document.createElement('div');
        observation.className = 'rolling-observation';
        observation.textContent = config.observation;
        head.appendChild(observation);
      }

      container.appendChild(head);
    }

    // Summary cards
    if (config.summaryCards && config.summaryCards.length > 0) {
      const summaryGrid = document.createElement('div');
      summaryGrid.className = 'rolling-summary-grid';

      config.summaryCards.forEach((card) => {
        const div = document.createElement('div');
        div.className = 'rolling-summary-card';

        const label = document.createElement('div');
        label.className = 'rolling-summary-label';
        label.textContent = card.label;
        div.appendChild(label);

        const value = document.createElement('div');
        value.className = 'rolling-summary-value';
        value.textContent = card.value;
        div.appendChild(value);

        if (card.detail) {
          const detail = document.createElement('div');
          detail.className = 'rolling-summary-detail';
          detail.textContent = card.detail;
          div.appendChild(detail);
        }

        if (card.badge) {
          const badge = document.createElement('span');
          badge.className = `badge ${this._badgeClass(card.badge)}`;
          badge.textContent = card.badge.text;
          div.appendChild(badge);
        }

        summaryGrid.appendChild(div);
      });

      container.appendChild(summaryGrid);
    }

    // Month cards
    if (config.months && config.months.length > 0) {
      const monthGrid = document.createElement('div');
      monthGrid.className = 'rolling-month-grid';

      config.months.forEach((month) => {
        const card = document.createElement('div');
        card.className = `rolling-month-card ${month.state || 'past'}`;

        const head = document.createElement('div');
        head.className = 'rolling-month-head';

        const strong = document.createElement('strong');
        strong.textContent = month.name;
        head.appendChild(strong);

        if (month.badge) {
          const badge = document.createElement('span');
          badge.className = `badge ${this._badgeClass(month.badge)}`;
          badge.textContent = month.badge.text;
          head.appendChild(badge);
        }

        card.appendChild(head);

        if (month.target) {
          const target = document.createElement('div');
          target.className = 'rolling-month-target';
          target.textContent = month.target;
          card.appendChild(target);
        }

        (month.bars || []).forEach((bar) => {
          const row = document.createElement('div');
          row.className = 'rolling-bar-row';

          const label = document.createElement('span');
          label.className = 'rolling-bar-label';
          label.textContent = bar.label;
          row.appendChild(label);

          const track = document.createElement('div');
          track.className = 'rolling-bar-track';

          const fill = document.createElement('div');
          fill.className = `rolling-bar-fill ${bar.type || 'neutral'}`;
          fill.style.width = `${bar.value}%`;
          track.appendChild(fill);

          row.appendChild(track);

          const value = document.createElement('span');
          value.className = 'rolling-bar-value';
          value.textContent = `${bar.value}%`;
          row.appendChild(value);

          card.appendChild(row);
        });

        if (month.note) {
          const note = document.createElement('div');
          note.className = 'rolling-month-note';
          note.textContent = month.note;
          card.appendChild(note);
        }

        monthGrid.appendChild(card);
      });

      container.appendChild(monthGrid);
    }

    return container;
  }

  /**
   * Internal renderers - Domain Card
   */
  _renderDomainCard(config) {
    const section = document.createElement('section');
    section.className = 'domain-card';
    section.id = config.eyebrow?.toLowerCase().replace(/\s+/g, '-') || 'domain';

    const header = document.createElement('div');
    header.className = 'domain-header';

    const headerContent = document.createElement('div');

    if (config.eyebrow) {
      const eyebrow = document.createElement('p');
      eyebrow.className = 'eyebrow';
      eyebrow.textContent = config.eyebrow;
      headerContent.appendChild(eyebrow);
    }

    if (config.title) {
      const h2 = document.createElement('h2');
      h2.textContent = config.title;
      headerContent.appendChild(h2);
    }

    header.appendChild(headerContent);

    const meta = document.createElement('div');
    meta.className = 'domain-meta';

    if (config.status) {
      const badge = document.createElement('span');
      badge.className = `badge ${config.status === 'active' ? 'good' : 'muted'}`;
      badge.textContent = config.status;
      meta.appendChild(badge);
    }

    if (config.updated) {
      const updated = document.createElement('span');
      updated.textContent = `Updated ${config.updated}`;
      meta.appendChild(updated);
    }

    header.appendChild(meta);
    section.appendChild(header);

    if (config.headline) {
      const headline = document.createElement('p');
      headline.className = 'headline';
      headline.textContent = config.headline;
      section.appendChild(headline);
    }

    (config.content || []).forEach((contentItem) => {
      const elem = this._renderComponent(contentItem);
      if (elem) section.appendChild(elem);
    });

    return section;
  }

  /**
   * Internal renderers - Metrics Table
   */
  _renderMetricsTable(config) {
    const container = document.createElement('div');
    container.className = 'metrics-table-container';

    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      container.appendChild(h3);
    }

    const table = document.createElement('table');

    // Headers
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');

    (config.headers || []).forEach((header) => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Rows
    const tbody = document.createElement('tbody');

    (config.rows || []).forEach((rowData) => {
      const tr = document.createElement('tr');

      (config.headers || []).forEach((header, index) => {
        const td = document.createElement('td');
        td.setAttribute('data-label', header);

        const cellData = rowData[index];

        if (
          typeof cellData === 'object' &&
          cellData &&
          (cellData.type === 'badge' || cellData.badgeType || cellData.variant)
        ) {
          const badge = document.createElement('span');
          badge.className = `badge ${this._badgeClass(cellData)}`;
          badge.textContent = cellData.text;
          td.appendChild(badge);
        } else {
          td.textContent = cellData;
        }

        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    container.appendChild(table);

    return container;
  }

  _renderBadge(config) {
    const wrapper = document.createElement(config.inline ? 'span' : 'div');
    wrapper.className = `badge ${this._badgeClass(config)}`;
    wrapper.textContent = config.text || 'badge';
    return wrapper;
  }

  _renderSectionHeader(config) {
    const container = document.createElement('div');
    container.className = 'section-header';

    const copy = document.createElement('div');
    if (config.eyebrow) {
      const eyebrow = document.createElement('p');
      eyebrow.className = 'eyebrow';
      eyebrow.textContent = config.eyebrow;
      copy.appendChild(eyebrow);
    }
    if (config.title) {
      const title = document.createElement('h2');
      title.textContent = config.title;
      copy.appendChild(title);
    }
    container.appendChild(copy);

    const meta = document.createElement('div');
    meta.className = 'domain-meta';
    (config.meta || []).forEach((item) => {
      const entry = document.createElement('span');
      entry.textContent = `${item.label}: ${item.value}`;
      meta.appendChild(entry);
    });
    if (config.badge) {
      const badge = document.createElement('span');
      badge.className = `badge ${this._badgeClass(config.badge)}`;
      badge.textContent = config.badge.text;
      meta.appendChild(badge);
    }
    container.appendChild(meta);
    return container;
  }

  _renderOpenPointList(config) {
    const container = document.createElement('div');
    container.className = 'panel open-point-list-panel';
    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      container.appendChild(h3);
    }

    const ul = document.createElement('ul');
    ul.className = 'priority-list';
    (config.items || []).forEach((item, index) => {
      const li = document.createElement('li');
      const head = document.createElement('div');
      head.className = 'item-head';

      const strong = document.createElement('strong');
      strong.textContent = `${item.id || `Q${index + 1}`}`;
      head.appendChild(strong);

      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = `badge ${this._badgeClass(item.badge)}`;
        badge.textContent = item.badge.text;
        head.appendChild(badge);
      }
      li.appendChild(head);

      const q = document.createElement('div');
      q.textContent = item.question || '';
      li.appendChild(q);
      ul.appendChild(li);
    });

    container.appendChild(ul);
    return container;
  }

  _renderSourceLinks(config) {
    const container = document.createElement('div');
    container.className = 'panel source-links-panel';
    if (config.title) {
      const h3 = document.createElement('h3');
      h3.textContent = config.title;
      container.appendChild(h3);
    }

    const list = document.createElement('div');
    list.className = 'finder-links';
    (config.links || []).forEach((linkData) => {
      const a = document.createElement('a');
      a.className = 'finder-link';
      a.href = linkData.href || '#';
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.textContent = linkData.label || linkData.href || 'Open';
      list.appendChild(a);
    });
    container.appendChild(list);
    return container;
  }

  _renderFinderLinks(config) {
    const container = document.createElement('div');
    container.className = 'finder-links';
    (config.links || []).forEach((linkData) => {
      const a = document.createElement('a');
      a.className = 'finder-link';
      a.href = linkData.href || '#';
      a.target = linkData.target || '_blank';
      a.rel = 'noreferrer';
      a.textContent = linkData.label || 'Open';
      container.appendChild(a);
    });
    return container;
  }

  _renderStatCard(config) {
    const card = document.createElement('div');
    card.className = 'rolling-summary-card';

    const label = document.createElement('div');
    label.className = 'rolling-summary-label';
    label.textContent = config.label || '';
    card.appendChild(label);

    const value = document.createElement('div');
    value.className = 'rolling-summary-value';
    value.textContent = config.content || config.value || '';
    card.appendChild(value);

    if (config.detail || config.trend) {
      const detail = document.createElement('div');
      detail.className = 'rolling-summary-detail';
      detail.textContent = config.detail || config.trend;
      card.appendChild(detail);
    }

    if (config.badge) {
      const badge = document.createElement('span');
      badge.className = `badge ${this._badgeClass(config.badge)}`;
      badge.textContent = config.badge.text;
      card.appendChild(badge);
    }

    return card;
  }

  _renderSupermeetingBlock(config) {
    const block = document.createElement('div');
    block.className = 'supermeeting-block';
    if (config.title) {
      const title = document.createElement('h4');
      title.textContent = config.title;
      block.appendChild(title);
    }
    const ul = document.createElement('ul');
    (config.items || []).forEach((item) => {
      const li = document.createElement('li');
      li.textContent = typeof item === 'string' ? item : item.text;
      ul.appendChild(li);
    });
    block.appendChild(ul);
    return block;
  }

  _renderCardGrid(config) {
    const grid = document.createElement('div');
    const normalizedColumns = typeof config.columns === 'number' ? `${config.columns}col` : (config.columns || '3col');
    grid.className = `grid grid--${normalizedColumns}`;
    grid.style.gap = `var(--gap-${config.gap || 'md'})`;
    (config.cards || []).forEach((card) => {
      const cardEl = this._renderComponent(card);
      if (cardEl) grid.appendChild(cardEl);
    });
    return grid;
  }

  _renderCustom(config) {
    if (Array.isArray(config.sections) && config.sections.length > 0) {
      const fragment = document.createElement('div');
      (config.sections || []).forEach((section) => {
        const elem = this._renderComponent(section);
        if (elem) fragment.appendChild(elem);
      });
      return fragment;
    }
    if (Array.isArray(config.components) && config.components.length > 0) {
      const fragment = document.createElement('div');
      (config.components || []).forEach((component) => {
        const elem = this._renderComponent(component);
        if (elem) fragment.appendChild(elem);
      });
      return fragment;
    }
    if (config.content) {
      const panel = document.createElement('div');
      panel.className = 'panel';
      panel.textContent = String(config.content);
      return panel;
    }
    return null;
  }
}

// Export for CommonJS and ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DashboardBuilder;
}
