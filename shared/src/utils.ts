import { DeviceInfo, BrowserInfo, PerformanceMetrics, UserAction } from './types';

export class DeviceDetector {
  static getDeviceInfo(): DeviceInfo {
    const userAgent = navigator.userAgent;
    const platform = navigator.platform;
    
    // OS Detection
    let os = 'Unknown';
    let osVersion = 'Unknown';
    
    if (userAgent.includes('Windows')) {
      os = 'Windows';
      const match = userAgent.match(/Windows NT (\d+\.\d+)/);
      if (match) osVersion = match[1];
    } else if (userAgent.includes('Mac')) {
      os = 'macOS';
      const match = userAgent.match(/Mac OS X (\d+[._]\d+)/);
      if (match) osVersion = match[1].replace('_', '.');
    } else if (userAgent.includes('Linux')) {
      os = 'Linux';
    } else if (userAgent.includes('Android')) {
      os = 'Android';
      const match = userAgent.match(/Android (\d+\.\d+)/);
      if (match) osVersion = match[1];
    } else if (userAgent.includes('iOS')) {
      os = 'iOS';
      const match = userAgent.match(/OS (\d+[._]\d+)/);
      if (match) osVersion = match[1].replace('_', '.');
    }

    // Device Type Detection
    let deviceType: DeviceInfo['deviceType'] = 'desktop';
    if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
      deviceType = 'mobile';
    } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
      deviceType = 'tablet';
    }

    return {
      platform,
      os,
      osVersion,
      deviceType,
      screenResolution: {
        width: screen.width,
        height: screen.height
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    };
  }

  static getBrowserInfo(): BrowserInfo {
    const userAgent = navigator.userAgent;
    
    let name = 'Unknown';
    let version = 'Unknown';
    let engine = 'Unknown';
    let engineVersion = 'Unknown';

    // Browser Detection
    if (userAgent.includes('Chrome')) {
      name = 'Chrome';
      const match = userAgent.match(/Chrome\/(\d+\.\d+)/);
      if (match) version = match[1];
    } else if (userAgent.includes('Firefox')) {
      name = 'Firefox';
      const match = userAgent.match(/Firefox\/(\d+\.\d+)/);
      if (match) version = match[1];
    } else if (userAgent.includes('Safari')) {
      name = 'Safari';
      const match = userAgent.match(/Version\/(\d+\.\d+)/);
      if (match) version = match[1];
    } else if (userAgent.includes('Edge')) {
      name = 'Edge';
      const match = userAgent.match(/Edge\/(\d+\.\d+)/);
      if (match) version = match[1];
    }

    // Engine Detection
    if (userAgent.includes('Gecko')) {
      engine = 'Gecko';
    } else if (userAgent.includes('WebKit')) {
      engine = 'WebKit';
    } else if (userAgent.includes('Blink')) {
      engine = 'Blink';
    }

    return { name, version, engine, engineVersion };
  }
}

export class PerformanceCollector {
  static async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    return new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve(this.calculateMetrics());
      } else {
        window.addEventListener('load', () => {
          setTimeout(() => resolve(this.calculateMetrics()), 100);
        });
      }
    });
  }

  private static calculateMetrics(): PerformanceMetrics {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paint = performance.getEntriesByType('paint');
    
    const firstPaint = paint.find(entry => entry.name === 'first-paint');
    const firstContentfulPaint = paint.find(entry => entry.name === 'first-contentful-paint');
    
    // Get LCP if available
    let largestContentfulPaint = 0;
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) {
          largestContentfulPaint = lastEntry.startTime;
        }
      });
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    }

    return {
      loadTime: navigation.loadEventEnd - navigation.loadEventStart,
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      firstContentfulPaint: firstContentfulPaint ? firstContentfulPaint.startTime : 0,
      largestContentfulPaint,
      cumulativeLayoutShift: 0 // Would need CLS observer
    };
  }
}

export class SessionTracker {
  private static sessionId: string;
  private static userActions: UserAction[] = [];
  private static startTime: Date;

  static initialize(): void {
    this.sessionId = this.generateSessionId();
    this.startTime = new Date();
    this.trackUserActions();
  }

  static getSessionId(): string {
    return this.sessionId;
  }

  static getUserActions(): UserAction[] {
    return [...this.userActions];
  }

  static addUserAction(action: string, element?: string, data?: any): void {
    this.userActions.push({
      action,
      timestamp: new Date(),
      element,
      data
    });
  }

  private static generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private static trackUserActions(): void {
    // Track clicks
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      this.addUserAction('click', target.tagName.toLowerCase(), {
        text: target.textContent?.substring(0, 50),
        className: target.className,
        id: target.id
      });
    });

    // Track form submissions
    document.addEventListener('submit', (e) => {
      const target = e.target as HTMLFormElement;
      this.addUserAction('form_submit', 'form', {
        action: target.action,
        method: target.method
      });
    });

    // Track navigation
    window.addEventListener('popstate', () => {
      this.addUserAction('navigation', 'popstate', {
        url: window.location.href
      });
    });
  }
}

export class ErrorSerializer {
  static serializeError(error: Error): any {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      cause: error.cause
    };
  }

  static deserializeError(errorData: any): Error {
    const error = new Error(errorData.message);
    error.name = errorData.name;
    error.stack = errorData.stack;
    if (errorData.cause) {
      error.cause = errorData.cause;
    }
    return error;
  }
}

export class DataValidator {
  static validateErrorLog(errorLog: any): boolean {
    return !!(
      errorLog.id &&
      errorLog.timestamp &&
      errorLog.error &&
      errorLog.error.name &&
      errorLog.error.message &&
      errorLog.context &&
      errorLog.severity
    );
  }

  static sanitizeString(input: string): string {
    return input.replace(/[<>]/g, '');
  }
}
