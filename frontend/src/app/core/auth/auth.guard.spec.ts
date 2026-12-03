import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { authGuard } from './auth.guard';

@Component({ template: '' })
class TestPageComponent {}

describe('authGuard', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: PLATFORM_ID, useValue: 'browser' },
      provideRouter([
        { path: 'connexion', component: TestPageComponent },
        {
          path: '',
          canActivateChild: [authGuard],
          children: [{ path: 'protected', component: TestPageComponent }]
        }
      ])
    ]
  }));

  it('redirige un visiteur non connecté vers la page de connexion', async () => {
    const http = TestBed.inject(HttpTestingController);
    expect(TestBed.inject(PLATFORM_ID)).toBe('browser');
    const resultat$ = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
    if (!(resultat$ instanceof Observable)) {
      throw new Error('Le garde doit retourner un Observable dans le navigateur.');
    }
    const resultatPromise = firstValueFrom(resultat$);

    http.expectOne('/api/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    const resultat = await resultatPromise;

    expect(resultat).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(resultat as UrlTree)).toBe('/connexion');
    http.verify();
  });
});
