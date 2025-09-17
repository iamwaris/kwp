import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// Get all expenses (with pagination + search)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1")
  const pageSize = parseInt(searchParams.get("pageSize") || "10")
  const search = searchParams.get("search") || ""

  // Filtering: allow searching by date or numeric fields
  const where = search
    ? {
        OR: [
          {
            date: {
              equals: new Date(search), // if user searches by date string
            },
          },
        ],
      }
    : {}

  try {
    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { date: "desc" },
      }),
      prisma.expense.count({ where }),
    ])

    return NextResponse.json({ expenses, total })
  } catch (error) {
    console.error("❌ Failed to fetch expenses", error)
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 })
  }
}

// Create new expense
export async function POST(req: Request) {
  try {
    const body = await req.json()

    const { date, airportCost, customs, deliveryCost } = body

    // ✅ Derived field
    const totalExpense =
      Number(airportCost || 0) + Number(customs || 0) + Number(deliveryCost || 0)

    const expense = await prisma.expense.create({
      data: {
        date: new Date(date),
        airportCost,    
        customs,
        deliveryCost,
        totalExpense,
      },
    })
    return NextResponse.json(expense)
  } catch (error) {
    console.error("❌ Failed to create expense", error)
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 })
  }
}
