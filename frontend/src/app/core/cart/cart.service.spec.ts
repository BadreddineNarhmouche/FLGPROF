import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';

describe('CartService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('regroupe les références identiques et additionne les quantités', () => {
    const panier = TestBed.inject(CartService);
    const produit = { referenceCasak: 'FA 182', designation: 'Filtre air FLG', image: null };

    panier.ajouter(produit);
    panier.ajouter(produit);

    expect(panier.articles()).toEqual([{ ...produit, quantite: 2 }]);
    expect(panier.nombreArticles()).toBe(2);
  });

  it('retire un article dont la quantité est ramenée à zéro', () => {
    const panier = TestBed.inject(CartService);
    panier.ajouter({ referenceCasak: 'FA 182', designation: 'Filtre air FLG', image: null });

    panier.modifierQuantite('FA 182', 0);

    expect(panier.articles()).toEqual([]);
    expect(panier.nombreArticles()).toBe(0);
  });
});
