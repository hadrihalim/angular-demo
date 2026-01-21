import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { AdminComponent } from './pages/admin/admin.component';
import { ForbiddenComponent } from './pages/forbidden/forbidden.component';
import { requireRoles } from './core/role.guard';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  // Admin only
  { path: 'admin', component: AdminComponent, canActivate: [requireRoles('ROLE_ADMIN')] },
  // Example: user area (USER, MODERATOR, ADMIN)
  // { path: 'user', component: UserComponent, canActivate: [requireRoles('ROLE_USER','ROLE_MODERATOR','ROLE_ADMIN')] },
  { path: 'forbidden', component: ForbiddenComponent },
  {
    path: 'admin/active-users',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./pages/admin-active-users/admin-active-users.component')
        .then(m => m.AdminActiveUsersComponent),
  },
  { path: '**', redirectTo: 'login' },

];
