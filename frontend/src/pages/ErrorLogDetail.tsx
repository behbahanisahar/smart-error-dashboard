import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  CheckCircle, 
  Edit, 
  Save, 
  X,
  AlertTriangle,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  User,
  Clock,
  Tag
} from 'lucide-react';
import { ErrorLogService } from '../services/ErrorLogService';
import { ErrorLog } from '@shared/types';
import { ERROR_SEVERITY } from '@shared/constants';

const errorLogService = new ErrorLogService();

export const ErrorLogDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<ErrorLog>>({});

  const { data: errorLog, isLoading } = useQuery(
    ['errorLog', id],
    () => errorLogService.getErrorLogById(id!),
    { enabled: !!id }
  );

  const updateMutation = useMutation(
    (updates: Partial<ErrorLog>) => errorLogService.updateErrorLog(id!, updates),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['errorLog', id]);
        setIsEditing(false);
      }
    }
  );

  const resolveMutation = useMutation(
    () => errorLogService.resolveErrorLog(id!),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['errorLog', id]);
      }
    }
  );

  const handleEdit = () => {
    setEditForm({
      severity: errorLog?.severity,
      assignedTo: errorLog?.assignedTo,
      notes: errorLog?.notes
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(editForm);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({});
  };

  const handleResolve = () => {
    resolveMutation.mutate();
  };

  const getSeverityBadge = (severity: ErrorLog['severity']) => {
    const baseClasses = "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium";
    
    switch (severity) {
      case ERROR_SEVERITY.CRITICAL:
        return `${baseClasses} bg-red-100 text-red-800`;
      case ERROR_SEVERITY.HIGH:
        return `${baseClasses} bg-orange-100 text-orange-800`;
      case ERROR_SEVERITY.MEDIUM:
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case ERROR_SEVERITY.LOW:
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'desktop':
        return <Monitor className="w-4 h-4" />;
      case 'mobile':
        return <Smartphone className="w-4 h-4" />;
      case 'tablet':
        return <Tablet className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!errorLog) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error not found</h3>
        <p className="text-gray-500">The requested error log could not be found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Error Details</h1>
            <p className="text-sm text-gray-500">
              {errorLog.error.name} - {format(new Date(errorLog.timestamp), 'PPP p')}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {!errorLog.resolved && (
            <button
              onClick={handleResolve}
              disabled={resolveMutation.isLoading}
              className="btn-primary flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {resolveMutation.isLoading ? 'Resolving...' : 'Mark Resolved'}
            </button>
          )}
          
          {isEditing ? (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={updateMutation.isLoading}
                className="btn-primary flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save
              </button>
              <button
                onClick={handleCancel}
                className="btn-secondary"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={handleEdit}
              className="btn-secondary flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Error Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Error Details */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Error Information</h3>
            </div>
            <div className="card-content space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Error Type
                  </label>
                  <p className="text-sm text-gray-900 font-mono">{errorLog.error.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Severity
                  </label>
                  <span className={getSeverityBadge(errorLog.severity)}>
                    {errorLog.severity}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Error Message
                  </label>
                  <p className="text-sm text-gray-900">{errorLog.error.message}</p>
                </div>
              </div>

              {errorLog.error.stack && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stack Trace
                  </label>
                  <pre className="bg-gray-50 p-4 rounded-lg text-xs text-gray-700 overflow-x-auto">
                    {errorLog.error.stack}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Context Information */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Context Information</h3>
            </div>
            <div className="card-content space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL
                  </label>
                  <p className="text-sm text-gray-900 break-all">{errorLog.context.url}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Route
                  </label>
                  <p className="text-sm text-gray-900 font-mono">{errorLog.context.route}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    User Agent
                  </label>
                  <p className="text-sm text-gray-900 text-xs break-all">{errorLog.context.userAgent}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Session ID
                  </label>
                  <p className="text-sm text-gray-900 font-mono">{errorLog.context.sessionId}</p>
                </div>
              </div>

              {/* User Actions */}
              {errorLog.context.userActions.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    User Actions (Last 10)
                  </label>
                  <div className="space-y-2">
                    {errorLog.context.userActions.slice(-10).map((action, index) => (
                      <div key={index} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                        <span className="text-gray-900">{action.action}</span>
                        <span className="text-gray-500">
                          {format(new Date(action.timestamp), 'HH:mm:ss')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Assignment */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Status & Assignment</h3>
            </div>
            <div className="card-content space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                {errorLog.resolved ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Resolved
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                    <Clock className="w-3 h-3 mr-1" />
                    Open
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assigned To
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.assignedTo || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                    placeholder="Assign to user..."
                    className="input"
                  />
                ) : (
                  <p className="text-sm text-gray-900">
                    {errorLog.assignedTo || 'Unassigned'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                {isEditing ? (
                  <textarea
                    value={editForm.notes || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Add notes..."
                    rows={3}
                    className="input resize-none"
                  />
                ) : (
                  <p className="text-sm text-gray-900">
                    {errorLog.notes || 'No notes added'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Device Information */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Device Information</h3>
            </div>
            <div className="card-content space-y-3">
              <div className="flex items-center gap-2">
                {getDeviceIcon(errorLog.context.deviceInfo.deviceType)}
                <span className="text-sm text-gray-900 capitalize">
                  {errorLog.context.deviceInfo.deviceType}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <p><strong>OS:</strong> {errorLog.context.deviceInfo.os} {errorLog.context.deviceInfo.osVersion}</p>
                <p><strong>Platform:</strong> {errorLog.context.deviceInfo.platform}</p>
                <p><strong>Screen:</strong> {errorLog.context.deviceInfo.screenResolution.width} × {errorLog.context.deviceInfo.screenResolution.height}</p>
                <p><strong>Viewport:</strong> {errorLog.context.deviceInfo.viewport.width} × {errorLog.context.deviceInfo.viewport.height}</p>
              </div>
            </div>
          </div>

          {/* Browser Information */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Browser Information</h3>
            </div>
            <div className="card-content space-y-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span className="text-sm text-gray-900">
                  {errorLog.context.browserInfo.name} {errorLog.context.browserInfo.version}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <p><strong>Engine:</strong> {errorLog.context.browserInfo.engine}</p>
                <p><strong>Engine Version:</strong> {errorLog.context.browserInfo.engineVersion}</p>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Performance Metrics</h3>
            </div>
            <div className="card-content space-y-3">
              <div className="text-sm text-gray-600">
                <p><strong>Load Time:</strong> {errorLog.context.performanceMetrics.loadTime}ms</p>
                <p><strong>DOM Ready:</strong> {errorLog.context.performanceMetrics.domContentLoaded}ms</p>
                <p><strong>First Paint:</strong> {errorLog.context.performanceMetrics.firstContentfulPaint}ms</p>
                <p><strong>Largest Paint:</strong> {errorLog.context.performanceMetrics.largestContentfulPaint}ms</p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {errorLog.tags.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Tags</h3>
              </div>
              <div className="card-content">
                <div className="flex flex-wrap gap-2">
                  {errorLog.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
