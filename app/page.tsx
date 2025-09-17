"use client"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"

import ReportPage from "@/components/profitReport"
import Spinner from "@/components/Spinner"
import { useState } from "react"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts"
import { authOptions } from "./api/auth/[...nextauth]/route"
import { useSession } from "next-auth/react"
export default  function ProfitReportPage() {
    const { data: session } = useSession()
  console.log("Session client:", session)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [report, setReport] = useState<any>(null)
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchReport = async () => {
    const res = await fetch("/api/reports/net-profit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startDate, endDate }),
    })
    const data = await res.json()
    setReport(data)
  }
  const fetchReport2 = async () => {
    setLoading(true)
    const res = await fetch(`/api/reports?startDate=${startDate}&endDate=${endDate}`)
    const json = await res.json()
    setData(json)
    setLoading(false)
  }
  
  return (
    <div className="p-4 border rounded-lg shadow max-w-6xl w-full  px-4">
      <h2 className="text-xl font-bold mb-4">Net Profit Report</h2>
      <div className="flex flex-wrap gap-2 mb-4">
        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
        <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={() => {
          fetchReport()
          fetchReport2()
        }}>
          Generate
        </button>
        <button className="bg-green-600 text-white px-4 py-2 rounded" onClick={() => {
    const url = `/api/export?start=${startDate}&end=${endDate}`
    window.location.href = url
  }}>
           Export Excel
        </button>
      </div>

      {report && (
        <div className="space-y-4 mb-10">
          <p><b>Total Gross Profit:</b> {report.totalGrossProfit.toFixed(2)}</p>
          <p><b>Total Expenses:</b> {report.totalExpenses.toFixed(2)}</p>
          <p><b>Net Profit:</b> {report.netProfit.toFixed(2)}</p>
        </div>
      )}
      {loading ? (
        <div className="flex justify-center p-6">
          <Spinner size={24} />
        </div>
      ) : data.length > 0 ? (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="grossProfit"
              stroke="rgba(255, 5, 243, 1)"
              name="Gross Profit"
            />
            <Line
              type="monotone"
              dataKey="totalExpense"
              stroke="#ff0000ff"
              name="Total Expense"
            />
            <Line
              type="monotone"
              dataKey="netProfit"
              stroke="#33ff00ff"
              name="Net Profit"
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="text-center text-gray-500 p-6">
          No data available for this period.
        </div>
      )}

    </div>
  )
}