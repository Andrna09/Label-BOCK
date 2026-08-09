'use client';
import { useState, useEffect } from 'react';
import { saveAppSettings } from '../actions/settings';
import { getUsers, saveUser as saveUserAction, deleteUser as deleteUserAction } from '../actions/users';

export default function SetelanPage() {
  const [activeTab, setActiveTab] = useState('app');
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  // --- CRUD State untuk Role Management ---
  const [users, setUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  
  useEffect(() => {
    if (activeTab === 'role') {
      loadUsers();
    }
  }, [activeTab]);

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    const res = await getUsers();
    if (res.success) {
      setUsers(res.data);
    } else {
      alert(res.error);
    }
    setIsLoadingUsers(false);
  };
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  // State form modal
  const [formData, setFormData] = useState({
    name: '', username: '', role: 'operator', status: 'Aktif',
    permissions: { print: true, history: false, settings: false }
  });

  const handleSaveApp = async () => {
    try {
      // Sensitive credentials are now read from process.env on the server.
      // We only save the UI mappings to the cookies.
      
      const mapping = {
        'Document No.': document.getElementById('map_docNo')?.value || 'B',
        'Brand Name': document.getElementById('map_brand')?.value || 'C',
        'Product Name': document.getElementById('map_product')?.value || 'D',
        'Barcode (EAN)': document.getElementById('map_barcode')?.value || 'E',
        'Batch No.': document.getElementById('map_batch')?.value || 'F',
        'Expiration Date': document.getElementById('map_exp')?.value || 'G',
        'Quantity': document.getElementById('map_qty')?.value || 'H',
        'Total Weight': document.getElementById('map_weight')?.value || 'J',
        'No. Koli (Box)': document.getElementById('map_koli')?.value || 'K'
      };

      await saveAppSettings({
        mapping: mapping
      });

      alert('Koneksi Database & Seluruh Setelan Aplikasi Berhasil Disimpan!');
    } catch (err) {
      alert('Gagal menyimpan setelan.');
    }
  };

  // --- Fungsi CRUD ---
  const openAddModal = () => {
    setFormData({
      name: '', username: '', role: 'operator', status: 'Aktif',
      permissions: { print: true, history: false, settings: false }
    });
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setFormData({ ...user });
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const saveUser = async () => {
    if (!formData.name || !formData.username || !formData.password) {
      alert('Nama, Username, dan Password harus diisi!');
      return;
    }

    const isNew = !editingUser;
    const userData = { ...formData, id: editingUser ? editingUser.id : Date.now().toString() };
    if (editingUser) userData._rowIndex = editingUser._rowIndex;

    const res = await saveUserAction(userData, isNew);
    if (res.success) {
      await loadUsers();
      setIsModalOpen(false);
    } else {
      alert(res.error);
    }
  };

  const deleteUser = async () => {
    // Basic protection against deleting the main admin
    if (editingUser.username === 'admin') {
      alert('Akun Super Admin default tidak bisa dihapus!');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus akun ${editingUser.name}?`)) {
      const res = await deleteUserAction(editingUser._rowIndex);
      if (res.success) {
        await loadUsers();
        setIsModalOpen(false);
      } else {
        alert(res.error);
      }
    }
  };

  const handlePermissionToggle = (key) => {
    setFormData({
      ...formData,
      permissions: { ...formData.permissions, [key]: !formData.permissions[key] }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 relative">
      
      {/* STICKY HEADER & TAB NAVIGATION */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 pt-6 sticky top-[60px] z-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Setelan Sistem Terpadu</h1>
            <p className="text-gray-500 text-sm mt-1">Konfigurasi operasional tingkat lanjut dan keamanan.</p>
          </div>
          {activeTab === 'app' && (
            <button 
              onClick={handleSaveApp}
              className="px-6 py-2.5 bg-[#7b61ff] text-white rounded-lg hover:bg-[#6852d9] transition-all shadow-sm font-semibold focus:ring-4 focus:ring-[#7b61ff]/20 flex items-center gap-2"
            >
              <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              Simpan Perubahan
            </button>
          )}
        </div>

        <div className="flex gap-8 mt-2 border-b border-gray-100">
          <button 
            onClick={() => setActiveTab('app')}
            className={`pb-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 ${activeTab === 'app' ? 'border-[#7b61ff] text-[#7b61ff]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Pengaturan Aplikasi (WMS)
          </button>
          <button 
            onClick={() => setActiveTab('role')}
            className={`pb-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 ${activeTab === 'role' ? 'border-[#7b61ff] text-[#7b61ff]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Manajemen Peran & Keamanan
          </button>
        </div>
      </div>

      {/* ======================= TAB 1: APP SETTINGS ======================= */}
      {activeTab === 'app' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 fade-in">
          {/* COL 1 */}
          <div className="space-y-6">
            {/* Profil Perusahaan */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/></svg>
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Profil & Identitas</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Perusahaan (Header)</label>
                  <input type="text" defaultValue="SOCO" className="w-full px-4 py-2 bg-gray-50/50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] transition-all text-sm"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Alamat Pengirim (FROM Default)</label>
                  <input type="text" defaultValue="PT SOCIOLLA BELLA INDONESIA" className="w-full px-4 py-2 bg-gray-50/50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] transition-all text-sm"/>
                </div>
              </div>
            </div>

            {/* Hardware & Format */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
                  <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Perangkat Keras & Format</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Printer Default</label>
                  <div className="flex gap-2">
                    <select className="flex-1 px-4 py-2 bg-gray-50/50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] text-sm appearance-none cursor-pointer">
                      <option>Zebra ZD420 (Thermal)</option>
                      <option>Epson TM-T82</option>
                    </select>
                    <button onClick={() => { alert('Mengirim perintah Test Print ke Printer...'); setTimeout(() => window.print(), 500); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold transition-colors border border-gray-200">Test Print</button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Tampilan & Suara */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
                  <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Tampilan & Suara</h2>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div>
                  <div className="font-semibold text-gray-900 text-sm">Mode Gelap (Dark Mode)</div>
                </div>
                <button onClick={() => setIsDarkTheme(!isDarkTheme)} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/50 ${isDarkTheme ? 'bg-[#7b61ff]' : 'bg-gray-300'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${isDarkTheme ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* COL 2 */}
          <div className="space-y-6">
            
            {/* Database & API Connection */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-600">
                    <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Koneksi Database & API</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold text-emerald-600">Terhubung</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-3 bg-yellow-50 text-yellow-800 text-xs border border-yellow-200 rounded-md mb-4">
                  <strong>Pengaturan Global:</strong> Kredensial Database saat ini diatur secara terpusat melalui Environment Variables (Vercel). Kolom di bawah ini bersifat <i>Read-Only</i> dan disembunyikan demi keamanan.
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded bg-green-100 flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                  </div>
                  <span className="font-semibold text-gray-800 text-sm">Google Spreadsheet Terpusat</span>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Google Spreadsheet ID</label>
                  <input id="input_gsheet_id" type="password" disabled value="••••••••••••••••••••••••••••••••••••" className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm font-mono text-gray-500 cursor-not-allowed"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Sheet (Tab)</label>
                  <input id="input_gsheet_tab" type="text" disabled value="ShippingData" className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm font-mono text-gray-500 cursor-not-allowed"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Service Account Email</label>
                  <input id="input_sa_email" type="password" disabled value="••••••••••••••••••••••••••••••••••••••••••••••••" className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm font-mono text-gray-500 cursor-not-allowed"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Private Key</label>
                  <textarea id="input_sa_private_key" rows="2" disabled value="-----BEGIN PRIVATE KEY-----&#10;••••••••••••••••••••••••&#10;-----END PRIVATE KEY-----" className="w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-xs font-mono text-gray-500 resize-none cursor-not-allowed"></textarea>
                </div>
              </div>
            </div>

            {/* WMS Architecture & Caching */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Performa & Caching (WMS Logic)</h2>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Interval Sync</label>
                  <select className="w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm appearance-none">
                    <option>Tiap 15 Menit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Batas Maks Tarikan</label>
                  <select className="w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm appearance-none">
                    <option>1000 Resi Terbaru</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Spreadsheet Field Mapping */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#7b61ff]/10 flex items-center justify-center text-[#7b61ff]">
                    <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 14h6"/><path d="M9 10h6"/><path d="M9 18h6"/></svg>
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Pemetaan Kolom Spreadsheet</h2>
                </div>
                <div className="text-xs text-green-600 bg-green-50 border border-green-100 px-2 py-1 rounded font-bold uppercase">G-SHEETS MODE</div>
              </div>
              <div className="space-y-3">
                <p className="text-xs text-gray-500 mb-2">Tentukan dari kolom mana (A, B, C...) data resi ini harus dibaca.</p>
                
                {[
                  { label: "Document No.", val: "B", id: "map_docNo" },
                  { label: "Brand Name", val: "C", id: "map_brand" },
                  { label: "Product Name", val: "D", id: "map_product" },
                  { label: "Barcode (EAN)", val: "E", id: "map_barcode" },
                  { label: "Batch No.", val: "F", id: "map_batch" },
                  { label: "Expiration Date", val: "G", id: "map_exp" },
                  { label: "Quantity", val: "H", id: "map_qty" },
                  { label: "Total Weight", val: "J", id: "map_weight" },
                  { label: "No. Koli (Box)", val: "K", id: "map_koli" }
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="w-1/2 sm:w-1/3 text-xs font-semibold text-gray-700">{item.label}</div>
                    <div className="w-1/2 sm:w-2/3 flex items-center gap-2">
                      <span className="text-gray-400">Kolom</span>
                      <input id={item.id} type="text" defaultValue={item.val} className="w-full px-3 py-1.5 bg-gray-50/50 border border-gray-200 rounded focus:outline-none focus:border-[#7b61ff] font-mono font-bold text-sm text-gray-700 text-center uppercase max-w-[60px]"/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================= TAB 2: ROLE & SECURITY ======================= */}
      {activeTab === 'role' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 fade-in">
          
          {/* USER TABLE (CRUD) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 transition-all hover:shadow-md">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Daftar Akun (Role CRUD)</h2>
                    <p className="text-sm text-gray-500">Kelola karyawan dan atur hak aksesnya secara detail (Granular).</p>
                  </div>
                </div>
                <button 
                  onClick={openAddModal}
                  className="text-sm bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-semibold hover:bg-indigo-100 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Tambah Akun
                </button>
              </div>
              
              <div className="overflow-x-auto border border-gray-100 rounded-xl">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50/80 border-b border-gray-100">
                    <tr>
                      <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Karyawan</th>
                      <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Jabatan</th>
                      <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Status</th>
                      <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 bg-white">
                    {isLoadingUsers ? (
                      <tr><td colSpan="4" className="text-center py-6 text-gray-500 animate-pulse">Memuat data dari Google Sheets...</td></tr>
                    ) : users.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-gray-900">{user.name}</div>
                          <div className="text-gray-500 font-mono text-xs">{user.username}</div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold uppercase ${user.role === 'admin' ? 'bg-[#7b61ff]/10 text-[#7b61ff]' : 'bg-blue-100 text-blue-700'}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`flex items-center gap-1 text-xs font-medium ${user.status === 'Aktif' ? 'text-emerald-600' : 'text-red-600'}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'Aktif' ? 'bg-emerald-500' : 'bg-red-500'}`}></div> {user.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button 
                            onClick={() => openEditModal(user)}
                            className="text-[#7b61ff] hover:text-[#5a44cc] font-semibold text-xs border border-[#7b61ff]/30 px-3 py-1.5 rounded bg-white hover:bg-[#7b61ff]/5 transition-colors"
                          >
                            Edit Akses
                          </button>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr><td colSpan="4" className="text-center py-6 text-gray-500">Belum ada karyawan terdaftar.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ACTIVE SESSIONS */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4 transition-all hover:shadow-md">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                  <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Perangkat Aktif</h2>
              </div>
              <div className="space-y-3">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-gray-900">Gandi (Saat ini)</div>
                    <div className="text-[10px] text-gray-500">Windows 11 • Chrome</div>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ======================= MODAL CRUD ROLE ======================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900">{editingUser ? 'Edit Hak Akses' : 'Tambah Akun Karyawan'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            
            <div className="p-6 space-y-5 flex-1 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Lengkap</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] transition-colors" placeholder="Cth: Budi Santoso"/>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Username</label>
                    <input type="text" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} disabled={editingUser && editingUser.username === 'admin'} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] disabled:bg-gray-100 disabled:text-gray-500 font-mono text-sm"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Jabatan</label>
                    <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} disabled={editingUser && editingUser.username === 'admin'} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] bg-white cursor-pointer disabled:bg-gray-100 disabled:text-gray-500">
                      <option value="admin">Admin</option>
                      <option value="operator">Operator</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Kata Sandi</label>
                  <input type="password" value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7b61ff]/30 focus:border-[#7b61ff] transition-colors" placeholder="Ketik sandi..."/>
                  {editingUser && <p className="text-[10px] text-gray-500 mt-1">Kosongkan jika tidak ingin mengganti kata sandi (di Google Sheet tetap aman tersimpan).</p>}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#7b61ff]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Kendali Fitur Granular (Khusus user ini)
                </h3>
                <div className="space-y-3">
                  {/* Toggle Print */}
                  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50/50">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">Boleh Cetak Label</div>
                      <div className="text-xs text-gray-500">Akses menu Print Label.</div>
                    </div>
                    <button onClick={() => handlePermissionToggle('print')} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/50 ${formData.permissions.print ? 'bg-[#7b61ff]' : 'bg-gray-300'}`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${formData.permissions.print ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {/* Toggle History */}
                  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50/50">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">Boleh Lihat Riwayat (History)</div>
                      <div className="text-xs text-gray-500">Melihat data cetak lama orang lain.</div>
                    </div>
                    <button onClick={() => handlePermissionToggle('history')} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/50 ${formData.permissions.history ? 'bg-[#7b61ff]' : 'bg-gray-300'}`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${formData.permissions.history ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  {/* Toggle Settings */}
                  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50/50">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">Boleh Ubah Setelan (Settings)</div>
                      <div className="text-xs text-gray-500">Membuka layar pengaturan sistem ini.</div>
                    </div>
                    <button onClick={() => handlePermissionToggle('settings')} disabled={editingUser && editingUser.id === 1} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[#7b61ff]/50 ${formData.permissions.settings ? 'bg-[#7b61ff]' : 'bg-gray-300'} disabled:opacity-50`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${formData.permissions.settings ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
              {editingUser && editingUser.username !== 'admin' ? (
                <button onClick={deleteUser} className="text-red-600 hover:text-red-800 font-semibold text-sm hover:underline">Hapus Akun</button>
              ) : (
                <div></div> // Empty spacer if no delete button
              )}
              <div className="flex gap-3">
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-semibold text-sm transition-colors">Batal</button>
                <button onClick={saveUser} className="px-5 py-2 bg-[#7b61ff] text-white rounded-lg hover:bg-[#6852d9] font-semibold text-sm shadow-sm transition-colors">Simpan Data</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Basic CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        .fade-in { animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}} />
    </div>
  );
}
