"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import Spinner from "./Spinner"
import { formatCurrency } from "@/lib/utils"

export default function EntryForm({
    onSubmit,
    initialData,
}: {
    onSubmit: (data: any) => void
    initialData?: any
}) {
    const [loading, setLoading] = useState(false)
    const [customers, setCustomers] = useState<any[]>([])
    const [locations, setLocations] = useState<any[]>([])
    const [form, setForm] = useState({
        date: Date.now().toString().split("T")[0],
        quantity: 0,
        kg: 0,
        costPerKg: 0,
        handlingCost: 0,
        buggageCost: 0,

        avgBuggage: 0,
        customerId: "",
        locationId: "" as string | null, // allow null
    })

    useEffect(() => {
        console.log("initial customers and locations", initialData)
        fetch("/api/customers?pageSize=100")
            .then((res) => res.json())
            .then((d) => setCustomers(d.customers))
        fetch("/api/locations?pageSize=100")
            .then((res) => res.json())
            .then((d) => setLocations(d.locations))
    }, [])

    useEffect(() => {
        if (initialData && customers.length > 0 && locations.length > 0) {
            setForm({
                date: initialData.date.split("T")[0],
                quantity: initialData.quantity,
                kg: initialData.kg,
                costPerKg: initialData.costPerKg,
                handlingCost: initialData.handlingCost,
                buggageCost: initialData.buggageCost,

                avgBuggage: initialData.avgBuggage,
                customerId: initialData.customer?.id?.toString() ?? "",
                locationId: initialData.location?.id?.toString() ?? "",
            })
        }
    }, [initialData, customers, locations])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        if (
            ["quantity", "kg", "costPerKg", "handlingCost", "buggageCost", "clientCharge"].includes(name)
        ) {
            setForm({ ...form, [name]: value === "" ? "" : Number(value) })
        } else {
            setForm({ ...form, [name]: value })
        }
    }

    const handleSubmit = (e: React.FormEvent) => {

        e.preventDefault()
        setLoading(true)
        onSubmit({
            ...form,
            quantity: Number(form.quantity),
            kg: Number(form.kg),
            costPerKg: Number(form.costPerKg),
            handlingCost: Number(form.handlingCost),
            buggageCost: Number(form.buggageCost),

            avgBuggage: Number(form.avgBuggage),
            customerId: Number(form.customerId), // null if empty
            locationId: form.locationId ? Number(form.locationId) : null, // null if empty
        })
        setLoading(false)
        console.log("Submitted form data:", loading)
    }
    // ✅ Derived values (re-calc on every render when form changes)
    const percentOfBuggage =
        form.avgBuggage && form.kg
            ? (form.kg / form.avgBuggage) * form.buggageCost
            : 0

    const clientCharge = form.costPerKg * form.kg + form.handlingCost

    const grossProfit = clientCharge - percentOfBuggage

    return (
        <div className="max-h-[80vh] overflow-y-auto p-4">
        <form onSubmit={handleSubmit} className="space-y-2 min-h-[400px]">


            {/* Form Input Fields in Two Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {/* Left Column */}
                <div className="space-y-4">
                    {/* Date */}
                    <div className="space-y-2">
                        <Label htmlFor="date">Date</Label>
                        <Input type="date" name="date" value={form.date} onChange={handleChange} required />
                    </div>
                    {/* Customer Dropdown */}
                    <div className="space-y-2">
                        <Label>Customer(Required)</Label>
                        {customers.length === 0 ? (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Spinner size={16} /> Loading customers...
                            </div>
                        ) : (
                            <Select
                                value={form.customerId ?? ""}
                                onValueChange={(val) => setForm({ ...form, customerId: val })}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select Customer" />
                                </SelectTrigger>
                                <SelectContent>
                                    {customers.map((c) => (
                                        <SelectItem key={c.id} value={c.id.toString()}>
                                            {c.firstName} {c.lastName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>

                    
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    {/* Location Dropdown */}
                    <div className="space-y-2 w-full">
                        <Label>Location (optional)</Label>
                        {locations.length === 0 ? (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Spinner size={16} /> Loading Locations...
                            </div>
                        ) : (
                            <Select
                                value={form.locationId ?? ""}
                                onValueChange={(val) => setForm({ ...form, locationId: val })}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select Location (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {locations.map((l) => (
                                        <SelectItem key={l.id} value={l.id.toString()}>
                                            {l.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                    {/* Quantity */}
                    <div className="space-y-2">
                        <Label htmlFor="quantity">Quantity</Label>
                        <Input type="number" name="quantity" value={form.quantity} onChange={handleChange} required />
                    </div>

                    {/* Kg */}
                    <div className="space-y-2">
                        <Label htmlFor="kg">Kg</Label>
                        <Input type="number" name="kg" value={form.kg} onChange={handleChange} required />
                    </div>

                </div>
                  <div className="w-full md:col-span-2 ">
                    {/* Calculated Fields Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4  bg-green-10 border-black-100 border-2 rounded-lg border p-4">
                {/* Buggage Cost */}
                <div className="space-y-2">
                    <Label htmlFor="buggageCost">Buggage Cost</Label>
                    <Input
                        type="number"
                        step="0.01"
                        name="buggageCost"
                        value={form.buggageCost}
                        onChange={handleChange}
                        required
                    />
                    <p className="text-sm text-gray-600">
                        {formatCurrency(form.buggageCost)}
                    </p>
                </div>

                {/* Average buggage */}
                <div className="space-y-2">
                    <Label htmlFor="avgBuggage">Average Buggage</Label>
                    <Input
                        type="number"
                        step="1"
                        name="avgBuggage"
                        value={form.avgBuggage}
                        onChange={handleChange}
                        required
                    />
                    <p className="text-sm text-gray-600">
                        {formatCurrency(form.avgBuggage)}
                    </p>
                </div>
                {/* Handling Cost */}
                    <div className="space-y-2">
                        <Label htmlFor="handlingCost">Handling Cost</Label>
                        <Input
                            type="number"
                            step="0.01"
                            name="handlingCost"
                            value={form.handlingCost}
                            onChange={handleChange}
                            required
                        />
                        <p className="text-sm text-gray-600">
                            {formatCurrency(form.handlingCost)}
                        </p>
                    </div>
                    {/* Cost Per Kg */}
                    <div className="space-y-2">
                        <Label htmlFor="costPerKg">Cost Per Kg</Label>
                        <Input
                            type="number"
                            step="0.01"
                            name="costPerKg"
                            value={form.costPerKg}
                            onChange={handleChange}
                            required
                        />
                        <p className="text-sm text-gray-600">
                            {formatCurrency(form.costPerKg)}
                        </p>
                    </div>
                    </div>
                </div>
                <div className="w-full md:col-span-2 ">
                    {/* Calculated Fields Section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4  bg-gray-50 rounded-lg border p-4">
                        <div className="space-y-2">
                            <Label>% of Buggage</Label>
                            <Input type="number" value={percentOfBuggage.toFixed(2)} readOnly className="bg-white" />
                            <p className="text-sm text-gray-600">
                                {formatCurrency(percentOfBuggage)}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label>Client Charge</Label>
                            <Input type="number" value={clientCharge.toFixed(2)} readOnly className="bg-white" />
                            <p className="text-sm text-gray-600">
                                {formatCurrency(clientCharge)}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label>Gross Profit</Label>
                            <Input type="number" value={grossProfit.toFixed(2)} readOnly className="bg-white" />
                            <p className="text-sm text-gray-600">
                                {formatCurrency(grossProfit)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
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
        </div>
    )
}
