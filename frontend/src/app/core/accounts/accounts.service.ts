import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Compte } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class AccountsService {
  private readonly http = inject(HttpClient);

  lister(): Observable<Compte[]> {
    return this.http.get<Compte[]>('/api/accounts', { withCredentials: true });
  }

  creerClient(nom: string, email: string, motDePasse: string): Observable<Compte> {
    return this.http.post<Compte>(
      '/api/accounts',
      { nom, email, motDePasse },
      { withCredentials: true }
    );
  }
}
