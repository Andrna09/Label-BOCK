'use server';

import { getGoogleSheetsClient } from './gsheets';
import { unstable_noStore as noStore } from 'next/cache';

const USERS_RANGE = "'Users'!A:G";

export async function getUsers() {
  noStore();
  try {
    const { sheets, sheetId } = await getGoogleSheetsClient();
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: USERS_RANGE,
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return { success: true, data: [] };
    }

    // Skip header row (index 0)
    const users = rows.slice(1).map((row, index) => {
      let permissions = { print: true, history: false, settings: false };
      try {
        if (row[6]) permissions = JSON.parse(row[6]);
      } catch (e) {}

      return {
        _rowIndex: index + 2, // 1-based index + header offset
        id: row[0] || '',
        name: row[1] || '',
        username: row[2] || '',
        password: row[3] || '',
        role: row[4] || 'operator',
        status: row[5] || 'Aktif',
        permissions: permissions
      };
    }).filter(user => user.id); // Filter out empty rows

    return { success: true, data: users };
  } catch (error) {
    console.error("GSheets Fetch Users Error:", error);
    return { success: false, error: 'Gagal mengambil data akun dari Google Sheets.' };
  }
}

export async function saveUser(userData, isNew) {
  try {
    const { sheets, sheetId } = await getGoogleSheetsClient();
    
    const rowValues = [
      userData.id,
      userData.name,
      userData.username,
      userData.password,
      userData.role,
      userData.status,
      JSON.stringify(userData.permissions)
    ];

    if (isNew) {
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "'Users'!A:G",
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [rowValues]
        }
      });
    } else {
      if (!userData._rowIndex) throw new Error("Row index missing for update.");
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `'Users'!A${userData._rowIndex}:G${userData._rowIndex}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [rowValues]
        }
      });
    }

    return { success: true };
  } catch (error) {
    console.error("GSheets Save User Error:", error);
    return { success: false, error: 'Gagal menyimpan data akun ke Google Sheets.' };
  }
}

export async function deleteUser(rowIndex) {
  try {
    const { sheets, sheetId } = await getGoogleSheetsClient();
    
    // We clear the row instead of deleting dimension to avoid complex Sheet ID lookups
    await sheets.spreadsheets.values.clear({
      spreadsheetId: sheetId,
      range: `'Users'!A${rowIndex}:G${rowIndex}`
    });

    return { success: true };
  } catch (error) {
    console.error("GSheets Delete User Error:", error);
    return { success: false, error: 'Gagal menghapus data akun dari Google Sheets.' };
  }
}
