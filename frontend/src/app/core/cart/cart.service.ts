import { Injectable, computed, signal } from '@angular/core';

export interface ProduitPanier {
  referenceCasak: string;
  designation: string;
  image: string | null;
}

export interface ArticlePanier extends ProduitPanier {
  quantite: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly articles = signal<ArticlePanier[]>([]);
  readonly nombreArticles = computed(() =>
    this.articles().reduce((total, article) => total + article.quantite, 0)
  );

  ajouter(produit: ProduitPanier): void {
    this.articles.update((articles) => {
      const existant = articles.find((article) => article.referenceCasak === produit.referenceCasak);
      if (existant) {
        return articles.map((article) => article === existant
          ? { ...article, quantite: Math.min(article.quantite + 1, 99) }
          : article);
      }
      return [...articles, { ...produit, quantite: 1 }];
    });
  }

  modifierQuantite(referenceCasak: string, quantite: number): void {
    if (!Number.isFinite(quantite) || !Number.isInteger(quantite)) return;
    if (quantite < 1) {
      this.retirer(referenceCasak);
      return;
    }
    this.articles.update((articles) => articles.map((article) =>
      article.referenceCasak === referenceCasak
        ? { ...article, quantite: Math.min(quantite, 99) }
        : article
    ));
  }

  retirer(referenceCasak: string): void {
    this.articles.update((articles) =>
      articles.filter((article) => article.referenceCasak !== referenceCasak)
    );
  }

  vider(): void {
    this.articles.set([]);
  }
}
