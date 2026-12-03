import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateChildFn = () => {
  const router = inject(Router);
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  return inject(AuthService).chargerCompte().pipe(
    map((compte) => compte ? true : router.createUrlTree(['/connexion'])),
    catchError(() => of(router.createUrlTree(['/connexion'])))
  );
};
