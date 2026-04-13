import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClientService } from './apiClient';
import { NotificationItem } from '../../Models/notification.model';
 
export interface UnreadCountResponse {
  unreadCount: number;
}
 
@Injectable({ providedIn: 'root' })
export class NotificationApiService {
 
  private endpoint = 'Notification';
 
  constructor(private apiClient: ApiClientService) {}
 
  // Returns plain NotificationDto[] — no ApiResponse wrapper
  getMyNotifications(limit = 50): Observable<NotificationItem[]> {
    return this.apiClient.get<NotificationItem[]>(
      `${this.endpoint}?limit=${limit}`
    );
  }
 
  // Returns { unreadCount: number } — no ApiResponse wrapper
  getUnreadCount(): Observable<UnreadCountResponse> {
    return this.apiClient.get<UnreadCountResponse>(
      `${this.endpoint}/unread-count`
    );
  }
 
  // Returns 204 NoContent
  markAsRead(id: string): Observable<void> {
    return this.apiClient.patch<void>(
      `${this.endpoint}/${id}/read`, {}
    );
  }
 
  // Returns 204 NoContent
  markAllAsRead(): Observable<void> {
    return this.apiClient.patch<void>(
      `${this.endpoint}/read-all`, {}
    );
  }
 
  // Returns 204 NoContent
  deleteNotification(id: string): Observable<void> {
    return this.apiClient.delete<void>(
      `${this.endpoint}/${id}`
    );
  }
}