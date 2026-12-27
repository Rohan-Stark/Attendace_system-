import { API_BASE, del, get, getToken, post } from '../lib/api-client';
import type { LoginResponse, UserMe } from '../types/api';

export function login(login_id: string, password: string): Promise<LoginResponse> {
  return post<LoginResponse>('/auth/login', { login_id, password });
}

export function getMe(): Promise<UserMe> {
  return get<UserMe>('/auth/me');
}

export function changePassword(current_password: string, new_password: string): Promise<{ message: string }> {
  return post<{ message: string }>('/auth/change-password', { current_password, new_password });
}

export function forgotPassword(login_id: string): Promise<{ message: string }> {
  return post<{ message: string }>('/auth/forgot-password', { login_id });
}

export function resetPassword(token: string, new_password: string): Promise<{ message: string }> {
  return post<{ message: string }>('/auth/reset-password', { token, new_password });
}

export function logout(): Promise<{ message: string }> {
  return post<{ message: string }>('/auth/logout');
}

export function uploadMyPhoto(file: Blob, filename = 'avatar.jpg'): Promise<{ message: string; has_photo: boolean }> {
  const formData = new FormData();
  formData.append('photo', file, filename);
  return post<{ message: string; has_photo: boolean }>('/auth/me/photo', formData);
}

export function deleteMyPhoto(): Promise<{ message: string; has_photo: boolean }> {
  return del<{ message: string; has_photo: boolean }>('/auth/me/photo');
}

export async function getMyPhotoBlob(): Promise<Blob | null> {
  const token = getToken();
  if (!token) return null;
  const response = await fetch(`${API_BASE}/auth/me/photo`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!response.ok) return null;
  return response.blob();
}
