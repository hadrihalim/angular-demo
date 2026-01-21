import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth.service';
import { ProtectedApiService } from '../../core/protected-api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
})
export class AdminComponent {
  data: any = null;
  error = '';

  constructor(
    public auth: AuthService,
    private api: ProtectedApiService,
    private router: Router
  ) {}

  load(): void {
    this.error = '';
    this.data = null;

    this.api.admin().subscribe({
      next: (res) => (this.data = res),
      error: (e) => {
        const body =
          typeof e?.error === 'string' ? e.error : JSON.stringify(e?.error);
        this.error = `Status ${e?.status}: ${body}`;
      },
    });
  }

  logout() {
    this.auth.logout().subscribe();
  }
}
