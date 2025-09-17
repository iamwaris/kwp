import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// Get all entries (with pagination + search)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1")
  const pageSize = parseInt(searchParams.get("pageSize") || "10")
  const search = searchParams.get("search") || ""

  const where = search
    ? {
        OR: [
          { customer: { firstName: { contains: search} } },
          { customer: { lastName: { contains: search} } },
          { location: { name: { contains: search } } },
        ],
      }
    : {}

  const [entries, total] = await Promise.all([
    prisma.entry.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { date: "desc" },
      include: { customer: true, location: true },
    }),
    prisma.entry.count({ where }),
  ])

  return NextResponse.json({ entries, total })
}

// Create new entry
export async function POST(req: Request) {
   try {
  const body = await req.json()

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
  } = body

  // Derived fields
  //const avgBuggage = quantity > 0 ? buggageCost / quantity : 0
  //const percentOfBuggage = clientCharge > 0 ? (buggageCost / clientCharge) * 100 : 0
  const percentOfBuggage=kg/avgBuggage*buggageCost
  const clientCharge=costPerKg*kg+handlingCost
  const grossProfit = clientCharge - percentOfBuggage
  const entry = await prisma.entry.create({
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
      locationId: locationId ?? null,
    },
  })

  return NextResponse.json(entry)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "❌ Prisma Failed to create entry" }, { status: 500 })
  }
}
