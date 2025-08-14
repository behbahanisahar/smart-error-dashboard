import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ErrorLog } from '@shared/types';

interface ErrorBoundaryContextType {
  globalErrors: ErrorLog[];
  addGlobalError: (error: ErrorLog) => void;
  clearGlobalErrors: () => void;
  isErrorBoundaryActive: boolean;
  setErrorBoundaryActive: (active: boolean) => void;
  errorBoundaryConfig: {
    captureUnhandledRejections: boolean;
    captureConsoleErrors: boolean;
    logToConsole: boolean;
    autoRetry: boolean;
    maxRetries: number;
  };
  updateErrorBoundaryConfig: (config: Partial<ErrorBoundaryContextType['errorBoundaryConfig']>) => void;
}

const ErrorBoundaryContext = createContext<ErrorBoundaryContextType | undefined>(undefined);

interface ErrorBoundaryProviderProps {
  children: ReactNode;
}

export const ErrorBoundaryProvider: React.FC<ErrorBoundaryProviderProps> = ({ children }) => {
  const [globalErrors, setGlobalErrors] = useState<ErrorLog[]>([]);
  const [isErrorBoundaryActive, setIsErrorBoundaryActive] = useState(true);
  const [errorBoundaryConfig, setErrorBoundaryConfig] = useState({
    captureUnhandledRejections: true,
    captureConsoleErrors: true,
    logToConsole: false,
    autoRetry: false,
    maxRetries: 3
  });

  const addGlobalError = (error: ErrorLog) => {
    setGlobalErrors(prev => [...prev, error]);
    
    if (errorBoundaryConfig.logToConsole) {
      console.error('Global error captured:', error);
    }
  };

  const clearGlobalErrors = () => {
    setGlobalErrors([]);
  };

  const setErrorBoundaryActive = (active: boolean) => {
    setIsErrorBoundaryActive(active);
  };

  const updateErrorBoundaryConfig = (config: Partial<ErrorBoundaryContextType['errorBoundaryConfig']>) => {
    setErrorBoundaryConfig(prev => ({ ...prev, ...config }));
  };

  const value: ErrorBoundaryContextType = {
    globalErrors,
    addGlobalError,
    clearGlobalErrors,
    isErrorBoundaryActive,
    setErrorBoundaryActive,
    errorBoundaryConfig,
    updateErrorBoundaryConfig
  };

  return (
    <ErrorBoundaryContext.Provider value={value}>
      {children}
    </ErrorBoundaryContext.Provider>
  );
};

export const useErrorBoundary = (): ErrorBoundaryContextType => {
  const context = useContext(ErrorBoundaryContext);
  if (context === undefined) {
    throw new Error('useErrorBoundary must be used within an ErrorBoundaryProvider');
  }
  return context;
};
