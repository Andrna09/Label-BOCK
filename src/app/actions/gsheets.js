'use server';

import { google } from 'googleapis';
import { getAppSettings } from './settings';
import { unstable_noStore as noStore } from 'next/cache';

const formatDate = (dateString) => {
  if (!dateString) return '';
  // Try to parse it
  const d = new Date(dateString);
  if (isNaN(d)) return dateString; // Return original if not a parsable date (e.g. 'EXP: 12-2028')
  
  const day = String(d.getDate()).padStart(2, '0');
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

function letterToIndex(letter) {
  if (!letter) return -1;
  const upper = letter.toUpperCase();
  let index = 0;
  for (let i = 0; i < upper.length; i++) {
    index = index * 26 + (upper.charCodeAt(i) - 64);
  }
  return index - 1;
}

export async function getGoogleSheetsClient() {
  const settings = await getAppSettings();

  if (!settings.sheetId || !settings.saEmail || !settings.saPrivateKey) {
    throw new Error('Konfigurasi Google Sheets belum lengkap (GSHEET_ID, SA_EMAIL, SA_PRIVATE_KEY di .env).');
  }

  const formattedPrivateKey = settings.saPrivateKey.replace(/\\n/g, '\n');

  const auth = new google.auth.JWT({
    email: settings.saEmail,
    key: formattedPrivateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });
  return { sheets, sheetId: settings.sheetId, settings };
}

export async function fetchShippingData(documentNumber) {
  noStore();
  try {
    const { sheets, sheetId, settings } = await getGoogleSheetsClient();

    // Fetch the entire sheet data
    // Assuming the tab name is in settings, otherwise fallback to standard syntax
    const range = settings.sheetTab ? `'${settings.sheetTab}'!A:Z` : 'A:Z';
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: range,
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      throw new Error('Data tidak ditemukan di Spreadsheet (Kosong).');
    }

    const mapping = settings.mapping || {};
    
    // Default fallback if mapping is not configured
    const docNoColIdx = letterToIndex(mapping['Document No.'] || 'B');
    
    // Find the row that matches the document number
    // We skip the first row (headers) usually, but we can just search all rows
    const matchedRow = rows.find(row => row[docNoColIdx] === documentNumber);

    if (!matchedRow) {
      throw new Error(`Data dengan Document Number ${documentNumber} tidak ditemukan.`);
    }

    // Map the row array into an object using the user's field mapping
    const mappedData = {
      document_number: matchedRow[docNoColIdx] || '',
      brand_name: matchedRow[letterToIndex(mapping['Brand Name'] || 'C')] || '',
      product_name: matchedRow[letterToIndex(mapping['Product Name'] || 'D')] || '',
      barcode: matchedRow[letterToIndex(mapping['Barcode (EAN)'] || 'E')] || '',
      batch_no: matchedRow[letterToIndex(mapping['Batch No.'] || 'F')] || '',
      exp_date: formatDate(matchedRow[letterToIndex(mapping['Expiration Date'] || 'G')]),
      quantity: matchedRow[letterToIndex(mapping['Quantity'] || 'H')] || '',
      qty_per_box: matchedRow[letterToIndex(mapping['Qty (Pcs) / Box'] || 'I')] || '',
      total_weight: matchedRow[letterToIndex(mapping['Total Weight'] || 'J')] || '',
      koli_text: matchedRow[letterToIndex(mapping['Total Box'] || 'K')] || matchedRow[letterToIndex(mapping['No. Koli (Box)'] || 'K')] || '',
      
      // Static/Default fields that might not be mapped dynamically
      company_header: 'SOCO',
      from: 'PT SOCIOLLA BELLA INDONESIA'
    };

    return { success: true, data: mappedData };

  } catch (error) {
    console.error("GSheets Fetch Error:", error);
    return { success: false, error: error.message };
  }
}

export async function fetchAllShippingData() {
  noStore();
  try {
    const { sheets, sheetId, settings } = await getGoogleSheetsClient();
    const range = settings.sheetTab ? `'${settings.sheetTab}'!A:Z` : 'A:Z';
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: range,
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) { // 1 is just the header
      return { success: true, data: [] };
    }

    const mapping = settings.mapping || {};
    const docNoColIdx = letterToIndex(mapping['Document No.'] || 'B');
    
    // Skip header row (index 0)
    const allData = rows.slice(1).map(row => {
      // If there's no document number, it might be an empty row
      if (!row[docNoColIdx]) return null;

      return {
        document_number: row[docNoColIdx] || '',
        brand_name: row[letterToIndex(mapping['Brand Name'] || 'C')] || '',
        product_name: row[letterToIndex(mapping['Product Name'] || 'D')] || '',
        barcode: row[letterToIndex(mapping['Barcode (EAN)'] || 'E')] || '',
        batch_no: row[letterToIndex(mapping['Batch No.'] || 'F')] || '',
        exp_date: formatDate(row[letterToIndex(mapping['Expiration Date'] || 'G')]),
        quantity: row[letterToIndex(mapping['Quantity'] || 'H')] || '0',
        qty_per_box: row[letterToIndex(mapping['Qty (Pcs) / Box'] || 'I')] || '',
        total_weight: row[letterToIndex(mapping['Total Weight'] || 'J')] || '',
        koli_text: row[letterToIndex(mapping['Total Box'] || 'K')] || row[letterToIndex(mapping['No. Koli (Box)'] || 'K')] || '',
        
        company_header: 'SOCO',
        from: row[letterToIndex(mapping['From'] || 'A')] || 'PT SOCIOLLA BELLA INDONESIA',
        
        // Use today's date as a mock for created_at if not available in sheet, 
        // since original dummy data had a created_at field
        created_at: new Date().toISOString()
      };
    }).filter(item => item !== null);

    return { success: true, data: allData };

  } catch (error) {
    console.error("GSheets Fetch All Error:", error);
    return { success: false, error: error.message };
  }
}

