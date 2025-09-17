"use client"
import { Loader2 } from "lucide-react"

export default function Spinner({ size = 20 }: { size?: number }) {
  return <Loader2 className="animate-spin text-gray-500" size={size} />
}