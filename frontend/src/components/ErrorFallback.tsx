import React from 'react';
import { ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw, Bug, Home, ArrowLeft } from 'lucide-react';

interface ErrorFallbackProps {
  error: Error;
  errorInfo?: ErrorInfo;
  onRetry: () => void;
  onReportIssue: () => void;
  isLogging: boolean;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  errorInfo,
  onRetry,
  onReportIssue,
  isLogging
}) => {
  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="card bg-white/80 backdrop-blur-sm border-red-200">
          <div className="card-header text-center">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="card-title text-red-800">Something went wrong</h1>
            <p className="text-gray-600 mt-2">
              We've encountered an unexpected error and our team has been notified.
            </p>
          </div>

          <div className="card-content space-y-6">
            {/* Error Details */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-800 mb-2">Error Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Type:</span>
                  <span className="ml-2 text-red-700 font-mono">{error.name}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Message:</span>
                  <span className="ml-2 text-red-700">{error.message}</span>
                </div>
                {errorInfo && (
                  <div>
                    <span className="font-medium text-gray-700">Component:</span>
                    <span className="ml-2 text-red-700 font-mono text-xs">
                      {errorInfo.componentStack.split('\n')[1]?.trim() || 'Unknown'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onRetry}
                disabled={isLogging}
                className="btn-primary flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isLogging ? 'animate-spin' : ''}`} />
                {isLogging ? 'Logging Error...' : 'Try Again'}
              </button>
              
              <button
                onClick={onReportIssue}
                className="btn-secondary flex items-center gap-2"
              >
                <Bug className="w-4 h-4" />
                Report Issue
              </button>
            </div>

            {/* Navigation Options */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleGoBack}
                className="btn-secondary flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </button>
              
              <button
                onClick={handleGoHome}
                className="btn-secondary flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Go Home
              </button>
            </div>

            {/* Additional Help */}
            <div className="text-center text-sm text-gray-500">
              <p>
                If this problem persists, please contact our support team or check our{' '}
                <a href="/status" className="text-primary-600 hover:underline">
                  system status page
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Technical Details (Collapsible) */}
        {errorInfo && (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 text-center">
              Show technical details
            </summary>
            <div className="mt-2 card bg-gray-50 border-gray-200">
              <div className="card-content">
                <pre className="text-xs text-gray-700 overflow-x-auto whitespace-pre-wrap">
                  {errorInfo.componentStack}
                </pre>
              </div>
            </div>
          </details>
        )}
      </div>
    </div>
  );
};
