import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap, throwError } from 'rxjs';

export interface Compte {
  id: string;
  nom: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  active: boolean;
}

interface Identifiants {
  email: string;
  motDePasse: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly compte = signal<Compte | null>(null);

  connecter(identifiants: Identifiants): Observable<Compte> {
    return this.http.post<Compte>('/api/auth/login', identifiants, { withCredentials: true })
      .pipe(tap((compte) => this.compte.set(compte)));
  }

  activerCompte(token: string): Observable<Compte> {
    return this.http.post<Compte>(
      '/api/auth/activate',
      { token },
      { withCredentials: true }
    ).pipe(tap((compte) => this.compte.set(compte)));
  }

  definirMotDePasse(motDePasse: string): Observable<void> {
    return this.http.post<void>(
      '/api/auth/password',
      { motDePasse },
      { withCredentials: true }
    );
  }

  chargerCompte(): Observable<Compte | null> {
    return this.http.get<Compte>('/api/auth/me', { withCredentials: true }).pipe(
      tap((compte) => this.compte.set(compte)),
      catchError((erreur: unknown) => {
        if (erreur instanceof HttpErrorResponse && erreur.status === 401) {
          this.compte.set(null);
          return of(null);
        }
        return throwError(() => erreur);
      })
    );
  }

  deconnecter(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}, { withCredentials: true })
      .pipe(tap(() => this.compte.set(null)));
  }
}
