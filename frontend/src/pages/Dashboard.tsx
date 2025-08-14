import React from 'react';
import { useQuery } from 'react-query';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Activity,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react';
import { ErrorLogService } from '../services/ErrorLogService';
import { StatCard } from '../components/StatCard';
import { ErrorChart } from '../components/ErrorChart';
import { RecentErrors } from '../components/RecentErrors';
import { DeviceBreakdown } from '../components/DeviceBreakdown';

const errorLogService = new ErrorLogService();

export const Dashboard: React.FC = () => {
  const { data: stats, isLoading: statsLoading } = useQuery(
    'errorStats',
    () => errorLogService.getErrorLogStats(),
    { refetchInterval: 30000 } // Refresh every 30 seconds
  );

  const { data: recentErrors, isLoading: recentLoading } = useQuery(
    'recentErrors',
    () => errorLogService.getErrorLogs(undefined, { page: 1, limit: 5 }),
    { refetchInterval: 60000 } // Refresh every minute
  );

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor and analyze error patterns across your application
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Errors"
          value={stats?.total || 0}
          icon={AlertTriangle}
          trend="+12%"
          trendDirection="up"
          className="bg-red-50 border-red-200"
          iconClassName="text-red-600"
        />
        <StatCard
          title="Resolved"
          value={stats?.resolved || 0}
          icon={CheckCircle}
          trend="+8%"
          trendDirection="up"
          className="bg-green-50 border-green-200"
          iconClassName="text-green-600"
        />
        <StatCard
          title="Unresolved"
          value={stats?.unresolved || 0}
          icon={Clock}
          trend="-5%"
          trendDirection="down"
          className="bg-yellow-50 border-yellow-200"
          iconClassName="text-yellow-600"
        />
        <StatCard
          title="Success Rate"
          value={`${stats?.total ? Math.round(((stats.total - (stats.unresolved || 0)) / stats.total) * 100) : 0}%`}
          icon={TrendingUp}
          trend="+2%"
          trendDirection="up"
          className="bg-blue-50 border-blue-200"
          iconClassName="text-blue-600"
        />
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Error Trends Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Error Trends</h3>
            <p className="text-sm text-gray-500">Error frequency over time</p>
          </div>
          <div className="card-content">
            <ErrorChart />
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Device Breakdown</h3>
            <p className="text-sm text-gray-500">Errors by device type</p>
          </div>
          <div className="card-content">
            <DeviceBreakdown />
          </div>
        </div>
      </div>

      {/* Recent Errors */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Errors</h3>
          <p className="text-sm text-gray-500">Latest error occurrences</p>
        </div>
        <div className="card-content">
          <RecentErrors errors={recentErrors?.data || []} loading={recentLoading} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="card-content text-center">
            <Activity className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <h4 className="font-medium text-gray-900">View All Errors</h4>
            <p className="text-sm text-gray-500">Browse complete error log</p>
          </div>
        </button>
        
        <button className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="card-content text-center">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <h4 className="font-medium text-gray-900">Analytics</h4>
            <p className="text-sm text-gray-500">Detailed insights</p>
          </div>
        </button>
        
        <button className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="card-content text-center">
            <AlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <h4 className="font-medium text-gray-900">Alerts</h4>
            <p className="text-sm text-gray-500">Configure notifications</p>
          </div>
        </button>
        
        <button className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="card-content text-center">
            <Monitor className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <h4 className="font-medium text-gray-900">Settings</h4>
            <p className="text-sm text-gray-500">System configuration</p>
          </div>
        </button>
      </div>
    </div>
  );
};
