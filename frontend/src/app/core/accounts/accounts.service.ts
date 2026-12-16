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

  creerClient(nom: string, email: string): Observable<Compte> {
    return this.http.post<Compte>(
      '/api/accounts',
      { nom, email },
      { withCredentials: true }
    );
  }

  renvoyerActivation(id: string): Observable<void> {
    return this.http.post<void>(`/api/accounts/${id}/activation`, {}, { withCredentials: true });
  }

  supprimer(id: string): Observable<void> {
    return this.http.delete<void>(`/api/accounts/${id}`, { withCredentials: true });
  }
}
