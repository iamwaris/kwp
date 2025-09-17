"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts"

export default function ReportPage() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [data, setData] = useState<any[]>([])

  const fetchReport = async () => {
    const res = await fetch(`/api/reports?startDate=${startDate}&endDate=${endDate}`)
    const json = await res.json()
    setData(json)
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Net Profit Report</h1>

      <div className="flex gap-2">
        <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <Button onClick={fetchReport}>Generate</Button>
      </div>

      {data.length > 0 && (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="grossProfit" stroke="rgba(255, 5, 243, 1)" name="Gross Profit" />
            <Line type="monotone" dataKey="totalExpense" stroke="#ff0000ff" name="Total Expense" />
            <Line type="monotone" dataKey="netProfit" stroke="#33ff00ff" name="Net Profit" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
