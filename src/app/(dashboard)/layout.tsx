import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-cream-200">
      <Sidebar />
      <div className="flex-1 lg:p-8 p-4 pt-20 lg:pt-8 overflow-x-hidden">
        <Header />
        {children}
      </div>
    </div>
  )
}
