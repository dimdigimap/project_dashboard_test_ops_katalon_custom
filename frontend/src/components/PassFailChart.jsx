import React from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

const COLORS = ['#4CAF50', '#F44336'] // hijau untuk pass, merah untuk fail

export default function PassFailChart({ data }) {
  // data contoh: { passed: 120, failed: 30 }
  const chartData = [
    { name: 'Passed', value: data?.passed || 0 },
    { name: 'Failed', value: data?.failed || 0 }
  ]

  return (
    <div className="bg-white shadow rounded-2xl p-4 w-full h-80">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">Pass vs Fail</h2>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
