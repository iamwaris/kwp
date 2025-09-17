"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Spinner from "./Spinner"
import { formatCurrency } from "@/lib/utils"

export default function ExpensesForm({
  onSubmit,
  initialData,
}: {
  onSubmit: (data: any) => void
  initialData?: any
}) {
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    date: initialData?.date?.split("T")[0] ?? new Date().toISOString().split("T")[0],
    airportCost: initialData?.airportCost ?? 0,
    customs: initialData?.customs ?? 0,
    deliveryCost: initialData?.deliveryCost ?? 0,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm({
      ...form,
      [name]: value === "" ? "" : Number(value),
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    onSubmit({
      ...form,
      airportCost: Number(form.airportCost),
      customs: Number(form.customs),
      deliveryCost: Number(form.deliveryCost),
      totalExpense: Number(form.airportCost) + Number(form.customs) + Number(form.deliveryCost),
    })

    setLoading(false)
  }

  // ✅ Derived value
  const totalExpense = Number(form.airportCost) + Number(form.customs) + Number(form.deliveryCost)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Input fields in two columns */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              type="date"
              name="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>

          {/* Airport Cost */}
          <div className="space-y-2">
            <Label htmlFor="airportCost">Airport Cost</Label>
            <Input
              type="number"
              step="0.01"
              name="airportCost"
              value={form.airportCost}
              onChange={handleChange}
              required
            />
            <p className="text-sm text-gray-600">
              {formatCurrency(form.airportCost)}
            </p>
          </div>

          {/* Customs */}
          <div className="space-y-2">
            <Label htmlFor="customs">Customs</Label>
            <Input
              type="number"
              step="0.01"
              name="customs"
              value={form.customs}
              onChange={handleChange}
            />
            <p className="text-sm text-gray-600">
              {formatCurrency(form.customs)}
            </p>
          </div>
          <div className="space-y-4">
            {/* Delivery Cost */}
            <div className="space-y-2">
              <Label htmlFor="deliveryCost">Delivery Cost</Label>
              <Input
                type="number"
                step="0.01"
                name="deliveryCost"
                value={form.deliveryCost}
                onChange={handleChange}
              />
              <p className="text-sm text-gray-600">
                {formatCurrency(form.deliveryCost)}
              </p>
            </div>


          </div>
        </div>

        {/* Right Column */}

        {/* Calculated Total Expense */}
        <div className="space-y-2">
          <Label>Total Expense</Label>
          <Input
            name="totalExpense"
            type="number"
            value={totalExpense.toFixed(2)}
            readOnly
            className="bg-white"
          />
          <p className="text-sm text-gray-600">
            Total Expense: Airport Cost + Customs + Delivery Cost = {formatCurrency(totalExpense)},
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-4">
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
      </div>
    </form>
  )
}
