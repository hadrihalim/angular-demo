import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-top-nav',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="display:flex; gap:12px; padding:12px; border-bottom:1px solid #ddd;">
      <a routerLink="/login" *ngIf="!auth.isLoggedIn()">Login</a>

      <ng-container *ngIf="auth.isLoggedIn(); else loggedOut">
        <span>Hi, <b>{{ auth.user?.username }}</b></span>
        <span *ngIf="auth.isLoggedIn()">
          Token expires in: <b>{{ auth.getExpiresInText() }}</b>
        </span>

        <!-- visible for any logged-in user -->
        <a routerLink="/user" *ngIf="auth.hasAnyRole('ROLE_USER','ROLE_MODERATOR','ROLE_ADMIN')">User</a>

        <!-- moderator only -->
        <a routerLink="/mod" *ngIf="auth.hasRole('ROLE_MODERATOR')">Moderator</a>

        <!-- admin only -->
        <a routerLink="/admin" *ngIf="auth.hasRole('ROLE_ADMIN')">Admin</a>


        <a routerLink="/admin/active-users" *ngIf="auth.hasRole('ROLE_ADMIN')">
          Active Users
        </a>

        <button (click)="logout()">Logout</button>
      </ng-container>

      <ng-template #loggedOut>
        <span>Not logged in</span>
      </ng-template>
    </div>
  `
})
export class TopNavComponent implements OnInit, OnDestroy {
  private timerId: any;
  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.timerId = setInterval(() => {}, 1000); // triggers change detection
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
  }

  logout() {
    this.auth.logout().subscribe();
  }
}
