import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// Get single entry
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const entry = await prisma.entry.findUnique({
    where: { id: Number(params.id) },
    include: { customer: true, location: true },
  })
  return NextResponse.json(entry)
}

// Update entry
export async function PUT(req: Request, { params }: { params: { id: string } }) {
   try {
  const { id } =  await params
  const data = await req.json()
  const {
    date,
    quantity,
    kg,
    costPerKg,
    handlingCost,
    buggageCost,
    avgBuggage,
    customerId,
    locationId,
  } = data
  
  // Recalculate fields
  const percentOfBuggage=kg/avgBuggage*buggageCost
  const clientCharge=costPerKg*kg+handlingCost
  const grossProfit = clientCharge - percentOfBuggage
console.log("Updating entry with data:", {
    clientCharge,
    percentOfBuggage,
    grossProfit,
  })
  const entry = await prisma.entry.update({
    where: { id: Number(id) },
    data: {
      date: new Date(date),
      quantity,
      kg,
      costPerKg,
      handlingCost,
      buggageCost,
      avgBuggage,
      clientCharge,
      percentOfBuggage,
      grossProfit,
      customerId,
      locationId:locationId ?? null,
    },
  })

  return NextResponse.json(entry)
   } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Failed to update entry" }, { status: 500 })
  }
}

// Delete entry
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.entry.delete({ where: { id: Number(params.id) } })
  return NextResponse.json({ message: "Entry deleted" })
}
