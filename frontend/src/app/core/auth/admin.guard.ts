import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const adminGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  const router = inject(Router);
  const currentAccount = auth.compte();
  if (currentAccount) {
    return currentAccount.role === 'ADMIN' ? true : router.createUrlTree(['/']);
  }

  return auth.chargerCompte().pipe(
    map((compte) => compte
      ? compte.role === 'ADMIN' ? true : router.createUrlTree(['/'])
      : router.createUrlTree(['/connexion'])),
    catchError(() => of(router.createUrlTree(['/connexion'])))
  );
};
