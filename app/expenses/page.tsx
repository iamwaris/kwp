"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import ExpensesForm from "@/components/ExpensesForm"
import { Pencil, Trash } from "lucide-react"
import Spinner from "@/components/Spinner"
import { formatCurrency } from "@/lib/utils"

interface Expense {
  id: number
  date: string
  airportCost: number
  customs: number
  deliveryCost: number
  totalExpense: number
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [search, setSearch] = useState("")
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(5)
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

  const fetchExpenses = async () => {
    setLoading(true)
    const res = await fetch(
      `/api/expenses?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}`
    )
    const data = await res.json()
    setExpenses(data.expenses)
    setTotal(data.total)
    setLoading(false)
  }

  useEffect(() => {
    fetchExpenses()
  }, [page, search])

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this expense?")) return
    await fetch(`/api/expenses/${id}`, { method: "DELETE" })
    fetchExpenses()
  }

  const handleSave = async (formData: any) => {
    if (editingExpense) {
      await fetch(`/api/expenses/${editingExpense.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
    } else {
      await fetch(`/api/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
    }
    setShowModal(false)
    setEditingExpense(null)
    fetchExpenses()
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold mb-4">External Expenses</h1>

      <div className="flex flex-wrap  justify-left items-center gap-4 mb-4">
        <Input
          type="date"
          placeholder="Search Date..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-1/3"
        />
        <Button
          onClick={() => {
            setEditingExpense(null)
            setShowModal(true)
          }}
        >
          + Add Expense
        </Button>
        {search && (
          <Button
            variant="outline"
            onClick={() => {
              setSearch("")   // clears search state
              setPage(1)      // reset back to first page
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-6">
          <Spinner size={24} />
        </div>
      ) : (
        <div className="overflow-x-auto">
        <table className="w-full border min-w-[600px]">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1 text-center">Date</th>
              <th className="border px-2 py-1 text-center">Airport Cost</th>
              <th className="border px-2 py-1 text-center">Customs</th>
              <th className="border px-2 py-1 text-center">Delivery</th>
              <th className="border px-2 py-1 text-center">Total Expense</th>
              <th className="border px-2 py-1 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses?.map((exp) => (
              <tr key={exp.id}>
                <td className="border px-2 py-1 text-center">
                  {new Date(exp.date).toLocaleDateString()}
                </td>
                <td className="border px-2 py-1 text-center">{formatCurrency(exp.airportCost)}</td>
                <td className="border px-2 py-1 text-center">{formatCurrency(exp.customs)}</td>
                <td className="border px-2 py-1 text-center">{formatCurrency(exp.deliveryCost)}</td>
                <td className="border px-2 py-1 text-center">{formatCurrency(exp.totalExpense)}</td>
                <td className="p-2 flex border gap-2 justify-center">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingExpense(exp)
                      setShowModal(true)
                    }}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(exp.id)}
                  >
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
        <span>
          Page {page} of {Math.ceil(total / pageSize)}
        </span>
        <div className="flex gap-2">
          <Button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button
            disabled={page * pageSize >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingExpense ? "Edit Expense" : "Add Expense"}
              </DialogTitle>
            </DialogHeader>
            <ExpensesForm onSubmit={handleSave} initialData={editingExpense} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
