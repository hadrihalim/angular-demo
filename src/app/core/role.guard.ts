import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

function hasAnyRole(userRoles: string[] | undefined, required: string[]): boolean {
  if (!userRoles?.length) return false;
  const set = new Set(userRoles);
  return required.some(r => set.has(r));
}

export function requireRoles(...requiredRoles: Array<'ROLE_USER' | 'ROLE_MODERATOR' | 'ROLE_ADMIN'>): CanActivateFn {
  return async () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    // If already loaded
    if (auth.user) {
      if (hasAnyRole(auth.user.roles, requiredRoles)) return true;
      router.navigateByUrl('/forbidden');
      return false;
    }

    // Restore from cookie
    try {
      const me = await firstValueFrom(auth.me());
      auth.user = me;

      if (hasAnyRole(me.roles, requiredRoles)) return true;

      router.navigateByUrl('/forbidden');
      return false;
    } catch {
      auth.user = null;
      router.navigateByUrl('/login');
      return false;
    }
  };
}
