import { useEffect, useState, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { AlertCircle, Loader2, FileText, TrendingUp } from "lucide-react";

// Configuration
const CONFIG = {
  //API_BASE_URL: process.env.REACT_APP_API_URL || "http://localhost:5001/api",
  API_BASE_URL : "http://localhost:5001/api",
  CHART_HEIGHT: 300,
  PIE_OUTER_RADIUS: 80,
  LOCALE: 'id-ID',
  TIMEZONE: 'Asia/Jakarta'
};

// Color constants
const CHART_COLORS = {
  passed: '#10b981',
  failed: '#ef4444', 
  errors: '#f59e0b',
  skipped: '#6b7280'
};

// Custom hooks
const useTestReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${CONFIG.API_BASE_URL}/test-results`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return { reports, loading, error, refetch: fetchReports };
};

const useReportStats = (selectedReport) => {
  return useMemo(() => {
    if (!selectedReport?.suites) {
      return { total: 0, passed: 0, failed: 0, errors: 0, skipped: 0 };
    }

    const stats = selectedReport.suites.reduce((acc, suite) => {
      const tests = Number(suite.summary?.tests || 0);
      const failures = Number(suite.summary?.failures || 0);
      const errors = Number(suite.summary?.errors || 0);
      const skipped = Number(suite.summary?.skipped || 0);

      return {
        total: acc.total + tests,
        failed: acc.failed + failures,
        errors: acc.errors + errors,
        skipped: acc.skipped + skipped
      };
    }, { total: 0, failed: 0, errors: 0, skipped: 0 });

    stats.passed = stats.total - (stats.failed + stats.errors + stats.skipped);
    return stats;
  }, [selectedReport]);
};

// Utility functions
const formatTimestamp = (timestamp) => {
  if (!timestamp) return timestamp;
  
  try {
    const date = new Date(timestamp);
    return date.toLocaleString(CONFIG.LOCALE, {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: CONFIG.TIMEZONE
    });
  } catch (error) {
    return timestamp;
  }
};

const calculateSuitePassed = (suite) => {
  const total = Number(suite.summary?.tests || 0);
  const failures = Number(suite.summary?.failures || 0);
  const errors = Number(suite.summary?.errors || 0);
  const skipped = Number(suite.summary?.skipped || 0);
  return total - (failures + errors + skipped);
};

// Components
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-64">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
    <span className="ml-2 text-gray-600">Loading reports...</span>
  </div>
);

const ErrorDisplay = ({ error, onRetry }) => (
  <div className="flex flex-col items-center justify-center min-h-64 text-center">
    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
    <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load reports</h3>
    <p className="text-gray-600 mb-4">{error}</p>
    <button 
      onClick={onRetry}
      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      Try Again
    </button>
  </div>
);

const StatCard = ({ title, value, color, icon: Icon }) => (
  <div className={`p-4 rounded-lg ${color}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-gray-700">{title}</p>
      </div>
      {Icon && <Icon className="h-6 w-6 opacity-60" />}
    </div>
  </div>
);

const TestOverview = ({ stats }) => {
  const statCards = [
    { title: 'Total', value: stats.total, color: 'bg-blue-50 text-blue-600', icon: FileText },
    { title: 'Passed', value: stats.passed, color: 'bg-green-50 text-green-600', icon: TrendingUp },
    { title: 'Failed', value: stats.failed, color: 'bg-red-50 text-red-600' },
    { title: 'Errors', value: stats.errors, color: 'bg-yellow-50 text-yellow-600' },
    { title: 'Skipped', value: stats.skipped, color: 'bg-gray-50 text-gray-600' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
        <TrendingUp className="h-5 w-5" />
        Test Results Overview
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map((card, index) => (
          <StatCard key={index} {...card} />
        ))}
      </div>
    </div>
  );
};

const ChartsSection = ({ stats }) => {
  const chartData = useMemo(() => {
    return [
      { name: 'Passed', value: stats.passed, fill: CHART_COLORS.passed },
      { name: 'Failed', value: stats.failed, fill: CHART_COLORS.failed },
      { name: 'Errors', value: stats.errors, fill: CHART_COLORS.errors },
      { name: 'Skipped', value: stats.skipped, fill: CHART_COLORS.skipped }
    ].filter(item => item.value > 0);
  }, [stats]);

  if (chartData.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-6">Test Results Visualization</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4 text-center">Distribution</h3>
          <ResponsiveContainer width="100%" height={CONFIG.CHART_HEIGHT}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4 text-center">Breakdown</h3>
          <ResponsiveContainer width="100%" height={CONFIG.CHART_HEIGHT}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={CONFIG.PIE_OUTER_RADIUS}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const TestCaseRow = ({ testcase, index }) => {
  const getStatusColor = (status) => {
    const colors = {
      PASSED: 'text-green-600',
      FAILED: 'text-red-600', 
      ERROR: 'text-yellow-600'
    };
    return colors[status] || 'text-gray-600';
  };

  const hasDetails = testcase.failure || testcase.error || testcase.systemOut || testcase.systemErr;

  return (
    <tr key={index} className="hover:bg-gray-50">
      <td className="border p-3">{testcase.name || 'N/A'}</td>
      <td className="border p-3">{testcase.classname || 'N/A'}</td>
      <td className="border p-3">{testcase.time || '0'}s</td>
      <td className={`border p-3 font-semibold ${getStatusColor(testcase.status)}`}>
        {testcase.status || 'UNKNOWN'}
      </td>
      <td className="border p-3">
        {hasDetails && (
          <details className="cursor-pointer">
            <summary className="text-blue-600 underline hover:text-blue-800">
              View Details
            </summary>
            <div className="text-xs text-gray-700 mt-2 max-h-40 overflow-y-auto space-y-2">
              {testcase.failure && (
                <div>
                  <strong className="text-red-600">Failure:</strong> {testcase.failure.message || "(no message)"}
                  <pre className="bg-red-50 p-2 mt-1 whitespace-pre-wrap rounded">
                    {testcase.failure.details}
                  </pre>
                </div>
              )}
              {testcase.error && (
                <div>
                  <strong className="text-yellow-600">Error:</strong> {testcase.error.message || "(no message)"}
                  <pre className="bg-yellow-50 p-2 mt-1 whitespace-pre-wrap rounded">
                    {testcase.error.details}
                  </pre>
                </div>
              )}
              {testcase.systemOut && (
                <div>
                  <strong>System Out:</strong>
                  <pre className="bg-gray-50 p-2 mt-1 whitespace-pre-wrap rounded">
                    {testcase.systemOut}
                  </pre>
                </div>
              )}
              {testcase.systemErr && (
                <div>
                  <strong className="text-red-600">System Error:</strong>
                  <pre className="bg-red-50 p-2 mt-1 whitespace-pre-wrap rounded">
                    {testcase.systemErr}
                  </pre>
                </div>
              )}
            </div>
          </details>
        )}
      </td>
    </tr>
  );
};

const SuiteDetail = ({ suite, index }) => {
  const passedTests = calculateSuitePassed(suite);
  const filteredProperties = suite.properties?.filter(p => 
    !['logFolder', 'logFiles', 'attachments'].includes(p.name)
  ) || [];

  return (
    <div key={index} className="bg-white rounded-xl shadow-sm p-6">
      <div className="border-b pb-4 mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Suite: {suite.summary?.name || 'Unknown Suite'}
        </h2>
        <div className="text-sm text-gray-600 mt-2 space-y-1">
          <p>ID: {suite.summary?.id || 'N/A'}</p>
          <p>Host: {suite.summary?.hostname || 'N/A'}</p>
          <p>Time: {suite.summary?.time || '0'}s</p>
          <p>Timestamp: {formatTimestamp(suite.summary?.timestamp)}</p>
        </div>
      </div>

      {/* Suite Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total" value={suite.summary?.tests || 0} color="bg-blue-50 text-blue-600" />
        <StatCard title="Passed" value={passedTests} color="bg-green-50 text-green-600" />
        <StatCard title="Failed" value={suite.summary?.failures || 0} color="bg-red-50 text-red-600" />
        <StatCard title="Errors" value={suite.summary?.errors || 0} color="bg-yellow-50 text-yellow-600" />
      </div>

      {/* Properties */}
      {filteredProperties.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Properties</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredProperties.map((property, idx) => (
              <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                <span className="font-medium text-gray-700">{property.name}:</span>
                <span className="text-gray-600 ml-2">{property.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Test Cases Table */}
      <div className="mb-6">
        <h3 className="text-lg font-medium mb-3">Test Cases</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="border border-gray-200 p-3 text-left font-medium">Name</th>
                <th className="border border-gray-200 p-3 text-left font-medium">Class</th>
                <th className="border border-gray-200 p-3 text-left font-medium">Time</th>
                <th className="border border-gray-200 p-3 text-left font-medium">Status</th>
                <th className="border border-gray-200 p-3 text-left font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {suite.testcases?.map((testcase, idx) => (
                <TestCaseRow key={idx} testcase={testcase} index={idx} />
              )) || (
                <tr>
                  <td colSpan={5} className="border p-3 text-center text-gray-500">
                    No test cases found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Suite Logs */}
      {(suite.systemOut || suite.systemErr) && (
        <div>
          <h3 className="text-lg font-medium mb-3">Suite Logs</h3>
          <div className="space-y-3">
            {suite.systemOut && (
              <details>
                <summary className="text-blue-600 underline cursor-pointer hover:text-blue-800">
                  System Output
                </summary>
                <pre className="bg-gray-50 p-3 mt-2 whitespace-pre-wrap text-xs max-h-40 overflow-y-auto rounded">
                  {suite.systemOut}
                </pre>
              </details>
            )}
            {suite.systemErr && (
              <details>
                <summary className="text-red-600 underline cursor-pointer hover:text-red-800">
                  System Error
                </summary>
                <pre className="bg-red-50 p-3 mt-2 whitespace-pre-wrap text-xs max-h-40 overflow-y-auto rounded">
                  {suite.systemErr}
                </pre>
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const FileSelector = ({ reports, selectedFile, onFileChange }) => (
  <div className="flex justify-center mb-8">
    <div className="flex items-center gap-3">
      <FileText className="h-5 w-5 text-gray-600" />
      <select
        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        value={selectedFile || ""}
        onChange={(e) => onFileChange(e.target.value)}
      >
        <option value="">Select a report...</option>
        {reports.map((report, index) => (
          <option key={index} value={report.file}>
            {report.file}
          </option>
        ))}
      </select>
    </div>
  </div>
);

// Main App Component
export default function App() {
  const { reports, loading, error, refetch } = useTestReports();
  const [selectedFile, setSelectedFile] = useState(null);

  const selectedReport = useMemo(() => 
    reports.find(report => report.file === selectedFile), 
    [reports, selectedFile]
  );

  const stats = useReportStats(selectedReport);

  // Auto-select first file when reports load
  useEffect(() => {
    if (reports.length > 0 && !selectedFile) {
      setSelectedFile(reports[0].file);
    }
  }, [reports, selectedFile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-center text-gray-900">
            QA Multi-Suite Dashboard
          </h1>
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-center text-gray-900">
            QA Multi-Suite Dashboard
          </h1>
          <ErrorDisplay error={error} onRetry={refetch} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-900">
          QA Multi-Suite Dashboard
        </h1>

        <FileSelector 
          reports={reports} 
          selectedFile={selectedFile} 
          onFileChange={setSelectedFile} 
        />

        {selectedReport ? (
          <div className="space-y-8">
            <TestOverview stats={stats} />
            <ChartsSection stats={stats} />
            
            <div className="space-y-6">
              {selectedReport.suites?.map((suite, index) => (
                <SuiteDetail key={index} suite={suite} index={index} />
              )) || (
                <div className="text-center text-gray-500 py-8">
                  No test suites found in selected report
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-12">
            {reports.length === 0 ? 'No reports available' : 'Please select a report to view details'}
          </div>
        )}
      </div>
    </div>
  );
}