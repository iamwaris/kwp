"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import Spinner from "./Spinner"
type Customer = {
  id?: number
  firstName: string
  lastName: string
  email?: string
  phone?: string
  address?: string
  note?: string
}

export default function CustomerForm({
  customer,
  onSuccess,
}: {
  customer?: Customer | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<Customer>(
    customer || { firstName: "", lastName: "", email: "", phone: "", address: "", note: "" }
  )
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const method = customer ? "PUT" : "POST"
    const url = customer ? `/api/customers/${customer.id}` : "/api/customers"
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
    setLoading(false)
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Input name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} required />
      <Input name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} required />
      <Input name="email" placeholder="Email" value={formData.email || ""} onChange={handleChange} />
      <Input name="phone" placeholder="Phone" value={formData.phone || ""} onChange={handleChange} />
      <Input name="address" placeholder="Address" value={formData.address || ""} onChange={handleChange} />
      <Textarea name="note" placeholder="Note" value={formData.note || ""} onChange={handleChange} />
      <Button type="submit" disabled={loading}>{loading ? (
        <div className="flex items-center gap-2">
          <Spinner size={16} />
          Saving...
        </div>
      ) : "Save"}</Button>
    </form>
  )
}
