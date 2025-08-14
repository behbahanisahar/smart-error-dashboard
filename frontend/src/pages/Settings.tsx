import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Database,
  Save,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { useErrorBoundary } from '../contexts/ErrorBoundaryContext';

export const Settings: React.FC = () => {
  const { errorBoundaryConfig, updateErrorBoundaryConfig } = useErrorBoundary();
  const [localConfig, setLocalConfig] = useState(errorBoundaryConfig);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      updateErrorBoundaryConfig(localConfig);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsSaving(false);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setIsSaving(false);
    }
  };

  const handleConfigChange = (key: keyof typeof localConfig, value: any) => {
    setLocalConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure error boundary behavior and system preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Error Boundary Configuration */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-600" />
              <h3 className="card-title">Error Boundary Configuration</h3>
            </div>
          </div>
          <div className="card-content space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Capture Unhandled Rejections
                </label>
                <p className="text-xs text-gray-500">
                  Automatically catch and log unhandled promise rejections
                </p>
              </div>
              <input
                type="checkbox"
                checked={localConfig.captureUnhandledRejections}
                onChange={(e) => handleConfigChange('captureUnhandledRejections', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Capture Console Errors
                </label>
                <p className="text-xs text-gray-500">
                  Intercept and log console.error calls
                </p>
              </div>
              <input
                type="checkbox"
                checked={localConfig.captureConsoleErrors}
                onChange={(e) => handleConfigChange('captureConsoleErrors', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Log to Console
                </label>
                <p className="text-xs text-gray-500">
                  Display captured errors in browser console for debugging
                </p>
              </div>
              <input
                type="checkbox"
                checked={localConfig.logToConsole}
                onChange={(e) => handleConfigChange('logToConsole', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Auto Retry
                </label>
                <p className="text-xs text-gray-500">
                  Automatically retry failed operations
                </p>
              </div>
              <input
                type="checkbox"
                checked={localConfig.autoRetry}
                onChange={(e) => handleConfigChange('autoRetry', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>

            {localConfig.autoRetry && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Retry Attempts
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={localConfig.maxRetries}
                  onChange={(e) => handleConfigChange('maxRetries', parseInt(e.target.value))}
                  className="input w-20"
                />
              </div>
            )}
          </div>
        </div>

        {/* Alert Configuration */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-warning-600" />
              <h3 className="card-title">Alert Configuration</h3>
            </div>
          </div>
          <div className="card-content space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Slack Notifications
                  </label>
                  <p className="text-xs text-gray-500">
                    Send error alerts to Slack channels
                  </p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Email Notifications
                  </label>
                  <p className="text-xs text-gray-500">
                    Send error reports via email
                  </p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Webhook Notifications
                  </label>
                  <p className="text-xs text-gray-500">
                    Send errors to external webhooks
                  </p>
                </div>
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alert Frequency
              </label>
              <select className="input">
                <option value="immediate">Immediate</option>
                <option value="hourly">Hourly Digest</option>
                <option value="daily">Daily Digest</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Severity for Alerts
              </label>
              <select className="input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Retention */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-green-600" />
              <h3 className="card-title">Data Retention</h3>
            </div>
          </div>
          <div className="card-content space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Error Log Retention
              </label>
              <select className="input">
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="365">1 year</option>
                <option value="forever">Forever</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Session Data Retention
              </label>
              <select className="input">
                <option value="1">1 day</option>
                <option value="7">7 days</option>
                <option value="30">30 days</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Auto Cleanup
                </label>
                <p className="text-xs text-gray-500">
                  Automatically remove expired data
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Performance Settings */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
              <h3 className="card-title">Performance Settings</h3>
            </div>
          </div>
          <div className="card-content space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Batch Size for Error Logging
              </label>
              <select className="input">
                <option value="1">1 (Immediate)</option>
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Flush Interval (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                defaultValue="5"
                className="input w-20"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Enable Performance Monitoring
                </label>
                <p className="text-xs text-gray-500">
                  Track Core Web Vitals and performance metrics
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn-primary flex items-center gap-2"
        >
          {isSaving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Settings
            </>
          )}
        </button>
      </div>

      {/* Status Messages */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle className="w-4 h-4" />
          Error boundary is active and monitoring your application
        </div>
        <div className="flex items-center gap-2 text-sm text-blue-600">
          <AlertTriangle className="w-4 h-4" />
          Last configuration update: {new Date().toLocaleString()}
        </div>
      </div>
    </div>
  );
};
