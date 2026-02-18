import React from 'react'
import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from '../components/Header'

const AppLayout = () => {
  return (
    <div className="bg-white overflow-x-hidden">
      <Header />
      <main className='min-h-screen pt-16'>
        <Toaster position="bottom-right" />
        <Outlet/>
      </main>
    </div>
  )
}

export default AppLayout
