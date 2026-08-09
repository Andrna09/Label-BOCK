'use client';
import React, { useState, useEffect } from 'react';
import { fetchAllShippingData } from '@/app/actions/gsheets';

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const d = new Date(dateString);
  if (isNaN(d)) return dateString;
  const day = String(d.getDate()).padStart(2, '0');
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

export default function RiwayatPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDoc, setFilterDoc] = useState('');
  const [filterBarcode, setFilterBarcode] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedDoc, setExpandedDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [realData, setRealData] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  
  const itemsPerPage = 10;

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const res = await fetchAllShippingData();
      if (res.success) {
        setRealData(res.data);
      } else {
        setErrorMsg(res.error || 'Failed to load history.');
      }
      setIsLoading(false);
    }
    loadData();
  }, []);

  // Group data by document_number
  const groupedData = Object.values(realData.reduce((acc, curr) => {
    const ref = curr.document_number || 'UNKNOWN-DOC';
    if (!acc[ref]) {
      acc[ref] = {
        document_number: ref,
        from: curr.from,
        brand_name: curr.brand_name,
        created_at: curr.created_at,
        total_items: 0,
        total_qty: 0,
        items: []
      };
    }
    acc[ref].total_items += 1;
    acc[ref].total_qty += parseInt(curr.quantity || '0', 10);
    acc[ref].items.push(curr);
    
    return acc;
  }, {}));

  const filteredData = groupedData.filter(doc => {
    // Check Document Number (from Sidebar)
    const matchesDoc = filterDoc === '' || doc.document_number.toLowerCase().includes(filterDoc.toLowerCase());
    
    // Check Barcode/SKU (from Sidebar)
    const matchesBarcode = filterBarcode === '' || doc.items.some(item => 
      item.barcode && item.barcode.toLowerCase().includes(filterBarcode.toLowerCase())
    );
      
    // Check Date Range
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const docDate = new Date(doc.created_at);
      docDate.setHours(0, 0, 0, 0); // Normalize time
      
      if (dateFrom) {
        const from = new Date(dateFrom);
        from.setHours(0, 0, 0, 0);
        if (docDate < from) matchesDate = false;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(0, 0, 0, 0);
        if (docDate > to) matchesDate = false;
      }
    }
    
    return matchesDoc && matchesBarcode && matchesDate;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleExpand = (docRef) => {
    setExpandedDoc(expandedDoc === docRef ? null : docRef);
  };

  const handleReset = () => {
    setFilterDoc('');
    setFilterBarcode('');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  const handleExport = () => {
    const headers = ['Origin', 'Document Number', 'Brand', 'Date', 'Total Items', 'Total Qty'];
    const rows = filteredData.map(doc => [
      `"${doc.from || ''}"`,
      `"${doc.document_number}"`,
      `"${doc.brand_name || '-'}"`,
      `"${doc.created_at ? formatDate(doc.created_at) : ''}"`,
      doc.total_items,
      doc.total_qty
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'history_export.csv';
    link.click();
  };

  return (
    <div className="text-gray-800">
      <div className="w-full space-y-6">
        
        {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">History Log</h1>
        </div>
      </div>

      <div className="space-y-4">
        
        {/* TOP FILTER BOX */}
        <div className="bg-white border border-gray-200 rounded shadow-sm">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center gap-2">
            <svg className="w-4 h-4 text-[#7b61ff]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <h2 className="text-sm font-semibold text-[#7b61ff]">Filter</h2>
          </div>
          
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="space-y-1">
                <input 
                  type="text" 
                  placeholder="Task Number / Reference" 
                  className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#7b61ff] focus:ring-1 focus:ring-[#7b61ff]"
                  value={filterDoc}
                  onChange={(e) => setFilterDoc(e.target.value)}
                />
              </div>
              
              <div className="space-y-1">
                <input 
                  type="text" 
                  placeholder="SKU / Barcode" 
                  className="w-full px-3 py-2 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#7b61ff] focus:ring-1 focus:ring-[#7b61ff]"
                  value={filterBarcode}
                  onChange={(e) => setFilterBarcode(e.target.value)}
                />
              </div>
              
              <div className="flex items-center gap-2">
                <input 
                  type="date" 
                  className="w-1/2 px-2 py-2 border border-gray-300 rounded-sm text-xs text-gray-600 focus:outline-none focus:border-[#7b61ff]" 
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                />
                <input 
                  type="date" 
                  className="w-1/2 px-2 py-2 border border-gray-300 rounded-sm text-xs text-gray-600 focus:outline-none focus:border-[#7b61ff]" 
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                />
              </div>

            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between border-t border-gray-100 pt-4">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleExport}
                  className="px-6 py-2 bg-[#7b61ff] hover:bg-[#6852d9] text-white text-xs font-semibold rounded-sm uppercase tracking-wider shadow-sm transition-colors"
                >
                  Export CSV
                </button>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleReset}
                  className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-sm uppercase tracking-wider transition-colors"
                >
                  Reset
                </button>
                <button 
                  className="px-6 py-2 bg-[#7b61ff] hover:bg-[#6852d9] text-white text-xs font-semibold rounded-sm uppercase tracking-wider shadow-sm transition-colors"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-sm text-sm">
            {errorMsg}
          </div>
        )}

        {/* BOTTOM TABLE AREA */}
        <div className="bg-white border border-gray-200 rounded shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center text-gray-500 flex justify-center items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-[#7b61ff]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Membaca data dari Google Sheets...
            </div>
          ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="border-b border-gray-200 bg-gray-50/50">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs w-10"></th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs">Origin</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs">Document Number</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs">Brand</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs">Date</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs text-center">Total Items</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs text-right">Total Qty</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-xs text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedData.map((doc, index) => (
                  <React.Fragment key={doc.document_number}>
                    <tr 
                      className={`hover:bg-blue-50/20 transition-colors ${expandedDoc === doc.document_number ? 'bg-blue-50/10' : ''}`}
                    >
                      <td className="px-4 py-3 text-gray-400 text-center">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{doc.from}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{doc.document_number}</td>
                      <td className="px-4 py-3 text-gray-800 font-medium">{doc.brand_name || '-'}</td>
                      <td className="px-4 py-3 text-gray-600">{doc.created_at ? formatDate(doc.created_at) : '-'}</td>
                      <td className="px-4 py-3 text-gray-900 font-medium text-center">{doc.total_items} SKU</td>
                      <td className="px-4 py-3 text-gray-900 font-bold text-right">{doc.total_qty}</td>
                      <td className="px-4 py-3 bg-yellow-50/30 border-l border-gray-100">
                        <div className="flex items-center justify-center gap-4">
                          <button 
                            onClick={() => toggleExpand(doc.document_number)}
                            className="text-[#7b61ff] hover:text-[#5a44b0] text-[11px] font-bold uppercase tracking-wide flex items-center gap-1 transition-colors"
                          >
                            {expandedDoc === doc.document_number ? 'HIDE' : 'SHOW'}
                          </button>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Expanded Detail Row */}
                    {expandedDoc === doc.document_number && (
                      <tr>
                        <td colSpan="9" className="p-0 bg-gray-50 border-b border-gray-200">
                          <div className="px-10 py-4 shadow-inner">
                            <table className="w-full text-left text-sm bg-white border border-gray-200 rounded-sm shadow-sm">
                              <thead className="bg-gray-100 border-b border-gray-200">
                                <tr>
                                  <th className="px-4 py-2 font-semibold text-gray-700 text-xs">Brand</th>
                                  <th className="px-4 py-2 font-semibold text-gray-700 text-xs">Product Name</th>
                                  <th className="px-4 py-2 font-semibold text-gray-700 text-xs">Barcode</th>
                                  <th className="px-4 py-2 font-semibold text-gray-700 text-xs">Batch</th>
                                  <th className="px-4 py-2 font-semibold text-gray-700 text-xs text-right">Qty</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {doc.items.map((item, idx) => (
                                  <tr key={idx} className="hover:bg-gray-50">
                                    <td className="px-4 py-2 text-gray-700">{item.brand_name || '-'}</td>
                                    <td className="px-4 py-2 text-gray-900">{item.product_name}</td>
                                    <td className="px-4 py-2 text-gray-600 font-mono text-xs">{item.barcode || '-'}</td>
                                    <td className="px-4 py-2 text-gray-600">{item.batch_no || '-'}</td>
                                    <td className="px-4 py-2 text-gray-900 font-medium text-right">{item.quantity}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan="9" className="px-4 py-8 text-center text-gray-500">
                      Tidak ada riwayat ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="bg-gray-50 border-t border-gray-200 px-4 py-3 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Showing {filteredData.length > 0 ? ((currentPage - 1) * itemsPerPage) + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} entries
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 bg-white text-gray-600 text-xs rounded-sm hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
              >
                Previous
              </button>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-3 py-1 border border-gray-300 bg-white text-gray-600 text-xs rounded-sm hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
