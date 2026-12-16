import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { adminGuard } from './admin.guard';

@Component({ template: '' })
class TestPageComponent {}

describe('adminGuard', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: PLATFORM_ID, useValue: 'browser' },
      provideRouter([])
    ]
  }));

  it('refuse l’accès aux comptes à un compte client', async () => {
    const http = TestBed.inject(HttpTestingController);
    const resultat$ = TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
    if (!(resultat$ instanceof Observable)) {
      throw new Error('Le garde doit retourner un Observable dans le navigateur.');
    }
    const resultatPromise = firstValueFrom(resultat$);

    http.expectOne('/api/auth/me').flush({
      id: 'client-1',
      nom: 'Client',
      email: 'client@example.ma',
      role: 'CUSTOMER',
      active: true
    });
    const resultat = await resultatPromise;

    expect(resultat).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(resultat as UrlTree)).toBe('/');
    http.verify();
  });

  it('autorise un administrateur', async () => {
    const http = TestBed.inject(HttpTestingController);
    const resultat$ = TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
    if (!(resultat$ instanceof Observable)) {
      throw new Error('Le garde doit retourner un Observable dans le navigateur.');
    }
    const resultatPromise = firstValueFrom(resultat$);

    http.expectOne('/api/auth/me').flush({
      id: 'admin-1',
      nom: 'Admin',
      email: 'admin@example.ma',
      role: 'ADMIN',
      active: true
    });

    await expect(resultatPromise).resolves.toBe(true);
    http.verify();
  });
});
