import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface ActiveUserSessionInfo {
  userId: number;
  username: string;
  email: string;
  sessionId: string;
  lastUsedAt: string;   // Instant -> ISO string
  expiresAt: string;    // Instant -> ISO string
  rememberDays: number;
  deviceLabel?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminSessionService {
  private base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  listActiveUsers(): Observable<ActiveUserSessionInfo[]> {
    return this.http.get<ActiveUserSessionInfo[]>(
      `${this.base}/api/auth/admin/active-users`,
      { withCredentials: true }
    );
  }

  revokeUser(userId: number): Observable<any> {
    return this.http.post(
      `${this.base}/api/auth/admin/revoke-user/${userId}`,
      {},
      { withCredentials: true }
    );
  }
}
