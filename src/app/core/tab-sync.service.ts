import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type AuthTabEventName = 'LOGOUT' | 'REFRESHED';

export interface AuthTabEvent {
  name: AuthTabEventName;
  ts: number;
  tabId?: string;
}

@Injectable({ providedIn: 'root' })
export class TabSyncService {
  private bc?: BroadcastChannel;
  private readonly key = 'auth_event';
  private readonly tabId = crypto.randomUUID();

  private readonly _events$ = new Subject<AuthTabEvent>();
  events$ = this._events$.asObservable();

  constructor() {
    if ('BroadcastChannel' in window) {
      this.bc = new BroadcastChannel('auth');
      this.bc.onmessage = (e) => this.onEvent(e.data);
    }

    window.addEventListener('storage', (e) => {
      if (e.key === this.key && e.newValue) {
        this.onEvent(JSON.parse(e.newValue));
      }
    });
  }

  emit(name: AuthTabEventName) {
    const payload: AuthTabEvent = { name, ts: Date.now(), tabId: this.tabId };

    this.bc?.postMessage(payload);
    localStorage.setItem(this.key, JSON.stringify(payload));
    localStorage.removeItem(this.key);

    // also emit locally
    this._events$.next(payload);
  }

  private onEvent(evt: any) {
    if (!evt?.name) return;

    // ignore our own events
    if (evt.tabId && evt.tabId === this.tabId) return;

    this._events$.next(evt as AuthTabEvent);
  }
}
