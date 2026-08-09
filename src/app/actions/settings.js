'use server';
import { cookies } from 'next/headers';

export async function saveAppSettings(data) {
  const cookieStore = await cookies();
  
  // Save as a JSON string in a single cookie for simplicity
  cookieStore.set('gsheet_id', data.sheetId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 365 });
  cookieStore.set('gsheet_tab', data.sheetTab, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 365 });
  cookieStore.set('sa_email', data.saEmail, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 365 });
  cookieStore.set('sa_private_key', data.saPrivateKey, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 365 });
  
  // Save mapping as JSON string
  cookieStore.set('field_mapping', JSON.stringify(data.mapping), { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 365 });

  return { success: true };
}

export async function getAppSettings() {
  const cookieStore = await cookies();
  
  const mappingStr = cookieStore.get('field_mapping')?.value;
  let mapping = null;
  if (mappingStr) {
    try { mapping = JSON.parse(mappingStr); } catch (e) {}
  }

  return {
    // Read secure credentials from environment variables (Global Setup)
    sheetId: process.env.GSHEET_ID || '',
    sheetTab: process.env.GSHEET_TAB || 'ShippingData',
    saEmail: process.env.SA_EMAIL || '',
    saPrivateKey: process.env.SA_PRIVATE_KEY || '',
    
    // UI mapping is still loaded from cookies (or could be hardcoded as defaults)
    mapping: mapping
  };
}
