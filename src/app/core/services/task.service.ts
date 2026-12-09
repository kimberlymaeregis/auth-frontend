import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SaveTaskPayload, TaskItem } from './task.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/tasks`;

  getMyTasks() {
    return this.http.get<TaskItem[]>(this.baseUrl);
  }

  createTask(payload: SaveTaskPayload) {
    return this.http.post<TaskItem>(this.baseUrl, payload);
  }

  updateTask(id: number, payload: SaveTaskPayload) {
    return this.http.patch<TaskItem>(`${this.baseUrl}/${id}`, payload);
  }

  toggleStatus(id: number) {
    return this.http.patch<TaskItem>(`${this.baseUrl}/${id}/toggle`, {});
  }

  getAllTasksAdmin() {
    return this.http.get<TaskItem[]>(`${this.baseUrl}/admin/all`);
  }

  toggleDisableAdmin(id: number) {
    return this.http.patch<TaskItem>(`${this.baseUrl}/admin/${id}/toggle-disable`, {});
  }
}
