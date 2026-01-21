import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { ToastService } from './toast.service';
import { AuthService } from './auth.service';

@Injectable()
export class ErrorToastInterceptor implements HttpInterceptor {
  constructor(private toast: ToastService, private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        const url = req.url || '';

        // Don’t spam toasts for auth endpoints
        const isAuthEndpoint =
          url.includes('/api/auth/signin') ||
          url.includes('/api/auth/refresh') ||
          url.includes('/api/auth/signout') ||
          url.includes('/api/auth/me');

        if (!isAuthEndpoint) {
          const msg = this.buildMessage(err);
          this.toast.show(msg, 'error');

          // Optional: if final 401 slips through, logout
          if (err.status === 401) {
            this.auth.logout().subscribe();
          }
        }

        return throwError(() => err);
      })
    );
  }

  private buildMessage(err: HttpErrorResponse): string {
    // Network / CORS / server down
    if (err.status === 0) return 'Cannot reach server. Check connection or CORS.';

    if (err.status === 401) return 'Session expired. Please login again.';
    if (err.status === 403) return 'Access denied. You do not have permission.';
    if (err.status === 404) return 'Not found (404).';
    if (err.status >= 500) return 'Server error. Please try again.';

    // Try extract backend message
    const e: any = err.error;
    if (typeof e === 'string' && e.trim()) return e;
    if (e?.message) return e.message;

    return `Request failed (Status ${err.status}).`;
  }
}
