'use client';
import { useState, useRef, useEffect } from 'react';
import { getAppSettings } from '@/app/actions/settings';

export default function InputDataPage() {
  const [activeMode, setActiveMode] = useState('excel'); // 'excel', 'gsheet'
  const [fileName, setFileName] = useState('');
  const [sheetId, setSheetId] = useState('Loading...');
  const fileInputRef = useRef(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const settings = await getAppSettings();
        setSheetId(settings.sheetId || 'Not Configured');
      } catch (e) {
        setSheetId('Not Configured');
      }
    }
    fetchSettings();
  }, []);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
      alert(`Berhasil memilih file: ${e.target.files[0].name}. (Ini baru simulasi UI)`);
    }
  };

  return (
    <div className="text-gray-800">
      <div className="w-full space-y-6">
        
        {/* Page Header */}
        <div className="flex justify-between items-end border-b border-gray-300 pb-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Data Integration</h1>
            <p className="text-sm text-gray-500 mt-1">Import and synchronize master label data</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-6 border-b border-gray-200 mb-6">
          <button 
            onClick={() => setActiveMode('excel')}
            className={`pb-3 text-sm font-medium transition-colors relative ${activeMode === 'excel' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Excel Import
            {activeMode === 'excel' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></span>}
          </button>
          <button 
            onClick={() => setActiveMode('gsheet')}
            className={`pb-3 text-sm font-medium transition-colors relative ${activeMode === 'gsheet' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Google Sheets Sync
            {activeMode === 'gsheet' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></span>}
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white border border-gray-300 rounded shadow-sm">
          
          {/* ============================================================== */}
          {/* MODE 2: IMPORT EXCEL */}
          {/* ============================================================== */}
          {activeMode === 'excel' && (
            <div className="p-8">
              <div className="w-full">
                <h2 className="text-lg font-medium text-gray-900 mb-1">Batch Upload via Excel</h2>
                <p className="text-sm text-gray-500 mb-6">Upload a structured Excel or CSV file to update the database. Ensure columns match the system schema.</p>
                
                <div 
                  onClick={handleFileClick}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-10 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-100/50 transition-colors cursor-pointer"
                >
                  <svg className="w-10 h-10 text-gray-400 mb-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="12" y1="18" x2="12" y2="12"/>
                    <line x1="9" y1="15" x2="12" y2="12"/>
                    <line x1="15" y1="15" x2="12" y2="12"/>
                  </svg>
                  
                  {fileName ? (
                    <div className="text-center">
                      <p className="text-sm font-medium text-green-600 mb-1">File Terpilih:</p>
                      <p className="text-sm text-gray-800 font-semibold">{fileName}</p>
                      <p className="text-xs text-gray-500 mt-4">Klik untuk mengganti file</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-gray-700">Drag and drop file here</p>
                      <p className="text-xs text-gray-500 mt-1 mb-4">or click to browse from your computer</p>
                      <button 
                        type="button"
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 pointer-events-none"
                      >
                        Select File
                      </button>
                    </>
                  )}

                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept=".xlsx, .xls, .csv" 
                    className="hidden" 
                  />
                </div>

                <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    Need the schema format?
                  </div>
                  <a href="/Template_Label_Gudang.csv" download className="text-sm text-blue-600 hover:text-blue-800 hover:underline">
                    Download Template (.csv)
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 3: GOOGLE SHEETS */}
          {/* ============================================================== */}
          {activeMode === 'gsheet' && (
            <div className="p-8">
              <div className="w-full">
                <div className="flex items-center gap-3 mb-1">
                  <div className="p-1.5 bg-[#0F9D58]/10 rounded">
                    <svg className="w-5 h-5 text-[#0F9D58]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M20.222 22H3.778C2.8 22 2 21.2 2 20.222V3.778C2 2.8 2.8 2 3.778 2h16.444C21.2 2 22 2.8 22 3.778v16.444C22 21.2 21.2 22 20.222 22ZM15 7H6v2h9V7Zm0 4H6v2h9v-2Zm0 4H6v2h9v-2Zm4-8h-2v10h2V7Z"/></svg>
                  </div>
                  <h2 className="text-lg font-medium text-gray-900">Google Sheets Integration</h2>
                </div>
                <p className="text-sm text-gray-500 mb-6 mt-2">Manage your master data directly via Google Sheets. Changes are synchronized automatically.</p>
                
                <div className="bg-gray-50 border border-gray-200 rounded p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Connected Document ID</p>
                      <p className="text-xs text-gray-500 mt-0.5">{sheetId}</p>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  </div>
                </div>

                <a href={`https://docs.google.com/spreadsheets/d/${sheetId}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  Open External Spreadsheet
                  <svg className="ml-2 -mr-0.5 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
                </a>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
