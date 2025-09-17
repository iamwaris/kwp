// app/api/users/route.ts
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import { hash } from "bcryptjs"

export async function POST(req: Request) {
  try {
    const { email, name, password, role } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    const hashedPassword = await hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: role || "USER",
      },
    })

    return NextResponse.json({ user }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
// Update user
export async function PUT(req: Request) {
  try {
    const { id, name, role, password } = await req.json()

    if (!id) return NextResponse.json({ error: "User ID is required" }, { status: 400 })

    const updateData: any = { name, role }
    if (password) {
      updateData.password = await hash(password, 10)
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ user: updated }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}

// Delete user
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json()
    if (!id) return NextResponse.json({ error: "User ID is required" }, { status: 400 })

    // Get the current logged-in session
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Prevent deleting own account
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email! },
    })

    if (currentUser?.id === id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 403 }
      )
    }

    // Proceed with deletion
    await prisma.user.delete({ where: { id } })

    return NextResponse.json({ message: "User deleted" }, { status: 200 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
  }
}
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
  })
  return NextResponse.json(users)
}