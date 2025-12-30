import React from 'react'

export default function ResultTable({ results }) {
  // Contoh struktur props:
  // results = [
  //   { name: "Login Test", status: "passed", duration: 1234 },
  //   { name: "Checkout Flow", status: "failed", duration: 2456 }
  // ]

  return (
    <div className="bg-white shadow rounded-2xl p-4 w-full">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">Test Results</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border-b text-left text-sm font-medium text-gray-600">Test Case</th>
              <th className="px-4 py-2 border-b text-left text-sm font-medium text-gray-600">Status</th>
              <th className="px-4 py-2 border-b text-left text-sm font-medium text-gray-600">Duration (ms)</th>
            </tr>
          </thead>
          <tbody>
            {results && results.length > 0 ? (
              results.map((res, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border-b text-sm">{res.name}</td>
                  <td
                    className={`px-4 py-2 border-b text-sm font-medium ${
                      res.status === 'passed' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {res.status}
                  </td>
                  <td className="px-4 py-2 border-b text-sm">{res.duration}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="px-4 py-4 text-center text-gray-500">
                  No test results available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
