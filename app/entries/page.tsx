"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import EntryForm from "@/components/EntryForm"
import { Pencil, Trash } from "lucide-react"
import Spinner from "@/components/Spinner"
import { formatCurrency } from "@/lib/utils"

interface Entry {
    id: number
    date: string
    quantity: number
    kg: number
    costPerKg: number
    handlingCost: number
    buggageCost: number
    avgBuggage: number
    clientCharge: number
    percentOfBuggage: number
    grossProfit: number
    locationId: number
    customer: { id: number; firstName: string; lastName: string }
    location: { id: number; name: string }
}

export default function EntryPage() {
    const [entries, setEntries] = useState<Entry[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [pageSize] = useState(5)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [editingEntry, setEditingEntry] = useState<Entry | null>(null)

    const fetchEntries = async () => {
        setLoading(true)
        const res = await fetch(`/api/entries?page=${page}&pageSize=${pageSize}&search=${search}`)
        const data = await res.json()
        setEntries(data.entries)
        setTotal(data.total)
        setLoading(false)
    }

    useEffect(() => {
        fetchEntries()
    }, [page, search])

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this entry?")) return
        await fetch(`/api/entries/${id}`, { method: "DELETE" })
        fetchEntries()
    }

    const handleSave = async (formData: any) => {
        console.log(formData)
        if (editingEntry) {
            await fetch(`/api/entries/${editingEntry.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })
        } else {
            await fetch(`/api/entries`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })
        }
        setShowModal(false)
        setEditingEntry(null)
        fetchEntries()
    }

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-bold mb-4">Entries</h1>

            <div className="flex flex-wrap gap-2 mb-4 justify-left items-center">
                <Input
                    placeholder="Search customers or location..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className=" w-full md:w-1/3 mr-2"
                />
                <Button onClick={() => {
                    setEditingEntry(null)
                    setShowModal(true)
                }}>
                    +Add Entry
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-6">
                    <Spinner size={24} />
                </div>
            ) : (
               < div className="overflow-x-auto">
                <table className="w-full border min-w-[600px]">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border px-2 py-1 text-left">Customer</th>
                            <th className="border px-2 py-1 text-left">Location</th>
                            <th className="border px-2 py-1 text-center">Date</th>
                            <th className="border px-2 py-1 text-center">Kg</th>
                            <th className="border px-2 py-1 text-center">Client Charge</th>
                            <th className="border px-2 py-1 text-center">Gross Profit</th>
                            <th className="border px-2 py-1 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map((entry) => (
                            <tr key={entry.id}>
                                <td className="border px-2 py-1">
                                    {entry.customer.firstName} {entry.customer.lastName}
                                </td>
                                <td className="border px-2 py-1">{entry.location?.name}</td>
                                <td className="border px-2 py-1 text-center">{new Date(entry.date).toLocaleDateString()}</td>
                                <td className="border px-2 py-1 text-center">{entry.kg}</td>
                                <td className="border px-2 py-1 text-center">{formatCurrency(entry.clientCharge)}</td>
                                <td className="border  px-2 py-1 text-center">{formatCurrency(entry.grossProfit)}</td>
                                {/* <td className="border px-2 py-1">{entry.locationId}</td> */}



                                <td className="p-2 flex border gap-2 justify-center">
                                    <Button size="sm" variant="outline" onClick={() => { setEditingEntry(entry); setShowModal(true) }}>
                                        <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleDelete(entry.id)}>
                                        <Trash className="w-4 h-4" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            )}

            {/* Pagination */}

            <div className="flex justify-between items-center pt-4">
                <span>Page {page} of {Math.ceil(total / pageSize)}</span>
                <div className="flex gap-2">
                    <Button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                    <Button disabled={page * pageSize >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
                </div>
            </div>
            {/* Modal */}
            {showModal && (
                <Dialog open={showModal} onOpenChange={setShowModal}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingEntry ? "Edit Entry" : "Add Entry"}</DialogTitle>
                        </DialogHeader>
                        <EntryForm
                            onSubmit={handleSave} initialData={editingEntry}

                        />
                    </DialogContent>
                </Dialog>

            )}
        </div>
    )
}
