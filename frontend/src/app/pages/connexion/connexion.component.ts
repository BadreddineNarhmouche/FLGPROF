import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConnexionComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);

  protected readonly envoiEnCours = signal(false);
  protected readonly envoiMotDePasse = signal(false);
  protected readonly erreur = signal('');
  protected readonly confirmation = signal('');
  protected readonly compte = this.auth.compte;

  protected readonly formulaireConnexion = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    motDePasse: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]]
  });

  protected readonly formulaireMotDePasse = this.formBuilder.group({
    motDePasse: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]],
    confirmation: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]]
  });

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.auth.chargerCompte().subscribe({
      error: () => this.erreur.set('Impossible de vérifier la session. Réessayez.')
    });
  }

  protected connecter(): void {
    this.erreur.set('');
    this.confirmation.set('');
    if (this.formulaireConnexion.invalid) {
      this.formulaireConnexion.markAllAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.auth.connecter(this.formulaireConnexion.getRawValue()).pipe(
      finalize(() => this.envoiEnCours.set(false))
    ).subscribe({
      next: () => void this.router.navigateByUrl('/catalogue'),
      error: (erreur: { status?: number }) => this.erreur.set(
        erreur.status === 401
          ? 'Adresse e-mail ou mot de passe incorrect.'
          : 'La connexion est momentanément impossible. Réessayez.'
      )
    });
  }

  protected definirMotDePasse(): void {
    this.erreur.set('');
    this.confirmation.set('');
    if (this.formulaireMotDePasse.invalid) {
      this.formulaireMotDePasse.markAllAsTouched();
      return;
    }

    const { motDePasse, confirmation } = this.formulaireMotDePasse.getRawValue();
    if (motDePasse !== confirmation) {
      this.erreur.set('Les deux mots de passe ne correspondent pas.');
      return;
    }

    this.envoiMotDePasse.set(true);
    this.auth.definirMotDePasse(motDePasse).pipe(
      finalize(() => this.envoiMotDePasse.set(false))
    ).subscribe({
      next: () => {
        this.formulaireMotDePasse.reset();
        this.confirmation.set('Votre mot de passe a été défini.');
      },
      error: () => this.erreur.set(
        'Impossible de définir le mot de passe. Votre session a peut-être expiré; reconnectez-vous.'
      )
    });
  }

  protected deconnecter(): void {
    this.erreur.set('');
    this.auth.deconnecter().subscribe({
      next: () => {
        this.confirmation.set('Vous êtes déconnecté.');
      },
      error: () => this.erreur.set('La déconnexion est momentanément impossible. Réessayez.')
    });
  }
}
