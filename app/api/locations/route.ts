import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET all locations (with pagination + search)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1")
  const pageSize = parseInt(searchParams.get("pageSize") || "5")
  const search = searchParams.get("search") || ""

  const where = search
    ? {
        name: { contains: search }, // SQLite is case-sensitive!
      }
    : {}

  const [locations, total] = await Promise.all([
    prisma.location.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.location.count({ where }),
  ])

  return NextResponse.json({ locations, total })
}

// POST - create location
export async function POST(req: Request) {
  const body = await req.json()
  const location = await prisma.location.create({
    data: {
      name: body.name,
    },
  })
  return NextResponse.json(location)
}
