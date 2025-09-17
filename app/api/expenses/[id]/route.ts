import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// ✅ Update expense
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await req.json()
    const { date, airportCost, customs, deliveryCost } = body

    const totalExpense =
      Number(airportCost || 0) + Number(customs || 0) + Number(deliveryCost || 0)

    const updatedExpense = await prisma.expense.update({
      where: { id: Number(id) },
      data: {
        date: new Date(date),
        airportCost,
        customs,
        deliveryCost,
        totalExpense,
      },
    })

    return NextResponse.json(updatedExpense)
  } catch (error) {
    console.error("❌ Failed to update expense", error)
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 })
  }
}

// ✅ Delete expense
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    await prisma.expense.delete({
      where: { id: Number(id) },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("❌ Failed to delete expense", error)
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 })
  }
}
