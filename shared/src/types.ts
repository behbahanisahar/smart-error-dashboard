export interface ErrorLog {
  id: string;
  timestamp: Date;
  error: {
    name: string;
    message: string;
    stack?: string;
    cause?: any;
  };
  context: {
    userAgent: string;
    url: string;
    route: string;
    userId?: string;
    sessionId: string;
    timestamp: Date;
    userActions: UserAction[];
    deviceInfo: DeviceInfo;
    browserInfo: BrowserInfo;
    performanceMetrics: PerformanceMetrics;
  };
  severity: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
  resolved: boolean;
  assignedTo?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserAction {
  action: string;
  timestamp: Date;
  element?: string;
  data?: any;
}

export interface DeviceInfo {
  platform: string;
  os: string;
  osVersion: string;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  screenResolution: {
    width: number;
    height: number;
  };
  viewport: {
    width: number;
    height: number;
  };
}

export interface BrowserInfo {
  name: string;
  version: string;
  engine: string;
  engineVersion: string;
}

export interface PerformanceMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'developer' | 'viewer';
  createdAt: Date;
  lastLogin: Date;
}

export interface Session {
  id: string;
  userId?: string;
  startTime: Date;
  lastActivity: Date;
  userAgent: string;
  ipAddress?: string;
  isActive: boolean;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; errorInfo?: React.ErrorInfo }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  context?: Record<string, any>;
}

export interface ErrorLogFilter {
  severity?: ErrorLog['severity'];
  resolved?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  assignedTo?: string;
  search?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ErrorLogResponse {
  data: ErrorLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AlertConfig {
  id: string;
  type: 'slack' | 'email' | 'webhook';
  enabled: boolean;
  conditions: {
    severity: ErrorLog['severity'][];
    tags?: string[];
    frequency: 'immediate' | 'hourly' | 'daily';
  };
  config: {
    webhook?: string;
    channel?: string;
    recipients?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}
