'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

export default function ClientLayout({ children, userName = 'Admin' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const pathname = usePathname();

  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <div className="w-full min-h-screen print:min-h-0 bg-[#F4F5F7] flex flex-col">
      <Topbar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} userName={userName} />
      
      <div className="flex flex-1 pt-14 print:pt-0">
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <main 
          className={`flex-1 p-6 transition-all duration-300 print:ml-0 print:p-0 print:bg-white ${
            isSidebarOpen ? 'ml-[240px]' : 'ml-[60px]'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
