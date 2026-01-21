import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="max-width: 600px; margin: 40px auto;">
      <h2>403 Forbidden</h2>
      <p>You do not have permission to view this page.</p>
      <a routerLink="/login">Go to login</a>
    </div>
  `
})
export class ForbiddenComponent {}
