import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartService } from '../../core/cart/cart.service';
import { PanierComponent } from './panier.component';

describe('PanierComponent', () => {
  async function creerPanier() {
    await TestBed.configureTestingModule({
      imports: [PanierComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const panier = TestBed.inject(CartService);
    panier.ajouter({
      referenceCasak: 'FA 182',
      designation: 'Filtre air FLG',
      image: null
    });

    const fixture = TestBed.createComponent(PanierComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    return { fixture, http };
  }

  it('demande au client de choisir un mode de paiement avant envoi', async () => {
    const { fixture, http } = await creerPanier();

    expect(fixture.nativeElement.querySelector('#order-payment')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Mode de paiement souhaité');
    http.expectNone('/api/orders');
    http.verify();
  });

  it('enregistre le mode de paiement sélectionné dans la commande', async () => {
    const { fixture, http } = await creerPanier();
    const formulaire = fixture.nativeElement.querySelector('.checkout-panel form') as HTMLFormElement;

    const telephone = fixture.nativeElement.querySelector('#order-phone') as HTMLInputElement;
    telephone.value = '0600000000';
    telephone.dispatchEvent(new Event('input'));
    const adresse = fixture.nativeElement.querySelector('#order-address') as HTMLTextAreaElement;
    adresse.value = 'Casablanca';
    adresse.dispatchEvent(new Event('input'));
    const modePaiement = fixture.nativeElement.querySelector('#order-payment') as HTMLSelectElement;
    modePaiement.value = 'CHEQUE';
    modePaiement.dispatchEvent(new Event('change'));
    formulaire.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const requete = http.expectOne('/api/orders');
    expect(requete.request.body.modePaiement).toBe('CHEQUE');
    expect(requete.request.body.articles).toEqual([{ referenceCasak: 'FA 182', quantite: 1 }]);
    requete.flush({
      id: 'order-1',
      customerName: 'Client',
      customerEmail: 'client@example.ma',
      telephone: '0600000000',
      adresseLivraison: 'Casablanca',
      modePaiement: 'CHEQUE',
      status: 'NEW',
      createdAt: '2026-12-04T10:00:00Z',
      articles: [{ referenceCasak: 'FA 182', quantite: 1 }]
    });
    http.verify();
  });
});
