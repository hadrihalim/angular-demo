import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionManagerService } from '../../core/session-manager.service';

@Component({
  selector: 'app-session-expiry-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="svc.show$ | async">
      <div class="backdrop" (click)="svc.closePopup()"></div>

      <div class="modal" role="dialog" aria-modal="true">
        <h3>Session expiring soon</h3>

        <p>
          Your session will expire in
          <b>{{ (svc.secondsLeft$ | async) ?? 0 }} seconds</b>.
        </p>

        <div class="actions">
          <button (click)="svc.staySignedIn()">Stay signed in</button>
          <button (click)="svc.logout()">Logout</button>
        </div>

        <button class="close" (click)="svc.closePopup()" aria-label="Close">×</button>
      </div>
    </ng-container>
  `,
  styles: [`
    .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); z-index: 1000; }
    .modal { position: fixed; top: 20%; left: 50%; transform: translateX(-50%);
      width: min(420px, calc(100% - 32px)); background: #fff; border-radius: 12px;
      padding: 16px 16px 12px; z-index: 1001; box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
    .actions { display: flex; gap: 10px; margin-top: 12px; }
    .close { position: absolute; top: 8px; right: 10px; background: transparent; border: none;
      font-size: 22px; cursor: pointer; }
  `],
})
export class SessionExpiryModalComponent {
  constructor(public svc: SessionManagerService) {}
}
