export const ERROR_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
} as const;

export const USER_ROLES = {
  ADMIN: 'admin',
  DEVELOPER: 'developer',
  VIEWER: 'viewer'
} as const;

export const ALERT_TYPES = {
  SLACK: 'slack',
  EMAIL: 'email',
  WEBHOOK: 'webhook'
} as const;

export const API_ENDPOINTS = {
  ERROR_LOGS: '/api/error-logs',
  USERS: '/api/users',
  SESSIONS: '/api/sessions',
  ALERTS: '/api/alerts',
  AUTH: '/api/auth'
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
} as const;

export const SESSION_CONFIG = {
  TIMEOUT: 30 * 60 * 1000, // 30 minutes
  REFRESH_THRESHOLD: 5 * 60 * 1000 // 5 minutes
} as const;

export const ERROR_TAGS = {
  RUNTIME: 'runtime',
  NETWORK: 'network',
  VALIDATION: 'validation',
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  DATABASE: 'database',
  THIRD_PARTY: 'third-party',
  PERFORMANCE: 'performance'
} as const;

export const DEVICE_TYPES = {
  DESKTOP: 'desktop',
  TABLET: 'tablet',
  MOBILE: 'mobile'
} as const;

export const BROWSER_ENGINES = {
  GECKO: 'Gecko',
  WEBKIT: 'WebKit',
  BLINK: 'Blink',
  TRIDENT: 'Trident'
} as const;
