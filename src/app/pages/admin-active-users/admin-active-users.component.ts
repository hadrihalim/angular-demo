import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, timer } from 'rxjs';
import { AdminSessionService, ActiveUserSessionInfo } from '../../core/admin-session.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Active Users</h2>

    <p style="margin: 0 0 12px 0;">
      Shows one active session per user (single-session mode).
    </p>

    <table>
      <tr>
        <th>User</th>
        <th>Device</th>
        <th>Last used</th>
        <th>Expires</th>
        <th>Remember</th>
        <th></th>
      </tr>

      <tr *ngFor="let s of rows">
        <td>
          <b>{{ s.username }}</b>
          <br />
          <small>{{ s.email }}</small>
        </td>

        <td>
          {{ s.deviceLabel || 'Unknown device' }}
          <br />
          <small>{{ s.ipAddress }}</small>
        </td>

        <td>{{ s.lastUsedAt | date:'short' }}</td>
        <td>{{ s.expiresAt | date:'short' }}</td>
        <td>{{ s.rememberDays }} days</td>

        <td>
          <button (click)="revoke(s.userId)" [disabled]="busyUserId === s.userId">
            Force logout
          </button>
        </td>
      </tr>
    </table>

    <p *ngIf="rows.length === 0">No active users.</p>
  `,
})
export class AdminActiveUsersComponent implements OnInit, OnDestroy {
  rows: ActiveUserSessionInfo[] = [];
  busyUserId: number | null = null;

  private sub?: Subscription;

  constructor(private api: AdminSessionService) {}

  ngOnInit(): void {
    // load immediately, then every 5 seconds (feels “live”)
    this.sub = timer(0, 5000).subscribe(() => this.load());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  load(): void {
    this.api.listActiveUsers().subscribe({
      next: (r) => (this.rows = r),
      error: () => (this.rows = []),
    });
  }

  revoke(userId: number): void {
    this.busyUserId = userId;
    this.api.revokeUser(userId).subscribe({
      next: () => this.load(),
      error: () => this.load(),
      complete: () => (this.busyUserId = null),
    });
  }
}
