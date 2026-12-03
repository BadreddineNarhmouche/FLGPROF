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
    expect(fixture.nativeElement.querySelector('form')).not.toBeNull();
    http.expectNone('/api/auth/register');
    http.verify();
  });
});
