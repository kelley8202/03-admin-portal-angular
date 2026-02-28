import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const currentUser = authService.currentUserValue;
  if (!currentUser) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  // Check if route has roles restricted
  const roles = route.data['roles'] as Array<string>;
  if (roles && roles.length > 0 && !roles.includes(currentUser.role)) {
    // role not authorized so redirect to home page
    return router.createUrlTree(['/admin/dashboard']);
  }

  return true;
};
