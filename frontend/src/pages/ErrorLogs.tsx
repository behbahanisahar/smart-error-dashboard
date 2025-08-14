import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Search, Filter, Download, RefreshCw } from 'lucide-react';
import { ErrorLogService } from '../services/ErrorLogService';
import { ErrorLogFilter, PaginationParams } from '@shared/types';
import { ErrorLogTable } from '../components/ErrorLogTable';
import { ErrorLogFilters } from '../components/ErrorLogFilters';

const errorLogService = new ErrorLogService();

export const ErrorLogs: React.FC = () => {
  const [filters, setFilters] = useState<ErrorLogFilter>({});
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    limit: 20,
    sortBy: 'timestamp',
    sortOrder: 'desc'
  });

  const { data: errorLogs, isLoading, refetch } = useQuery(
    ['errorLogs', filters, pagination],
    () => errorLogService.getErrorLogs(filters, pagination),
    { keepPreviousData: true }
  );

  const handleFiltersChange = (newFilters: ErrorLogFilter) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const blob = await errorLogService.exportErrorLogs(filters, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `error-logs-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Error Logs</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage application errors
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => refetch()}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <div className="relative">
            <select
              onChange={(e) => handleExport(e.target.value as 'csv' | 'json')}
              className="btn-secondary appearance-none pr-8"
            >
              <option value="">Export</option>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
            <Download className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <ErrorLogFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {/* Error Logs Table */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="card-title">Error Logs</h3>
            {errorLogs && (
              <span className="text-sm text-gray-500">
                {errorLogs.total} total errors
              </span>
            )}
          </div>
        </div>
        <div className="card-content">
          <ErrorLogTable
            errorLogs={errorLogs?.data || []}
            loading={isLoading}
            pagination={pagination}
            onPageChange={handlePageChange}
            totalPages={errorLogs?.totalPages || 1}
          />
        </div>
      </div>
    </div>
  );
};
