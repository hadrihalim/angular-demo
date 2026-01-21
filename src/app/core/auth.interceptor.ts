import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;

  // Emits true after refresh succeeded, or false if failed
  private refreshDone$ = new BehaviorSubject<boolean | null>(null);

  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Always send cookies
    const reqWithCreds = req.clone({ withCredentials: true });

    return next.handle(reqWithCreds).pipe(
      catchError((err: HttpErrorResponse) => {
        const isAuthEndpoint =
          req.url.includes('/api/auth/signin') ||
          req.url.includes('/api/auth/refresh') ||
          req.url.includes('/api/auth/signout') ||
          req.url.includes('/api/auth/me');

        // Only refresh for non-auth endpoints
        if (err.status !== 401 || isAuthEndpoint) {
          return throwError(() => err);
        }

        // If refresh already in progress, wait for it then retry (or fail)
        if (this.isRefreshing) {
          return this.refreshDone$.pipe(
            filter(v => v !== null),
            take(1),
            switchMap(success => {
              if (!success) {
                // refresh failed in another request => force logout here too
                this.auth.forceLocalLogout();
                return throwError(() => err);
              }
              return next.handle(reqWithCreds);
            })
          );
        }

        // Start refresh
        this.isRefreshing = true;
        this.refreshDone$.next(null);

        return this.auth.refreshAndSyncMe().pipe(
          switchMap(() => {
            this.isRefreshing = false;
            this.refreshDone$.next(true);
            return next.handle(reqWithCreds);
          }),
          catchError((refreshErr: any) => {
            this.isRefreshing = false;
            this.refreshDone$.next(false);

            // optional: you can trigger logout here
            // this.auth.logout().subscribe();

            return throwError(() => refreshErr);
          })
        );
      })
    );
  }
}
