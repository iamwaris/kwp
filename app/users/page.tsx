// app/page.tsx (homepage)
import UserForm from '@/components/UserForm'
import type { User } from '@prisma/client'
import prisma from '@/lib/prisma'
import { checkAdmin } from '@/lib/checkAdmin'
import UserList from '@/components/UserList'
import { getServerSession } from 'next-auth'

import { authOptions } from '../api/auth/[...nextauth]/route'
export default async function Users() {
  const session = await getServerSession(authOptions)
  const currentUserEmail = session?.user?.email || "unknown"  
  const currentUser = session?.user || "unknown"
  
  await checkAdmin()
  // Fetch existing users to display
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: 'desc'
    }
  })

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* User Form */}
        <div>
          <UserForm  />
        </div>
         <div>
          {/* <UserList users={users} currentUserEmail={session?.user?.email}/> */}
          <UserList users={users} currentUserEmail={currentUserEmail}/>
        </div>
        
      </div>
    </div>
  )
}