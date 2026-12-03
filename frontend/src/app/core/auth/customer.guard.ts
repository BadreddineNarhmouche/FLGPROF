import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const customerGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  const router = inject(Router);
  const currentAccount = auth.compte();
  if (currentAccount) {
    return currentAccount.role === 'CUSTOMER'
      ? true
      : router.createUrlTree(['/admin/commandes']);
  }

  return auth.chargerCompte().pipe(
    map((compte) => compte
      ? compte.role === 'CUSTOMER'
        ? true
        : router.createUrlTree(['/admin/commandes'])
      : router.createUrlTree(['/connexion'])),
    catchError(() => of(router.createUrlTree(['/connexion'])))
  );
};
