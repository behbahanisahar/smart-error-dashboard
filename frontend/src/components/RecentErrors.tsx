import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { AlertTriangle, CheckCircle, Clock, ExternalLink } from 'lucide-react';
import { ErrorLog } from '@shared/types';
import { ERROR_SEVERITY } from '@shared/constants';

interface RecentErrorsProps {
  errors: ErrorLog[];
  loading: boolean;
}

export const RecentErrors: React.FC<RecentErrorsProps> = ({ errors, loading }) => {
  const getSeverityIcon = (severity: ErrorLog['severity']) => {
    switch (severity) {
      case ERROR_SEVERITY.CRITICAL:
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case ERROR_SEVERITY.HIGH:
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case ERROR_SEVERITY.MEDIUM:
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case ERROR_SEVERITY.LOW:
        return <AlertTriangle className="w-4 h-4 text-blue-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSeverityBadge = (severity: ErrorLog['severity']) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (errors.length === 0) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No errors found</h3>
        <p className="text-gray-500">Great job! Your application is running smoothly.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Error
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Severity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Route
              </th>
              <th className="relative px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {errors.map((error) => (
              <tr key={error.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getSeverityIcon(error.severity)}
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">
                        {error.error.name}
                      </div>
                      <div className="text-sm text-gray-500 max-w-xs truncate">
                        {error.error.message}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getSeverityBadge(error.severity)}>
                    {error.severity}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {error.resolved ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Resolved
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <Clock className="w-3 h-3 mr-1" />
                      Open
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {format(new Date(error.timestamp), 'MMM d, HH:mm')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div className="flex items-center">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                      {error.context.route}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link
                    to={`/error-logs/${error.id}`}
                    className="text-primary-600 hover:text-primary-900 flex items-center"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {errors.length > 0 && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing {errors.length} recent errors
            </p>
            <Link
              to="/error-logs"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all errors →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
