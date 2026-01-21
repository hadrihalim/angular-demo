import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // already known logged in
  if (auth.user) return true;

  // try restore session once
  try {
    const u = await firstValueFrom(auth.me());
    auth.user = u;
    return true;
  } catch {
    auth.user = null;
    router.navigateByUrl('/login');
    return false;
  }
};
