import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AccountsService } from '../../core/accounts/accounts.service';
import { Compte } from '../../core/auth/auth.service';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-comptes',
  imports: [ReactiveFormsModule, SiteHeaderComponent],
  templateUrl: './comptes.component.html',
  styleUrl: './comptes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComptesComponent implements OnInit {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly accounts = inject(AccountsService);

  protected readonly comptes = signal<Compte[]>([]);
  protected readonly chargement = signal(true);
  protected readonly creationEnCours = signal(false);
  protected readonly renvoiEnCours = signal<string | null>(null);
  protected readonly suppressionEnCours = signal<string | null>(null);
  protected readonly erreur = signal('');
  protected readonly confirmation = signal('');

  protected readonly formulaire = this.formBuilder.group({
    nom: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]]
  });

  ngOnInit(): void {
    this.chargerComptes();
  }

  protected chargerComptes(): void {
    this.erreur.set('');
    this.chargement.set(true);
    this.accounts.lister().pipe(
      finalize(() => this.chargement.set(false))
    ).subscribe({
      next: (comptes) => this.comptes.set(comptes),
      error: () => this.erreur.set('Impossible de charger les comptes. Vérifiez votre connexion administrateur.')
    });
  }

  protected creerCompte(): void {
    this.erreur.set('');
    this.confirmation.set('');
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const valeurs = this.formulaire.getRawValue();
    this.creationEnCours.set(true);
    this.accounts.creerClient(valeurs.nom, valeurs.email).pipe(
      finalize(() => this.creationEnCours.set(false))
    ).subscribe({
      next: (compte) => {
        this.comptes.update((comptes) => [compte, ...comptes]);
        this.formulaire.reset();
        this.confirmation.set('Compte créé. Le lien d’activation a été envoyé au client.');
      },
      error: (erreur: unknown) => this.erreur.set(this.messageErreur(erreur))
    });
  }

  protected renvoyerActivation(compte: Compte): void {
    this.erreur.set('');
    this.confirmation.set('');
    this.renvoiEnCours.set(compte.id);
    this.accounts.renvoyerActivation(compte.id).pipe(
      finalize(() => this.renvoiEnCours.set(null))
    ).subscribe({
      next: () => this.confirmation.set(`Nouveau lien envoyé à ${compte.email}.`),
      error: (erreur: unknown) => this.erreur.set(this.messageErreur(erreur))
    });
  }

  protected supprimerCompte(compte: Compte): void {
    if (compte.role !== 'CUSTOMER'
        || !globalThis.confirm(`Supprimer définitivement le compte de ${compte.nom} ?`)) {
      return;
    }

    this.erreur.set('');
    this.confirmation.set('');
    this.suppressionEnCours.set(compte.id);
    this.accounts.supprimer(compte.id).pipe(
      finalize(() => this.suppressionEnCours.set(null))
    ).subscribe({
      next: () => {
        this.comptes.update((comptes) => comptes.filter((element) => element.id !== compte.id));
        this.confirmation.set(`Le compte de ${compte.nom} a été supprimé.`);
      },
      error: (erreur: unknown) => {
        if (erreur instanceof HttpErrorResponse && erreur.status === 409) {
          this.erreur.set('Ce compte possède des commandes; il ne peut pas être supprimé.');
          return;
        }
        if (erreur instanceof HttpErrorResponse && (erreur.status === 401 || erreur.status === 403)) {
          this.erreur.set('Votre session administrateur a expiré ou ne permet pas cette action.');
          return;
        }
        this.erreur.set('La suppression du compte a échoué. Réessayez.');
      }
    });
  }

  private messageErreur(erreur: unknown): string {
    if (erreur instanceof HttpErrorResponse) {
      if (erreur.status === 409) return 'Un compte utilise déjà cette adresse e-mail.';
      if (erreur.status === 401 || erreur.status === 403) {
        return 'Votre session administrateur a expiré ou ne permet pas cette action.';
      }
      if (erreur.status === 503) {
        return 'L’envoi du courriel est indisponible. Vérifiez la configuration SMTP du backend.';
      }
    }
    return 'La création du compte a échoué. Vérifiez les informations et réessayez.';
  }
}
