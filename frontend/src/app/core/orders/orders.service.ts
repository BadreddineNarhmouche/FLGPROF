import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface ArticleCommande {
  referenceCasak: string;
  quantite: number;
}

export interface Commande {
  id: string;
  customerName: string;
  customerEmail: string;
  telephone: string;
  adresseLivraison: string;
  modePaiement: 'CHEQUE' | 'ESPECES' | null;
  status: 'NEW';
  createdAt: string;
  articles: ArticleCommande[];
}

export interface NouvelleCommande {
  telephone: string;
  adresseLivraison: string;
  modePaiement: 'CHEQUE' | 'ESPECES';
  articles: ArticleCommande[];
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);

  creer(commande: NouvelleCommande): Observable<Commande> {
    return this.http.post<Commande>('/api/orders', commande, { withCredentials: true });
  }

  lister(): Observable<Commande[]> {
    return this.http.get<Commande[]>('/api/orders', { withCredentials: true });
  }

  mesCommandes(): Observable<Commande[]> {
    return this.http.get<Commande[]>('/api/orders/mine', { withCredentials: true });
  }
}
