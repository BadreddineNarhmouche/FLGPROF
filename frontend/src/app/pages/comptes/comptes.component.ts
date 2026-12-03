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
  protected readonly erreur = signal('');
  protected readonly confirmation = signal('');

  protected readonly formulaire = this.formBuilder.group({
    nom: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    motDePasse: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]]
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
    this.accounts.creerClient(valeurs.nom, valeurs.email, valeurs.motDePasse).pipe(
      finalize(() => this.creationEnCours.set(false))
    ).subscribe({
      next: (compte) => {
        this.comptes.update((comptes) => [compte, ...comptes]);
        this.formulaire.reset();
        this.confirmation.set('Le compte client a été créé.');
      },
      error: (erreur: unknown) => this.erreur.set(this.messageErreur(erreur))
    });
  }

  private messageErreur(erreur: unknown): string {
    if (erreur instanceof HttpErrorResponse) {
      if (erreur.status === 409) return 'Un compte utilise déjà cette adresse e-mail.';
      if (erreur.status === 401 || erreur.status === 403) {
        return 'Votre session administrateur a expiré ou ne permet pas cette action.';
      }
    }
    return 'La création du compte a échoué. Vérifiez les informations et réessayez.';
  }
}
