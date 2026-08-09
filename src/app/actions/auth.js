'use server'

import { cookies } from 'next/headers';
import { getUsers } from './users';

export async function login(formData) {
  const username = formData.get('username');
  const password = formData.get('password');
  
  try {
    const res = await getUsers();
    if (!res.success) {
      return { success: false, error: 'Koneksi ke database gagal. Pastikan pengaturan Google Sheets benar.' };
    }

    const users = res.data;
    const user = users.find(u => u.username === username && u.password === password && u.status === 'Aktif');

    if (user) {
      // Create a payload that includes role and permissions
      const payload = {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions
      };
      
      const dummyToken = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${Buffer.from(JSON.stringify(payload)).toString('base64')}.dummySignature`;
      
      const cookieStore = await cookies();
      
      // Set HTTP-Only Bearer Token
      cookieStore.set('auth_token', dummyToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
      });

      // Set Role Cookie (Accessible by Client Components)
      cookieStore.set('user_role', user.role, {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24,
        path: '/',
      });
      
      // Set Name Cookie (Accessible by Client Components)
      cookieStore.set('user_name', user.name || 'User', {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24,
        path: '/',
      });
      
      return { success: true };
    } else {
      return { success: false, error: 'Username atau Password salah, atau akun tidak aktif!' };
    }
  } catch (err) {
    console.error("Login Error:", err);
    return { success: false, error: 'Terjadi kesalahan sistem saat otentikasi.' };
  }
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
  cookieStore.delete('user_role');
  cookieStore.delete('user_name');
  return { success: true };
}
