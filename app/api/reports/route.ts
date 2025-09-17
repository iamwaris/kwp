// app/api/report/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  if (!startDate || !endDate) {
    return NextResponse.json({ error: "Missing date range" }, { status: 400 })
  }

  // Group Entries by date
  const entries = await prisma.entry.groupBy({
    by: ["date"],
    where: {
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
    },
    _sum: {
      grossProfit: true,
    },
  })

  // Group Expenses by date
  const expenses = await prisma.expense.groupBy({
    by: ["date"],
    where: {
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
    },
    _sum: {
      totalExpense: true,
    },
  })

  // Merge both
  const map = new Map<string, { grossProfit: number; totalExpense: number }>()
  entries.forEach((e) =>
    map.set(e.date.toISOString().split("T")[0], {
      grossProfit: e._sum.grossProfit || 0,
      totalExpense: 0,
    })
  )
  expenses.forEach((e) => {
    const key = e.date.toISOString().split("T")[0]
    if (map.has(key)) {
      map.get(key)!.totalExpense = e._sum.totalExpense || 0
    } else {
      map.set(key, {
        grossProfit: 0,
        totalExpense: e._sum.totalExpense || 0,
      })
    }
  })

  const result = Array.from(map, ([date, values]) => ({
    date,
    grossProfit: values.grossProfit,
    totalExpense: values.totalExpense,
    netProfit: values.grossProfit - values.totalExpense,
  }))

  return NextResponse.json(result)
}
