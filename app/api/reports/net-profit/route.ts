// app/api/reports/net-profit/route.ts
import prisma from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const { startDate, endDate } = await req.json()

  const entries = await prisma.entry.findMany({
    where: { date: { gte: new Date(startDate), lte: new Date(endDate) } },
    select: { grossProfit: true },
  })

  const expenses = await prisma.expense.findMany({
    where: { date: { gte: new Date(startDate), lte: new Date(endDate) } },
    select: { totalExpense: true },
  })

  const totalGrossProfit = entries.reduce((sum, e) => sum + e.grossProfit, 0)
  const totalExpenses = expenses.reduce((sum, e) => sum + e.totalExpense, 0)

  const netProfit = totalGrossProfit - totalExpenses

  return NextResponse.json({ totalGrossProfit, totalExpenses, netProfit })
}
