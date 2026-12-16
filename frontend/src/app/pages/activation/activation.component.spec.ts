import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ActivationComponent } from './activation.component';

describe('ActivationComponent', () => {
  async function creerPage(token: string | null) {
    await TestBed.configureTestingModule({
      imports: [ActivationComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'browser' },
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: of(convertToParamMap(token ? { token } : {})) }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ActivationComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    return { fixture, http };
  }

  it('active le compte et ouvre une session sans demander de mot de passe', async () => {
    const { fixture, http } = await creerPage('one-time-token');

    const request = http.expectOne('/api/auth/activate');
    expect(request.request.body).toEqual({ token: 'one-time-token' });
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 'client-1',
      nom: 'Client',
      email: 'client@example.ma',
      role: 'CUSTOMER',
      active: true
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Vous êtes connecté.');
    expect(fixture.nativeElement.querySelector('input[type="password"]')).toBeNull();
    http.verify();
  });

  it('ne contacte pas le serveur sans jeton d’activation', async () => {
    const { fixture, http } = await creerPage(null);
    expect(fixture.nativeElement.textContent).toContain('Le lien d’activation est incomplet');
    http.expectNone('/api/auth/activate');
    http.verify();
  });
});
