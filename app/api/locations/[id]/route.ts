import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json()
  const location = await prisma.location.update({
    where: { id: Number(params.id) },
    data: { name: body.name },
  })
  return NextResponse.json(location)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const id=await params.id
  if(!id){
    return NextResponse.json({error:"ID is required"},{status:400})
  }
  await prisma.location.delete({
    where: { id: Number(id) },
  })
  return NextResponse.json({ success: true })
}
