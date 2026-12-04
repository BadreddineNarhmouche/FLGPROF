import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HistoriqueComponent } from './historique.component';

describe('HistoriqueComponent', () => {
  it('affiche les commandes renvoyées par l’historique du client', async () => {
    await TestBed.configureTestingModule({
      imports: [HistoriqueComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(HistoriqueComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    http.expectOne('/api/orders/mine').flush([{
      id: '12345678-0000-0000-0000-000000000000',
      customerName: 'Client test',
      customerEmail: 'client@example.ma',
      telephone: '0600000000',
      adresseLivraison: 'Casablanca',
      status: 'NEW',
      createdAt: '2026-12-04T10:00:00Z',
      articles: [{ referenceCasak: 'FA 182', quantite: 2 }]
    }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('FA 182');
    expect(fixture.nativeElement.textContent).toContain('Quantité : 2');
    expect(fixture.nativeElement.textContent).toContain('Casablanca');
    http.verify();
  });
});
