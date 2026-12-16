import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { ComptesComponent } from './comptes.component';

describe('ComptesComponent', () => {
  async function creerPage() {
    await TestBed.configureTestingModule({
      imports: [ComptesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(ComptesComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/accounts').flush([{
      id: 'client-1',
      nom: 'Client',
      email: 'client@example.ma',
      role: 'CUSTOMER',
      active: true
    }]);
    fixture.detectChanges();
    return { fixture, http };
  }

  it('supprime un compte client après confirmation', async () => {
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { fixture, http } = await creerPage();

    (fixture.nativeElement.querySelector('.delete-button') as HTMLButtonElement).click();

    const request = http.expectOne('/api/accounts/client-1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
    fixture.detectChanges();

    expect(confirmation).toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Le compte de Client a été supprimé.');
    expect(fixture.nativeElement.querySelector('.delete-button')).toBeNull();
    confirmation.mockRestore();
    http.verify();
  });

  it('conserve le compte et explique le refus s’il a des commandes', async () => {
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { fixture, http } = await creerPage();

    (fixture.nativeElement.querySelector('.delete-button') as HTMLButtonElement).click();
    http.expectOne('/api/accounts/client-1').flush(
      { message: 'orders exist' },
      { status: 409, statusText: 'Conflict' }
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('possède des commandes');
    expect(fixture.nativeElement.querySelector('.delete-button')).not.toBeNull();
    confirmation.mockRestore();
    http.verify();
  });
});
