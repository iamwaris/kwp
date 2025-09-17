import prisma from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1")
  const pageSize = parseInt(searchParams.get("pageSize") || "5")
  const search = searchParams.get("search") || ""

  const where = search
  ? {
      OR: [
        { firstName: { contains: search.toLocaleLowerCase() } },
        { lastName: { contains: search.toLocaleLowerCase() } },
        { email: { contains: search.toLocaleLowerCase() } },
        { phone: { contains: search.toLocaleLowerCase() } },
      ],
    }
  : {}


  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.count({ where }),
  ])

  return NextResponse.json({ customers, total })
}

export async function POST(req: Request) {
  const data = await req.json()
  const customer = await prisma.customer.create({ data })
  return NextResponse.json(customer)
}
