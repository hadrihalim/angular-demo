import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, of, tap, catchError, finalize, switchMap } from 'rxjs';
import { Router } from '@angular/router';
import { TabSyncService } from './tab-sync.service';

export type RememberMe = 'DAYS_7' | 'DAYS_30';

export interface UserInfoResponse {
  id: number;
  username: string;
  email: string;
  roles: string[];
  expiresAt?: number;        // ms epoch
  sessionId?: string | null; // UUID string from backend /me (optional)
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiBaseUrl;

  user: UserInfoResponse | null = null;
  loaded = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private tabSync: TabSyncService
  ) {}

  /**
   * Login and create a new session/device.
   * - rememberMe: 'DAYS_7' (default) or 'DAYS_30'
   * - deviceLabel: optional override; if not provided, auto-detect.
   */
  login(
    username: string,
    password: string,
    rememberMe: RememberMe = 'DAYS_7',
    deviceLabel?: string
  ) {
    const payload = {
      username,
      password,
      rememberMe,
      deviceLabel: deviceLabel ?? this.getDeviceLabel(),
    };

    return this.http
      .post<any>(`${this.base}/api/auth/signin`, payload, { withCredentials: true })
      .pipe(
        switchMap(() => this.me()),
        tap((u) => {
          this.user = u;
          this.tabSync.emit('REFRESHED');
        })
      );
  }

  refresh(): Observable<any> {
    return this.http.post(`${this.base}/api/auth/refresh`, {}, { withCredentials: true });
  }

  logout() {
    return this.http
      .post(`${this.base}/api/auth/signout`, {}, { withCredentials: true })
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.user = null;
          this.loaded = false;
          this.tabSync.emit('LOGOUT');
          this.router.navigateByUrl('/login');
        })
      );
  }

  me(): Observable<UserInfoResponse> {
    return this.http.get<UserInfoResponse>(`${this.base}/api/auth/me`, { withCredentials: true });
  }

  loadSession() {
    if (this.loaded) return;

    this.loaded = true;
    this.me().subscribe({
      next: (u) => (this.user = u),
      error: () => (this.user = null),
    });
  }

  hasRole(role: 'ROLE_USER' | 'ROLE_MODERATOR' | 'ROLE_ADMIN'): boolean {
    return !!this.user?.roles?.includes(role);
  }

  hasAnyRole(...roles: Array<'ROLE_USER' | 'ROLE_MODERATOR' | 'ROLE_ADMIN'>): boolean {
    return roles.some((r) => this.user?.roles?.includes(r));
  }

  isLoggedIn(): boolean {
    return !!this.user;
  }

  getExpiresInSeconds(): number | null {
    const expiresAt = this.user?.expiresAt;
    if (!expiresAt) return null;
    return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  }

  getExpiresInText(): string {
    const s = this.getExpiresInSeconds();
    if (s === null) return 'Unknown';
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}m ${r}s`;
  }

  refreshAndSyncMe(): Observable<any> {
    return this.refresh().pipe(
      switchMap(() => this.me()),
      tap((u) => {
        this.user = u;
        this.tabSync.emit('REFRESHED');
      })
    );
  }

  forceLocalLogout(): void {
    this.user = null;
    this.loaded = false;
    this.router.navigateByUrl('/login');
  }

  /**
   * Auto label: you cannot detect incognito reliably.
   * This just helps identify browser/device type.
   */
  private getDeviceLabel(): string {
    const ua = navigator.userAgent;

    const browser =
      ua.includes('Edg/') ? 'Edge' :
      ua.includes('Chrome/') ? 'Chrome' :
      ua.includes('Firefox/') ? 'Firefox' :
      ua.includes('Safari/') && !ua.includes('Chrome/') ? 'Safari' :
      'Browser';

    const isMobile = /Android|iPhone|iPad/i.test(ua);
    return `${browser} ${isMobile ? 'Mobile' : 'Desktop'}`;
  }
}
