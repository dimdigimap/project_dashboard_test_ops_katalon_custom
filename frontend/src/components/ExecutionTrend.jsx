import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

export default function ExecutionTrend({ data }) {
  // Contoh data:
  // data = [
  //   { timestamp: "10:00", executed: 20 },
  //   { timestamp: "10:05", executed: 45 },
  //   { timestamp: "10:10", executed: 60 }
  // ]

  return (
    <div className="bg-white shadow rounded-2xl p-4 w-full h-80">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">Execution Trend</h2>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="timestamp" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="executed"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
