"use client"

import { useEffect, useState } from "react"
import LocationForm from "@/components/LocationForm"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Pencil, Trash } from "lucide-react"
import Spinner from "@/components/Spinner"

export default function LocationsPage() {
  const [locations, setLocations] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [editLocation, setEditLocation] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)
  const pageSize = 5

  async function fetchLocations() {
    setLoading(true)
    const res = await fetch(`/api/locations?page=${page}&pageSize=${pageSize}&search=${search}`)
    const data = await res.json()
    setLocations(data.locations)
    setTotal(data.total)
    setLoading(false)
  }

  useEffect(() => {
    fetchLocations()
  }, [page, search])

  const handleDelete = async (id: number) => {
     if (!confirm("Are you sure you want to delete this location?")) return
    await fetch(`/api/locations/${id}`, { method: "DELETE" })
    fetchLocations()
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold mb-4">Locations</h1>

      {/* Search + Add */}
      <div className="flex flex-wrap gap-2 mb-4 justify-left items-center">
        <Input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="md:w-1/3 mr-2"
        />
        <Button onClick={() => {
          setEditLocation(null)
          setShowModal(true)
        }}>
          +Add Location
        </Button>

      </div>
      {loading ? (
        <div className="flex justify-center p-6">
          <Spinner size={24} />
        </div>
      ) : (
        
        < table className="w-full border">
      <thead>
        <tr className="bg-gray-100">

          <th className="p-2 border text-left">Name</th>
          <th className="p-2 border">Actions</th>
        </tr>
      </thead>
      <tbody>
        {locations.map((loc) => (
          <tr key={loc.id} className="border-t">

            <td className="p-2 ">{loc.name}</td>

            <td className="p-2 flex gap-2 justify-center">
              <Button size="sm" variant="outline" onClick={() => { setEditLocation(loc); setShowModal(true) }}>
                <Pencil className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(loc.id)}>
                <Trash className="w-4 h-4" />
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
{/* Pagination */ }
{/* <div className="mt-4 flex justify-between">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-3 py-1 border rounded"
        >
          Prev
        </button>
        <span>
          Page {page} of {Math.ceil(total / pageSize)}
        </span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page >= Math.ceil(total / pageSize)}
          className="px-3 py-1 border rounded"
        >
          Next
        </button>
      </div> */}
<div className="flex justify-between items-center pt-4">
  <span>Page {page} of {Math.ceil(total / pageSize)}</span>
  <div className="flex gap-2">
    <Button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
    <Button disabled={page * pageSize >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
  </div>
</div>
{/* Modal */ }
{
  showModal && (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editLocation ? "Edit Location" : "Add Location"}</DialogTitle>
        </DialogHeader>
        <LocationForm
          onSuccess={() => {
            setShowModal(false)
            fetchLocations()
          }}
          editLocation={editLocation}

        />
      </DialogContent>
    </Dialog>
    // <div className="fixed inset-0 flex items-center justify-center bg-black/50">
    //   <div className="bg-white p-6 rounded shadow-lg w-96">
    //     <h2 className="text-lg font-bold mb-4">
    //       {editLocation ? "Edit Location" : "Add Location"}
    //     </h2>
    //     <LocationForm
    //       onSuccess={() => {
    //         setShowModal(false)
    //         fetchLocations()
    //       }}
    //       editLocation={editLocation}
    //     />
    //     <button
    //       onClick={() => setShowModal(false)}
    //       className="mt-4 text-sm text-gray-600"
    //     >
    //       Cancel
    //     </button>
    //   </div>
    // </div>
  )
}
    </div >
  )
}
