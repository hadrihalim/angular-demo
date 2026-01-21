import { Injectable } from '@angular/core';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SessionManagerService {
  private sub?: Subscription;

  // Popup threshold (seconds)
  private readonly popupThresholdSec = 50;

  // Silent refresh threshold (seconds)
  private readonly silentRefreshThresholdSec = 90;

  // How often we update countdown and check thresholds
  private readonly tickEveryMs = 1000;

  // Prevent refresh spam
  private lastRefreshAt = 0;
  private readonly refreshCooldownMs = 60_000;

  // activity tracking
  private lastActivityAt = Date.now();
  private readonly activeWindowMs = 2 * 60_000;

  private refreshing = false;
  private warnedForThisToken = false;

  // UI state
  private _show$ = new BehaviorSubject<boolean>(false);
  show$ = this._show$.asObservable();

  // Remaining seconds shown in popup
  private _secondsLeft$ = new BehaviorSubject<number>(0);
  secondsLeft$ = this._secondsLeft$.asObservable();

  constructor(private auth: AuthService) {}

  markActivity(): void {
    this.lastActivityAt = Date.now();
  }

  private recentlyActive(): boolean {
    return Date.now() - this.lastActivityAt < this.activeWindowMs;
  }

  start(): void {
    if (this.sub) return;

    this.sub = timer(0, this.tickEveryMs).subscribe(() => {
      const sec = this.auth.getExpiresInSeconds();

      // Not logged in or unknown expiry
      if (sec === null) {
        this.resetUiState();
        return;
      }

      this._secondsLeft$.next(sec);

      // Token got refreshed (expiry jumped up)
      if (sec > this.silentRefreshThresholdSec) {
        this.warnedForThisToken = false;
        this._show$.next(false);
      }

      // Silent refresh (before popup), only if close to expiry
      this.maybeSilentRefresh(sec);

      // Show warning popup
      if (sec <= this.popupThresholdSec && sec > 0 && !this.warnedForThisToken) {
        this.warnedForThisToken = true;
        this._show$.next(true);
      }

      // Auto logout if expired
      if (sec <= 0 && this.auth.isLoggedIn()) {
        this._show$.next(false);
        this.auth.logout().subscribe();
      }
    });
  }

  stop(): void {
    this.sub?.unsubscribe();
    this.sub = undefined;
    this.resetUiState();
  }

  closePopup(): void {
    this._show$.next(false);
  }

  staySignedIn(): void {
    // Manual refresh triggered by user
    this.refreshing = true;

    this.auth.refreshAndSyncMe().subscribe({
      next: () => {
        this.refreshing = false;
        this._show$.next(false);
        this.warnedForThisToken = false;
      },
      error: () => {
        this.refreshing = false;
        this._show$.next(false);
        this.auth.logout().subscribe();
      }
    });
  }

  logout(): void {
    this._show$.next(false);
    this.auth.logout().subscribe();
  }

  private maybeSilentRefresh(secLeft: number): void {
    if (!this.auth.isLoggedIn()) return;
    if (!this.recentlyActive()) return;
    if (secLeft <= 0) return;
    if (secLeft > this.silentRefreshThresholdSec) return;

    // If popup is already showing, do not spam silent refresh
    // The user can click Stay signed in
    if (this._show$.value) return;

    const now = Date.now();
    if (now - this.lastRefreshAt < this.refreshCooldownMs) return;
    if (this.refreshing) return;

    this.refreshing = true;
    this.lastRefreshAt = now;

    this.auth.refreshAndSyncMe().subscribe({
      next: () => {
        this.refreshing = false;
        // if popup is open, close it after a successful refresh
        this._show$.next(false);
        this.warnedForThisToken = false;
      },
      error: () => {
        this.refreshing = false;
        // silent fail; popup will show later
      },
    });
  }

  private resetUiState(): void {
    this._show$.next(false);
    this._secondsLeft$.next(0);
    this.warnedForThisToken = false;
    this.refreshing = false;
    this.lastRefreshAt = 0;
    // optional:
    // this.lastActivityAt = Date.now();
  }
}
