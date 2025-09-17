"use client"

import { useState } from "react"
import { Button } from "./ui/button"
import Spinner from "./Spinner"

interface LocationFormProps {
  onSuccess: () => void
  editLocation?: { id: number; name: string } | null
}

export default function LocationForm({ onSuccess, editLocation }: LocationFormProps) {
  const [name, setName] = useState(editLocation?.name || "")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setIsSubmitting(true)

    const url = editLocation ? `/api/locations/${editLocation.id}` : "/api/locations"
    const method = editLocation ? "PUT" : "POST"

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    })

    setIsSubmitting(false)
    onSuccess()
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Location Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full border px-3 py-2 rounded-md"
        />
      </div>
                    
       <Button type="submit" disabled={loading} className="w-full md:w-auto">
                  {loading ? (
    <div className="flex items-center gap-2">
      <Spinner size={16} />
      Saving...
    </div>
  ) : (
    "Save"
  )}
                </Button>
    </form>
  )
}
