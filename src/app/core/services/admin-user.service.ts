// admin-user.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type UserRole = 'User' | 'Admin';

export interface AdminUserItem {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  age?: number | null;
  createdAt: string;
}

export interface CreateAdminUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  age?: number | null;
}

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3001/api/admin/users'; // match your AuthService host/port

  getUsers() {
    return this.http.get<AdminUserItem[]>(this.baseUrl);
  }

  createUser(payload: CreateAdminUserPayload) {
    return this.http.post<AdminUserItem>(this.baseUrl, payload);
  }

  updateRole(id: number, role: UserRole) {
    return this.http.patch<AdminUserItem>(`${this.baseUrl}/${id}/role`, { role });
  }

  toggleActive(id: number) {
    return this.http.patch<AdminUserItem>(`${this.baseUrl}/${id}/toggle-active`, {});
  }
}
