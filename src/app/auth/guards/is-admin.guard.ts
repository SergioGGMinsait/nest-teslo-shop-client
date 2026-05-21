import { inject } from '@angular/core';
import { CanMatchFn, Route, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { first, firstValueFrom } from 'rxjs';

export const isAdminGuard: CanMatchFn = async (
  route: Route,
  segments: UrlSegment[],
) => {
  const authService = inject(AuthService);

  await firstValueFrom(authService.checkStatus());
  console.log('isAdmin:', authService.isAdmin());
  // Retornar el valor del computed signal
  return authService.isAdmin();
};
