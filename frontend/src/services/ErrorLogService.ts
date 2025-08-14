import { ErrorLog, ErrorLogFilter, PaginationParams, ErrorLogResponse } from '@shared/types';
import { DataValidator } from '@shared/utils';

export class ErrorLogService {
  private baseUrl: string;
  private retryAttempts: number;
  private retryDelay: number;

  constructor(baseUrl: string = '/api', retryAttempts: number = 3, retryDelay: number = 1000) {
    this.baseUrl = baseUrl;
    this.retryAttempts = retryAttempts;
    this.retryDelay = retryDelay;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount: number = 0
  ): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (retryCount < this.retryAttempts && this.shouldRetry(error)) {
        await this.delay(this.retryDelay * Math.pow(2, retryCount));
        return this.makeRequest(endpoint, options, retryCount + 1);
      }
      throw error;
    }
  }

  private shouldRetry(error: any): boolean {
    // Retry on network errors or 5xx server errors
    return error.name === 'TypeError' || 
           (error.message && error.message.includes('HTTP error! status: 5'));
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async createErrorLog(errorLog: Partial<ErrorLog>): Promise<ErrorLog> {
    if (!DataValidator.validateErrorLog(errorLog)) {
      throw new Error('Invalid error log data');
    }

    return this.makeRequest<ErrorLog>('/error-logs', {
      method: 'POST',
      body: JSON.stringify(errorLog),
    });
  }

  async getErrorLogs(
    filter?: ErrorLogFilter,
    pagination?: PaginationParams
  ): Promise<ErrorLogResponse> {
    const params = new URLSearchParams();
    
    if (filter) {
      if (filter.severity) params.append('severity', filter.severity);
      if (filter.resolved !== undefined) params.append('resolved', filter.resolved.toString());
      if (filter.search) params.append('search', filter.search);
      if (filter.assignedTo) params.append('assignedTo', filter.assignedTo);
      if (filter.tags) {
        filter.tags.forEach(tag => params.append('tags', tag));
      }
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start.toISOString());
        params.append('endDate', filter.dateRange.end.toISOString());
      }
    }

    if (pagination) {
      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());
      if (pagination.sortBy) params.append('sortBy', pagination.sortBy);
      if (pagination.sortOrder) params.append('sortOrder', pagination.sortOrder);
    }

    const queryString = params.toString();
    const endpoint = `/error-logs${queryString ? `?${queryString}` : ''}`;

    return this.makeRequest<ErrorLogResponse>(endpoint);
  }

  async getErrorLogById(id: string): Promise<ErrorLog> {
    return this.makeRequest<ErrorLog>(`/error-logs/${id}`);
  }

  async updateErrorLog(id: string, updates: Partial<ErrorLog>): Promise<ErrorLog> {
    return this.makeRequest<ErrorLog>(`/error-logs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteErrorLog(id: string): Promise<void> {
    return this.makeRequest<void>(`/error-logs/${id}`, {
      method: 'DELETE',
    });
  }

  async resolveErrorLog(id: string, notes?: string): Promise<ErrorLog> {
    return this.updateErrorLog(id, {
      resolved: true,
      notes: notes || 'Resolved by user',
      updatedAt: new Date(),
    });
  }

  async assignErrorLog(id: string, assignedTo: string): Promise<ErrorLog> {
    return this.updateErrorLog(id, {
      assignedTo,
      updatedAt: new Date(),
    });
  }

  async getErrorLogStats(): Promise<{
    total: number;
    resolved: number;
    unresolved: number;
    bySeverity: Record<string, number>;
    byTag: Record<string, number>;
  }> {
    return this.makeRequest('/error-logs/stats');
  }

  async exportErrorLogs(
    filter?: ErrorLogFilter,
    format: 'csv' | 'json' = 'json'
  ): Promise<Blob> {
    const params = new URLSearchParams();
    params.append('format', format);
    
    if (filter) {
      // Add filter params similar to getErrorLogs
    }

    const response = await fetch(`${this.baseUrl}/error-logs/export?${params.toString()}`, {
      headers: {
        'Accept': format === 'csv' ? 'text/csv' : 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.status}`);
    }

    return response.blob();
  }

  // Batch operations
  async batchResolveErrorLogs(ids: string[], notes?: string): Promise<ErrorLog[]> {
    return this.makeRequest<ErrorLog[]>('/error-logs/batch-resolve', {
      method: 'POST',
      body: JSON.stringify({ ids, notes }),
    });
  }

  async batchAssignErrorLogs(ids: string[], assignedTo: string): Promise<ErrorLog[]> {
    return this.makeRequest<ErrorLog[]>('/error-logs/batch-assign', {
      method: 'POST',
      body: JSON.stringify({ ids, assignedTo }),
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.makeRequest('/health');
  }
}
