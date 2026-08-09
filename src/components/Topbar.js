'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { logout } from '@/app/actions/auth';

export default function Topbar({ isSidebarOpen, setIsSidebarOpen, userName = 'Admin' }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push('/login');
    router.refresh();
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4 print:hidden">
      {/* LEFT: Toggle & Logo */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1 hover:bg-gray-100 rounded text-gray-500 transition-colors"
        >
          <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
        <div className="flex items-center gap-2">
          {/* SOCO Label Logo */}
          <div className="w-8 h-8 bg-indigo-600 rounded-md flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          </div>
          <span className="text-[17px] font-bold text-gray-900 tracking-tight">SOCO Label</span>
        </div>
      </div>

      {/* RIGHT: Profile */}
      <div className="flex items-center gap-4" ref={dropdownRef}>
        <div className="relative">
          <div 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-gray-900 font-bold text-xs cursor-pointer ring-2 ring-transparent hover:ring-gray-200 transition-all select-none uppercase"
          >
            {userName.substring(0, 2)}
          </div>
          
          {/* Dropdown Menu */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-[320px] bg-white rounded shadow-lg border border-gray-200 animate-in slide-in-from-top-2 fade-in duration-200 z-50">
              
              {/* Header Section */}
              <div className="p-5 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#FFC107] flex items-center justify-center text-gray-900 font-bold text-lg shrink-0 uppercase">
                    {userName.substring(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-800">Welcome back, <strong>{userName}</strong></p>
                  </div>
                </div>
                
                {/* Dark Mode Toggle */}
                <div className="mt-4 flex items-center gap-3 pl-16">
                  <span className="text-sm text-gray-800 font-medium">Dark Mode</span>
                  {/* Toggle Switch */}
                  <div 
                    onClick={() => alert('Fitur Dark Mode segera hadir!')}
                    className="relative inline-flex h-5 w-9 items-center rounded-full bg-gray-400 cursor-pointer"
                  >
                    <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow translate-x-0.5" />
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200"></div>
              
              {/* Menu Items */}
              <div className="py-2">
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-5 py-3 text-sm text-gray-800 font-medium hover:bg-gray-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
