import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  createdAt: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts$ = new BehaviorSubject<ToastItem[]>([]);
  toasts$ = this._toasts$.asObservable();

  show(message: string, type: ToastType = 'info', durationMs = 3500): void {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    const toast: ToastItem = { id, type, message, createdAt: Date.now() };

    this._toasts$.next([toast, ...this._toasts$.value]);

    setTimeout(() => this.dismiss(id), durationMs);
  }

  dismiss(id: string): void {
    this._toasts$.next(this._toasts$.value.filter(t => t.id !== id));
  }

  clear(): void {
    this._toasts$.next([]);
  }
}
