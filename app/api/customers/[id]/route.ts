import prisma from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const customer = await prisma.customer.findUnique({ where: { id: Number(params.id) } })
  return NextResponse.json(customer)
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const data = await req.json()
  const customer = await prisma.customer.update({
    where: { id: Number(params.id) },
    data,
  })
  return NextResponse.json(customer)
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const id=await params.id
  await prisma.customer.delete({ where: { id: Number(id) } })
  return NextResponse.json({ success: true })
}
