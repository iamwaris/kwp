"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Pencil, Trash } from "lucide-react"
import CustomerForm from "@/components/CustomerForm"
import Spinner from "@/components/Spinner"
type Customer = {
  id: number
  firstName: string
  lastName: string
  email?: string
  phone?: string
  address?: string
  note?: string
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(5)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchCustomers = async () => {
    setLoading(true)
    const res = await fetch(`/api/customers?page=${page}&pageSize=${pageSize}&search=${search}`)
    const data = await res.json()
    setCustomers(data.customers)
    setTotal(data.total)
    setLoading(false)
  }

  useEffect(() => {
    fetchCustomers()
  }, [page, search])

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this customer?")) return
    await fetch(`/api/customers/${id}`, { method: "DELETE" })
    fetchCustomers()
  }
//  const deleteUser = async (id: number) => {
//     if (!confirm("Are you sure?")) return

//     const res = await fetch("/api/users", {
//       method: "DELETE",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ id }),
//     })

//     if (res.ok) {
//       setList((prev) => prev.filter((u) => u.id !== id))
//     }
//   }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Customers</h1>

      <div className="flex justify-left items-center">
        <Input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-1/3 mr-2"
        />
        <Button  onClick={() => { setSelectedCustomer(null); setIsModalOpen(true) }}>
          +Add Customer
        </Button>
      </div>
{loading ? (
  <div className="flex justify-center p-4">
    <Spinner size={24} />
  </div>
) : (
  <div className="overflow-x-auto">
      <table className="w-full border min-w-[600px]">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 text-left">Name</th>
            <th className="p-2 text-left">Email</th>
            <th className="p-2 text-left">Phone</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id} className="border-t">
              <td className="p-2">{c.firstName} {c.lastName}</td>
              <td className="p-2">{c.email}</td>
              <td className="p-2">{c.phone}</td>
              <td className="p-2 flex gap-2 justify-center">
                <Button size="sm" variant="outline" onClick={() => { setSelectedCustomer(c); setIsModalOpen(true) }}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive"  disabled={loading} onClick={() => handleDelete(c.id)}>
                 {loading ? <Spinner size={16} /> : <Trash className="w-4 h-4" />}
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
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="w-[95%] max-w-lg mx-auto">
          <DialogHeader>
            <DialogTitle>{selectedCustomer ? "Edit Customer" : "Add Customer"}</DialogTitle>
          </DialogHeader>
          <CustomerForm
            customer={selectedCustomer}
            onSuccess={() => {
              setIsModalOpen(false)
              fetchCustomers()
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
