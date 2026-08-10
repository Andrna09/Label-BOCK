'use client';
import { useState, useMemo } from 'react';
import { fetchShippingData } from '../actions/gsheets';
import ShippingLabel from '@/components/ShippingLabel';

export default function ReprintLabelPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [skuSearch, setSkuSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setErrorMsg('');
    setSearchResults([]);
    setSelectedIds([]);
    setHasSearched(true);

    try {
      const res = await fetchShippingData(searchTerm.trim());
      if (res.success) {
        // The API returns a single mapped object representing the row for the document number.
        // We'll wrap it in an array to match the existing UI logic.
        const item = res.data;
        // Grouping logic (simplified since we only fetch one row for now, but keeping structure)
        const mappedItem = {
          ...item,
          id: `grp_${item.barcode || item.product_name}`,
          raw_qty: parseInt(item.quantity?.toString().replace(/\D/g, '') || '0', 10),
          max_per_koli: 0
        };
        mappedItem.quantity = mappedItem.raw_qty.toString();
        setSearchResults([mappedItem]);
      } else {
        setErrorMsg(res.error || 'Data tidak ditemukan.');
      }
    } catch (err) {
      setErrorMsg('Terjadi kesalahan koneksi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Filter the results further by SKU/Product Name (if they have multiple results later)
  const filteredResults = useMemo(() => {
    if (!skuSearch.trim()) return searchResults;
    const lowerSearch = skuSearch.toLowerCase();
    return searchResults.filter(item => 
      item.product_name?.toLowerCase().includes(lowerSearch) || 
      item.barcode?.toLowerCase().includes(lowerSearch)
    );
  }, [searchResults, skuSearch]);

  const handleClear = () => {
    setSearchTerm('');
    setSkuSearch('');
    setSelectedIds([]);
    setSearchResults([]);
    setErrorMsg('');
    setHasSearched(false);
  };

  const handlePrint = () => {
    if (selectedIds.length > 0) {
      setTimeout(() => {
        window.print();
      }, 100);
    } else {
      alert("Pilih minimal 1 produk untuk dicetak.");
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredResults.map(item => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const itemsToPrint = searchResults.filter(item => selectedIds.includes(item.id));

  return (
    <div className="text-gray-800">
      <div className="w-full space-y-6 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Print Label</h1>
        </div>

      <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
        <div className="bg-gray-50/50 border-b border-gray-200 px-6 py-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800">
            Document Number
          </h2>
        </div>

        <div className="p-6">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute -top-2 left-3 px-1 bg-white text-xs text-blue-600 font-medium z-10">
                No Document
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setHasSearched(false);
                }}
                onKeyDown={handleKeyDown}
                className="w-full px-4 py-3 border border-blue-500 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-transparent relative z-0"
                placeholder="Ketik/Scan kode lalu tekan Enter..."
              />
              {searchTerm && (
                <button 
                  onClick={handleClear}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10"
                >
                  ✕
                </button>
              )}
            </div>
            <button 
              onClick={handleSearch}
              disabled={isLoading || !searchTerm.trim()}
              className={`px-6 py-3 rounded text-white font-semibold flex items-center justify-center transition-colors ${isLoading || !searchTerm.trim() ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#6E56CF] hover:bg-[#5a44b0]'}`}
            >
              {isLoading ? 'Mencari...' : 'Cari Data'}
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 p-4 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">
              {errorMsg}
            </div>
          )}

          {searchResults.length > 0 && !isLoading && (
            <div className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              
              {/* Table */}
              <div className="border border-gray-200 rounded-sm overflow-hidden">
                <div className="bg-[#F3F1FA] border-b border-gray-200 px-4 py-3 flex flex-col sm:flex-row gap-4 justify-between sm:items-center text-sm font-medium text-[#6E56CF]">
                  <div className="flex items-center gap-4">
                    <span>{searchTerm}-1</span>
                    <span className="text-xs bg-white text-[#6E56CF] px-2 py-0.5 rounded-full border border-[#6E56CF]/20">
                      {selectedIds.length} terpilih
                    </span>
                  </div>

                  {/* SKU Search Bar & Print Button */}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <input 
                        type="text"
                        value={skuSearch}
                        onChange={(e) => setSkuSearch(e.target.value)}
                        placeholder="Cari SKU / EAN..."
                        className="w-full pl-8 pr-3 py-1.5 border border-[#6E56CF]/30 rounded-md text-sm text-gray-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#6E56CF] placeholder-gray-400"
                      />
                      <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>
                    
                    <button 
                      onClick={handlePrint} 
                      disabled={selectedIds.length === 0}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${selectedIds.length > 0 ? 'bg-[#6E56CF] text-white hover:bg-[#5a44b0]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                      title="Cetak yang dipilih"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>
                      <span className="hidden sm:inline">Print</span>
                    </button>
                  </div>
                </div>
                
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-gray-200 text-gray-700 bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 w-12 text-center">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-gray-300 text-[#6E56CF] focus:ring-[#6E56CF] cursor-pointer"
                          checked={filteredResults.length > 0 && selectedIds.length === filteredResults.length}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th className="px-4 py-3 font-semibold uppercase">Product Name</th>
                      <th className="px-4 py-3 font-semibold uppercase text-center">EAN</th>
                      <th className="px-4 py-3 font-semibold uppercase text-right w-32">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResults.length > 0 ? (
                      filteredResults.map((item, index) => (
                        <tr key={index} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/80 transition-colors">
                          <td className="px-4 py-4 text-center">
                            <input 
                              type="checkbox" 
                              className="w-4 h-4 rounded border-gray-300 text-[#6E56CF] focus:ring-[#6E56CF] cursor-pointer"
                              checked={selectedIds.includes(item.id)}
                              onChange={() => handleSelectRow(item.id)}
                            />
                          </td>
                          <td className="px-4 py-4 font-medium text-gray-800">
                            {item.product_name}
                          </td>
                          <td className="px-4 py-4 text-center text-gray-700">
                            {item.barcode}
                          </td>
                          <td className="px-4 py-4 text-right text-gray-700">
                            {item.quantity.toString().replace('EA', '')}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                          Tidak ada produk yang cocok dengan "{skuSearch}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}
          
          {/* Not Found State */}
          {hasSearched && !isLoading && searchResults.length === 0 && (
            <div className="mt-8 text-center py-8 text-gray-500">
              No label found for Document
               code: <strong>{searchTerm}</strong>
            </div>
          )}

        </div>
      </div>
      </div>

      {/* Hidden area strictly for printing */}
      {/* Hidden area strictly for printing */}
      <div id="print-area" className="hidden print:block w-full bg-white text-black">
        {(() => {
          // Pre-calculate all labels to render so we know which one is the last
          const allLabels = [];
          itemsToPrint.forEach((label) => {
            const totalQty = parseInt(label.quantity, 10) || 1;
            
            // Check if they provided Qty (Pcs) / Box
            const qtyPerBoxVal = parseInt(label.qty_per_box, 10);
            
            let koliCount = 1;
            let qtyPerKoli = totalQty;
            
            if (qtyPerBoxVal && !isNaN(qtyPerBoxVal) && qtyPerBoxVal > 0) {
              // Jika kolom Qty (Pcs) / Box terisi (misal 20)
              qtyPerKoli = qtyPerBoxVal;
              koliCount = Math.ceil(totalQty / qtyPerKoli);
            } else {
              // Jika kosong, kembali ke logika lama (ambil dari Total Box Kolom K)
              const sheetKoli = parseInt(label.koli_text, 10);
              if (sheetKoli && !isNaN(sheetKoli) && sheetKoli > 0) {
                koliCount = sheetKoli;
                qtyPerKoli = Math.ceil(totalQty / koliCount);
              }
            }
            
            let remainingQty = totalQty;
            
            for (let i = 1; i <= koliCount; i++) {
              const qtyForThisKoli = remainingQty > qtyPerKoli ? qtyPerKoli : remainingQty;
              remainingQty -= qtyForThisKoli;
              
              allLabels.push({
                key: `${label.id}-${i}`,
                data: {
                  ...label, 
                  quantity: qtyForThisKoli.toString(),
                  koli_text: `${i} of ${koliCount}`
                }
              });
            }
          });

          return allLabels.map((lbl, index) => (
            <div 
              key={lbl.key} 
              className={index === allLabels.length - 1 ? "" : "print:break-after-page"}
            >
              <ShippingLabel data={lbl.data} />
            </div>
          ));
        })()}
      </div>
    </div>
  );
}
