import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorLog, ErrorBoundaryProps, ErrorBoundaryState } from '@shared/types';
import { DeviceDetector, PerformanceCollector, SessionTracker, ErrorSerializer } from '@shared/utils';
import { ERROR_SEVERITY } from '@shared/constants';
import { ErrorFallback } from './ErrorFallback';
import { ErrorLogService } from '../services/ErrorLogService';

interface SmartErrorBoundaryState extends ErrorBoundaryState {
  isLogging: boolean;
}

export class SmartErrorBoundary extends Component<ErrorBoundaryProps, SmartErrorBoundaryState> {
  private errorLogService: ErrorLogService;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      isLogging: false
    };
    this.errorLogService = new ErrorLogService();
  }

  static getDerivedStateFromError(error: Error): Partial<SmartErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    
    // Log error to backend
    this.logError(error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private async logError(error: Error, errorInfo: ErrorInfo): Promise<void> {
    if (this.state.isLogging) return;

    this.setState({ isLogging: true });

    try {
      const errorLog: Partial<ErrorLog> = {
        timestamp: new Date(),
        error: ErrorSerializer.serializeError(error),
        context: {
          userAgent: navigator.userAgent,
          url: window.location.href,
          route: window.location.pathname,
          sessionId: SessionTracker.getSessionId(),
          timestamp: new Date(),
          userActions: SessionTracker.getUserActions(),
          deviceInfo: DeviceDetector.getDeviceInfo(),
          browserInfo: DeviceDetector.getBrowserInfo(),
          performanceMetrics: await PerformanceCollector.getPerformanceMetrics()
        },
        severity: this.determineSeverity(error),
        tags: this.generateTags(error),
        resolved: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.errorLogService.createErrorLog(errorLog as ErrorLog);
    } catch (loggingError) {
      console.error('Failed to log error:', loggingError);
      // Fallback to console if logging fails
      console.error('Original error:', error);
      console.error('Error info:', errorInfo);
    } finally {
      this.setState({ isLogging: false });
    }
  }

  private determineSeverity(error: Error): ErrorLog['severity'] {
    // Determine severity based on error type and message
    const errorMessage = error.message.toLowerCase();
    const errorName = error.name.toLowerCase();

    if (errorName.includes('network') || errorMessage.includes('fetch') || errorMessage.includes('api')) {
      return ERROR_SEVERITY.MEDIUM;
    }

    if (errorName.includes('syntax') || errorName.includes('reference') || errorName.includes('type')) {
      return ERROR_SEVERITY.HIGH;
    }

    if (errorMessage.includes('critical') || errorMessage.includes('fatal')) {
      return ERROR_SEVERITY.CRITICAL;
    }

    return ERROR_SEVERITY.LOW;
  }

  private generateTags(error: Error): string[] {
    const tags: string[] = [];
    
    if (error.name.includes('Network')) tags.push('network');
    if (error.name.includes('Syntax')) tags.push('syntax');
    if (error.name.includes('Reference')) tags.push('reference');
    if (error.name.includes('Type')) tags.push('type');
    if (error.message.includes('API')) tags.push('api');
    if (error.message.includes('fetch')) tags.push('fetch');
    
    // Add runtime tag for all errors
    tags.push('runtime');
    
    return tags;
  }

  private handleRetry = (): void => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined
    });
  };

  private handleReportIssue = (): void => {
    // Open issue reporting form or redirect to support
    window.open('/support', '_blank');
  };

  render(): ReactNode {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || ErrorFallback;
      
      return (
        <FallbackComponent
          error={this.state.error!}
          errorInfo={this.state.errorInfo}
          onRetry={this.handleRetry}
          onReportIssue={this.handleReportIssue}
          isLogging={this.state.isLogging}
        />
      );
    }

    return this.props.children;
  }
}
