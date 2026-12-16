import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConnexionComponent } from './connexion.component';

describe('ConnexionComponent', () => {
  it('ne propose pas de création publique de compte sur la page de connexion', async () => {
    await TestBed.configureTestingModule({
      imports: [ConnexionComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(ConnexionComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Créer un compte');
    expect(fixture.nativeElement.querySelector('#register-email')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('lien de connexion');
    expect(fixture.nativeElement.querySelector('form')).not.toBeNull();
    http.expectNone('/api/auth/register');
    http.expectNone('/api/auth/magic-link');
    http.verify();
  });

  it('permet de définir le mot de passe plus tard depuis la session active', async () => {
    await TestBed.configureTestingModule({
      imports: [ConnexionComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(ConnexionComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/auth/me').flush({
      id: 'client-1',
      nom: 'Client',
      email: 'client@example.ma',
      role: 'CUSTOMER',
      active: true
    });
    fixture.detectChanges();

    const password = fixture.nativeElement.querySelector('#new-password') as HTMLInputElement;
    password.value = 'UnMotDePasseLong123';
    password.dispatchEvent(new Event('input'));
    const confirmation = fixture.nativeElement.querySelector('#confirm-password') as HTMLInputElement;
    confirmation.value = 'UnMotDePasseLong123';
    confirmation.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('#set-password-form') as HTMLFormElement)
      .dispatchEvent(new Event('submit'));

    const request = http.expectOne('/api/auth/password');
    expect(request.request.body).toEqual({ motDePasse: 'UnMotDePasseLong123' });
    request.flush(null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Votre mot de passe a été défini.');
    http.verify();
  });
});
