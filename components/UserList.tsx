'use client'

import { useState } from "react"
import type { User } from "@prisma/client"
interface UserListProps {
  users: User[]
  currentUserEmail?: string // Optional if not always needed
}

export default function UserList({ users, currentUserEmail }: UserListProps) {
  const [list, setList] = useState(users)
  const [editing, setEditing] = useState<number | null>(null)
  const [editData, setEditData] = useState({ name: "", role: "USER", password: "" })
const [loading, setLoading] = useState(false)
  const startEdit = (user: User) => {
    setEditing(user.id)
    setEditData({ name: user.name || "", role: user.role, password: "" })
  }

  const cancelEdit = () => {
    setEditing(null)
    setEditData({ name: "", role: "USER", password: "" })
  }

  const saveEdit = async (id: number) => {
    const res = await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...editData }),
    })

    if (res.ok) {
      const data = await res.json()
      setList((prev) => prev.map((u) => (u.id === id ? data.user : u)))
      cancelEdit()
    }
  }

  const deleteUser = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    const res = await fetch("/api/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    })

    if (res.ok) {
      setList((prev) => prev.filter((u) => u.id !== id))
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Existing Users</h2>
      {list.length === 0 ? (
        <p className="text-gray-500">No users yet.</p>
      ) : (
        <ul className="space-y-2">
          {list.map((user) => (
            <li key={user.id} className="p-3 border rounded-lg">
              {editing === user.id ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    className="w-full border rounded px-2 py-1"
                  />
                  <select
                    value={editData.role}
                    onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                    className="w-full border rounded px-2 py-1"
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <input
                    type="password"
                    placeholder="New password (leave blank to keep)"
                    value={editData.password}
                    onChange={(e) => setEditData({ ...editData, password: e.target.value })}
                    className="w-full border rounded px-2 py-1"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveEdit(user.id)}
                      className="bg-green-500 text-white px-3 py-1 rounded"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="bg-gray-400 text-white px-3 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{user.name || "Unnamed"}</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                    <p className="text-xs text-gray-500">Role: {user.role}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(user)}
                      className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteUser(user.id)}
                      disabled={user.email === currentUserEmail}
  className={`px-3 py-1 rounded ${user.email === currentUserEmail ? "bg-gray-300 cursor-not-allowed" : "bg-red-500 text-white"}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
