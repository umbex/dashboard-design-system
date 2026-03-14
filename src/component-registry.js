/**
 * ================================================================
 * COMPONENT REGISTRY & METADATA
 *
 * Comprehensive metadata for all components to support:
 * - Component discovery by LLM/agents
 * - Usage recommendations
 * - Responsive behavior documentation
 * - Schema validation hints
 * ================================================================
 */

const COMPONENT_REGISTRY = {
  // CORE COMPONENTS (Massima priorità)

  'hero-section': {
    name: 'hero-section',
    displayName: 'Hero Section',
    category: 'header',
    priority: 1,
    description: 'Main dashboard header with title, quote, stats, and navigation. Use once at the top of any dashboard.',
    tags: ['header', 'hero', 'intro', 'stats', 'navigation'],
    usage: ['dashboard-header', 'page-introduction', 'overview-container'],
    responsive: {
      desktop: '100% width, multi-column layout for modules',
      tablet: 'Single column, reduced font sizes',
      mobile: 'Full width, stacked layout'
    },
    requiredFields: ['type', 'title'],
    optionalFields: ['eyebrow', 'subtitle', 'quote', 'reflection', 'stats', 'modules', 'navigation'],
    examples: 1,
    maxInstances: 1,
    nestingAllowed: false,
    schemaPath: '/schemas/hero-section.schema.json',
    defaultValues: {
      eyebrow: 'Dashboard',
      subtitle: '',
      stats: [],
      modules: [],
      navigation: []
    }
  },

  'panel': {
    name: 'panel',
    displayName: 'Info Panel',
    category: 'container',
    priority: 2,
    description: 'Generic card container for text, lists, mixed content. Highly reusable for organizing information.',
    tags: ['card', 'container', 'reusable', 'flexible-content'],
    usage: ['content-wrapper', 'list-container', 'section-header', 'notes-block', 'details-panel'],
    responsive: {
      desktop: 'Auto-fit 2-3 columns in grid',
      tablet: 'Auto-fit 1-2 columns',
      mobile: '1 column fullwidth'
    },
    requiredFields: ['type', 'title'],
    optionalFields: ['items', 'badge', 'fullwidth', 'className'],
    examples: 5,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/panel.schema.json',
    defaultValues: {
      items: [],
      badge: null,
      fullwidth: false
    }
  },

  'badge': {
    name: 'badge',
    displayName: 'Status Badge',
    category: 'indicator',
    priority: 3,
    description: 'Small inline status indicator. Types: good (on track), watch (at risk), bad (blocked), muted (inactive).',
    tags: ['status', 'indicator', 'inline', 'label'],
    usage: ['status-marker', 'priority-flag', 'state-indicator', 'alert-flag'],
    responsive: {
      desktop: 'Inline, next to title',
      tablet: 'Inline, smaller text',
      mobile: 'Inline, responsive font size'
    },
    requiredFields: ['type', 'text'],
    optionalFields: ['type', 'inline'],
    examples: 4,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/badge.schema.json',
    badgeTypes: ['good', 'watch', 'bad', 'muted'],
    defaultValues: {
      type: 'muted',
      inline: true
    }
  },

  'priority-list': {
    name: 'priority-list',
    displayName: 'Priority List',
    category: 'list',
    priority: 4,
    description: 'Organized list of action items with title, description, badge status, and due date.',
    tags: ['list', 'actions', 'tasks', 'priorities', 'deadlines'],
    usage: ['action-items', 'todo-list', 'priority-board', 'decision-tracking'],
    responsive: {
      desktop: 'Card with full layout',
      tablet: 'Condensed layout',
      mobile: 'Stacked vertical'
    },
    requiredFields: ['type', 'title', 'items'],
    optionalFields: ['showDates', 'showBadges', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/priority-list.schema.json',
    itemStructure: {
      title: 'string (required)',
      description: 'string',
      badge: 'object { type: good|watch|bad, text: string }',
      dueDate: 'string (YYYY-MM-DD)'
    },
    defaultValues: {
      showDates: true,
      showBadges: true
    }
  },

  'bar-chart': {
    name: 'bar-chart',
    displayName: 'Progress Bar Chart',
    category: 'chart',
    priority: 5,
    description: 'Horizontal progress bars showing percentage values. Perfect for metrics, coverage, utilization.',
    tags: ['chart', 'progress', 'metrics', 'percentage', 'bars'],
    usage: ['percentage-visualization', 'coverage-tracking', 'utilization-display', 'goal-progress'],
    responsive: {
      desktop: 'Full width with labels, values',
      tablet: 'Full width, compact',
      mobile: 'Stacked, simplified'
    },
    requiredFields: ['type', 'bars'],
    optionalFields: ['title', 'showLabels', 'showValues', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/bar-chart.schema.json',
    barTypes: ['locked', 'weighted', 'visible', 'neutral'],
    itemStructure: {
      label: 'string',
      value: 'number (0-999, can exceed 100)',
      type: 'locked|weighted|visible|neutral'
    },
    defaultValues: {
      showLabels: true,
      showValues: true
    }
  },

  // SECONDARY COMPONENTS (Alta priorità)

  'timeline': {
    name: 'timeline',
    displayName: 'Timeline Track',
    category: 'visualization',
    priority: 6,
    description: 'Timeline visualization with events, categories, and date markers positioned over date range.',
    tags: ['timeline', 'events', 'schedule', 'dates', 'roadmap'],
    usage: ['event-timeline', 'schedule-view', 'milestone-tracking', 'review-calendar'],
    responsive: {
      desktop: 'Full timeline with scale and markers',
      tablet: 'Compact timeline',
      mobile: 'Vertical stack, simplified'
    },
    requiredFields: ['type', 'events'],
    optionalFields: ['title', 'dateRange', 'showScale', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/timeline.schema.json',
    eventStructure: {
      title: 'string (required)',
      category: 'string',
      date: 'string (DD MMM or YYYY-MM-DD)',
      position: 'number (0-100, percentage in date range)',
      track: 'boolean (show visual track)'
    },
    dateRangeHint: 'Use ISO format: 2026-03-01 to 2026-03-31'
  },

  'review-timeline': {
    name: 'review-timeline',
    displayName: 'Review Timeline with Scale',
    category: 'visualization',
    priority: 5.5,
    description: 'Complete review timeline component with month/week scale header and timeline items with graphic tracks. Shows upcoming reviews, deadlines, and milestones across time periods.',
    tags: ['timeline', 'schedule', 'review', 'milestone', 'deadline', 'graphic-timeline'],
    usage: ['review-tracking', 'milestone-gantt', 'deadline-calendar', 'schedule-overview', 'upcoming-events'],
    responsive: {
      desktop: 'Full scale with months, weeks, and items side-by-side',
      tablet: 'Compact scale with abbreviated labels',
      mobile: 'Simplified single-column with inline dates'
    },
    requiredFields: ['type', 'items'],
    optionalFields: ['eyebrow', 'title', 'dateRange', 'scale', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/review-timeline.schema.json',
    itemStructure: {
      title: 'string (required)',
      category: 'string (e.g., People, Agency Management)',
      date: 'string (YYYY-MM-DD, required)',
      position: 'number (0-100, percentage on timeline)',
      weekGrids: 'array of numbers for week column widths'
    },
    scaleStructure: {
      months: 'array of {label, width} objects',
      weeks: 'array of {label, width} objects'
    },
    note: 'Graphic timeline tracks show item positioning relative to date range'
  },

  'domain-card': {
    name: 'domain-card',
    displayName: 'Domain Card',
    category: 'section',
    priority: 7,
    description: 'Section wrapper for a domain/topic with header, headline, content panels, and source links.',
    tags: ['section', 'domain', 'wrapper', 'container'],
    usage: ['section-container', 'topic-grouping', 'area-header', 'feature-section'],
    responsive: {
      desktop: 'Full width with multi-column content',
      tablet: 'Full width, 2-column content',
      mobile: '1 column fullwidth'
    },
    requiredFields: ['type', 'title'],
    optionalFields: ['eyebrow', 'headline', 'status', 'updated', 'content', 'sourceLinks', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: true,
    canContain: ['panel', 'panel-grid', 'priority-list', 'metrics-table'],
    schemaPath: '/schemas/domain-card.schema.json',
    statuses: ['active', 'archived', 'paused'],
    defaultValues: {
      status: 'active',
      content: [],
      sourceLinks: []
    }
  },

  'rolling-metrics': {
    name: 'rolling-metrics',
    displayName: 'Rolling Metrics Dashboard',
    category: 'dashboard',
    priority: 8,
    description: 'Budget/metrics dashboard with summary cards and month-by-month breakdown with rolling bars.',
    tags: ['metrics', 'budget', 'rolling-window', 'financial', 'dashboard-within-dashboard'],
    usage: ['budget-tracking', 'financial-overview', 'monthly-review', 'rolling-window-analysis'],
    responsive: {
      desktop: '4 summary cards, 6 month cards in grid',
      tablet: '2 summary cards, 3 month cards per row',
      mobile: '1 card per row, stacked'
    },
    requiredFields: ['type'],
    optionalFields: ['title', 'summaryCards', 'months', 'observation', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/rolling-metrics.schema.json',
    cardStructure: {
      summaryCard: {
        label: 'string',
        value: 'string (can be %, €, days, etc)',
        detail: 'string',
        badge: 'object { type, text }'
      },
      monthCard: {
        name: 'string (Jan, Feb, etc)',
        state: 'past|current|future',
        target: 'string (Target EUR 951k)',
        bars: 'array of {label, type: locked|weighted|visible, value}',
        note: 'string',
        badge: 'optional'
      }
    }
  },

  'metrics-table': {
    name: 'metrics-table',
    displayName: 'Metrics Table',
    category: 'table',
    priority: 9,
    description: 'Tabular display of KPIs with headers and rows. Responsive with data-label on mobile.',
    tags: ['table', 'metrics', 'kpi', 'data', 'comparison'],
    usage: ['kpi-display', 'comparison-matrix', 'data-overview', 'status-report'],
    responsive: {
      desktop: 'Standard table with all columns',
      tablet: 'Horizontal scroll or condensed',
      mobile: 'Vertical stack with data-label prefix'
    },
    requiredFields: ['type', 'headers', 'rows'],
    optionalFields: ['title', 'responsive', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/metrics-table.schema.json',
    rowStructure: 'Array of arrays matching header count',
    cellTypes: ['text', 'number', 'badge', 'percentage'],
    defaultValues: {
      responsive: true
    }
  },

  'summary-card': {
    name: 'rolling-summary-card',
    displayName: 'Summary Card',
    category: 'card',
    priority: 10,
    description: 'Large value card with label, detail text, and optional status badge. Good for KPIs.',
    tags: ['card', 'metric', 'summary', 'kpi', 'value-display'],
    usage: ['metric-highlight', 'kpi-card', 'stat-display', 'value-summary'],
    responsive: {
      desktop: 'Full card with all content visible',
      tablet: 'Compact layout',
      mobile: 'Stacked text, smaller values'
    },
    requiredFields: ['type', 'label', 'value'],
    optionalFields: ['detail', 'badge', 'icon', 'className'],
    examples: 4,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/rolling-metrics.schema.json'
  },

  // TERTIARY COMPONENTS (Media priorità)

  'panel-grid': {
    name: 'panel-grid',
    displayName: 'Panel Grid',
    category: 'layout',
    priority: 11,
    description: 'Responsive grid container for multiple panels. Auto-fit layout with configurable columns.',
    tags: ['grid', 'layout', 'multi-panel', 'responsive-grid'],
    usage: ['panel-layout', 'multi-column-layout', 'card-grid', 'flexible-layout'],
    responsive: {
      desktop: 'Auto-fit multiple columns',
      tablet: 'Fewer columns',
      mobile: '1 column'
    },
    requiredFields: ['type', 'panels'],
    optionalFields: ['columns', 'minWidth', 'gap', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: true,
    canContain: ['panel'],
    schemaPath: '/schemas/panel-grid.schema.json',
    columnOptions: ['auto-fit', '2col', '3col', '4col', 'fullwidth'],
    defaultValues: {
      columns: 'auto-fit',
      minWidth: 280,
      gap: 'lg'
    }
  },

  'finder-link': {
    name: 'finder-link',
    displayName: 'Finder Link',
    category: 'link',
    priority: 12,
    description: 'Link button with icon and label. Used for navigation and quick actions.',
    tags: ['link', 'button', 'icon', 'action', 'navigation'],
    usage: ['quick-nav', 'action-button', 'resource-link', 'finder-action'],
    responsive: {
      desktop: 'Icon + text inline',
      tablet: 'Icon + text, smaller',
      mobile: 'Icon + text or icon only'
    },
    requiredFields: ['type', 'label', 'href'],
    optionalFields: ['icon', 'title', 'target', 'className'],
    examples: 8,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/finder-link.schema.json'
  },

  'supermeeting-block': {
    name: 'supermeeting-block',
    displayName: 'Supermeeting Block',
    category: 'card',
    priority: 13,
    description: 'Small agenda/topic card with heading and bullet-point list. Often grouped in grids.',
    tags: ['card', 'agenda', 'block', 'list', 'meeting-item'],
    usage: ['meeting-agenda', 'topic-block', 'discussion-point', 'agenda-item'],
    responsive: {
      desktop: 'Card in auto-fit grid',
      tablet: 'Card in 2-col grid',
      mobile: '1 column'
    },
    requiredFields: ['type', 'title', 'items'],
    optionalFields: ['metadata', 'className'],
    examples: 5,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/supermeeting-block.schema.json',
    itemStructure: 'Array of strings or objects'
  },

  'review-scale': {
    name: 'review-scale',
    displayName: 'Review Scale / Timeline Ruler',
    category: 'header',
    priority: 14,
    description: 'Timeline ruler header showing months and weeks. Used above timeline events.',
    tags: ['timeline', 'scale', 'header', 'ruler', 'date-range'],
    usage: ['timeline-header', 'date-scale', 'calendar-ruler', 'period-marker'],
    responsive: {
      desktop: 'Full scale with months and weeks',
      tablet: 'Compact scale',
      mobile: 'Single row'
    },
    requiredFields: ['type'],
    optionalFields: ['months', 'weeks', 'dateRange', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/review-scale.schema.json'
  },

  // UTILITY COMPONENTS (Bassa priorità)

  'open-point-list': {
    name: 'open-point-list',
    displayName: 'Open Point List',
    category: 'list',
    priority: 15,
    description: 'List of open questions or thinking prompts. Each item has ID, question, and optional badge.',
    tags: ['list', 'questions', 'prompts', 'open-items', 'thinking'],
    usage: ['strategic-questions', 'prompt-list', 'open-decisions', 'thinking-framework'],
    responsive: {
      desktop: 'Full list with all text',
      tablet: 'Condensed',
      mobile: 'Stacked'
    },
    requiredFields: ['type', 'items'],
    optionalFields: ['title', 'className'],
    examples: 2,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/open-point-list.schema.json',
    itemStructure: {
      id: 'string (Q1, Q2, Q3, etc)',
      question: 'string',
      badge: 'optional { type, text }'
    }
  },

  'source-links': {
    name: 'source-links',
    displayName: 'Source Links',
    category: 'reference',
    priority: 16,
    description: 'List of reference links to external resources, files, or documents.',
    tags: ['links', 'references', 'sources', 'files', 'footer'],
    usage: ['reference-links', 'source-citations', 'file-links', 'footer-references'],
    responsive: {
      desktop: 'Full link list',
      tablet: 'Condensed',
      mobile: 'Stacked'
    },
    requiredFields: ['type', 'links'],
    optionalFields: ['title', 'className'],
    examples: 4,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/source-links.schema.json',
    linkStructure: {
      label: 'string',
      href: 'string or path',
      description: 'optional'
    }
  },

  'section-header': {
    name: 'section-header',
    displayName: 'Section Header',
    category: 'header',
    priority: 17,
    description: 'Metadata header for sections with eyebrow, title, meta info, and optional badge.',
    tags: ['header', 'section', 'metadata', 'intro'],
    usage: ['section-intro', 'metadata-header', 'section-title'],
    responsive: {
      desktop: 'Full header with side metadata',
      tablet: 'Stacked layout',
      mobile: 'Vertical stack'
    },
    requiredFields: ['type', 'title'],
    optionalFields: ['eyebrow', 'meta', 'badge', 'className'],
    examples: 4,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/section-header.schema.json'
  },

  'stat-card': {
    name: 'stat-card',
    displayName: 'Stat Card',
    category: 'card',
    priority: 18,
    description: 'Single metric display card with large value and label. Good for dashboards.',
    tags: ['card', 'stat', 'metric', 'value', 'number'],
    usage: ['stat-display', 'metric-card', 'kpi-card', 'value-card'],
    responsive: {
      desktop: 'Full card with all elements',
      tablet: 'Compact',
      mobile: 'Minimal'
    },
    requiredFields: ['type', 'value', 'label'],
    optionalFields: ['icon', 'trend', 'unit', 'className'],
    examples: 4,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/stat-card.schema.json'
  },

  'custom-component': {
    name: 'custom-component',
    displayName: 'Custom Component',
    category: 'utility',
    priority: 99,
    description: 'Fallback for custom/unsupported content. Pass raw HTML or configuration.',
    tags: ['custom', 'fallback', 'extension'],
    usage: ['custom-content', 'extension-point', 'raw-html'],
    requiredFields: ['type'],
    optionalFields: ['content', 'html', 'className'],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/custom-component.schema.json'
  },

  'prompt-section': {
    name: 'prompt-section',
    displayName: 'Prompt Section',
    category: 'interaction',
    priority: 19,
    description: 'Chat-like prompt form that can send messages and multiple files to a backend endpoint.',
    tags: ['prompt', 'form', 'api', 'chat', 'files', 'interaction'],
    usage: ['assistant-input', 'backend-prompting', 'workflow-trigger', 'file-upload'],
    responsive: {
      desktop: 'Inline form with textarea, file picker, submit and status output',
      tablet: 'Compact form preserving full functionality',
      mobile: 'Stacked controls with full-width actions'
    },
    requiredFields: ['type', 'endpoint'],
    optionalFields: [
      'title',
      'method',
      'placeholder',
      'submitLabel',
      'maxFiles',
      'accept',
      'allowFiles',
      'includeSelectionContext',
      'showResponse',
      'responseMode',
      'extraFields',
      'overlay'
    ],
    examples: 1,
    maxInstances: 'unlimited',
    nestingAllowed: false,
    schemaPath: '/schemas/prompt-section.schema.json'
  }
};

/**
 * DASHBOARD ROOT CONFIG
 */
const DASHBOARD_CONFIG = {
  name: 'dashboard-root',
  displayName: 'Dashboard Configuration',
  description: 'Root configuration for complete dashboard assembly',
  requiredFields: ['components'],
  optionalFields: ['meta'],
  schemaPath: '/schemas/dashboard-root.schema.json',
  metaStructure: {
    theme: 'dark|light (default: dark)',
    locale: 'en|it|de|etc (default: en)',
    responsive: 'boolean (default: true)',
    generated: 'ISO timestamp'
  }
};

/**
 * Helper functions for component discovery
 */
const ComponentRegistry = {
  /**
   * Get all components
   */
  getAllComponents() {
    return Object.keys(COMPONENT_REGISTRY).map(key => ({
      name: key,
      ...COMPONENT_REGISTRY[key]
    }));
  },

  /**
   * Get component by name
   */
  getComponent(name) {
    return COMPONENT_REGISTRY[name] || null;
  },

  /**
   * Filter components by tag
   */
  filterByTag(tag) {
    return Object.entries(COMPONENT_REGISTRY)
      .filter(([_, comp]) => comp.tags.includes(tag))
      .map(([name, comp]) => ({ name, ...comp }));
  },

  /**
   * Filter components by category
   */
  filterByCategory(category) {
    return Object.entries(COMPONENT_REGISTRY)
      .filter(([_, comp]) => comp.category === category)
      .map(([name, comp]) => ({ name, ...comp }));
  },

  /**
   * Filter components by usage
   */
  filterByUsage(usage) {
    return Object.entries(COMPONENT_REGISTRY)
      .filter(([_, comp]) => comp.usage.includes(usage))
      .map(([name, comp]) => ({ name, ...comp }));
  },

  /**
   * Get high-priority components
   */
  getCoreComponents() {
    return Object.entries(COMPONENT_REGISTRY)
      .filter(([_, comp]) => comp.priority <= 5)
      .sort((a, b) => a[1].priority - b[1].priority)
      .map(([name, comp]) => ({ name, ...comp }));
  },

  /**
   * Get component count by priority
   */
  getStatistics() {
    const components = Object.values(COMPONENT_REGISTRY);
    return {
      total: components.length,
      coreCount: components.filter(c => c.priority <= 5).length,
      secondaryCount: components.filter(c => c.priority > 5 && c.priority <= 10).length,
      tertiaryCount: components.filter(c => c.priority > 10).length,
      categories: [...new Set(components.map(c => c.category))],
      tags: [...new Set(components.map(c => c.tags).flat())]
    };
  },

  /**
   * Generate recommendation for dashboard layout
   */
  recommendLayout(useCase) {
    const recommendations = {
      'agency-dashboard': {
        description: 'Complete agency operating system dashboard',
        components: ['hero-section', 'domain-card', 'rolling-metrics', 'priority-list', 'metrics-table']
      },
      'executive-summary': {
        description: 'High-level overview for executives',
        components: ['hero-section', 'panel-grid', 'rolling-metrics']
      },
      'project-tracker': {
        description: 'Project management and timeline view',
        components: ['hero-section', 'timeline', 'priority-list', 'bar-chart']
      },
      'team-dashboard': {
        description: 'Team capacity and utilization overview',
        components: ['hero-section', 'metrics-table', 'bar-chart', 'panel-grid']
      }
    };
    return recommendations[useCase] || null;
  }
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    COMPONENT_REGISTRY,
    DASHBOARD_CONFIG,
    ComponentRegistry
  };
}
