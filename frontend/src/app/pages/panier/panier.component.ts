import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CartService } from '../../core/cart/cart.service';
import { OrdersService } from '../../core/orders/orders.service';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-panier',
  imports: [ReactiveFormsModule, RouterLink, SiteHeaderComponent],
  templateUrl: './panier.component.html',
  styleUrl: './panier.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PanierComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly orders = inject(OrdersService);
  protected readonly panier = inject(CartService);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreur = signal('');
  protected readonly confirmation = signal('');

  protected readonly formulaire = this.formBuilder.group({
    telephone: ['', [Validators.required, Validators.maxLength(40)]],
    adresseLivraison: ['', [Validators.required, Validators.maxLength(500)]],
    modePaiement: this.formBuilder.control<'CHEQUE' | 'ESPECES' | ''>('', {
      validators: [Validators.required]
    })
  });

  protected modifierQuantite(referenceCasak: string, event: Event): void {
    const quantite = Number((event.target as HTMLInputElement).value);
    this.panier.modifierQuantite(referenceCasak, quantite);
  }

  protected confirmerCommande(): void {
    this.erreur.set('');
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }
    const articles = this.panier.articles();
    if (!articles.length) {
      this.erreur.set('Ajoutez au moins un produit avant de confirmer.');
      return;
    }

    const valeurs = this.formulaire.getRawValue();
    if (valeurs.modePaiement !== 'CHEQUE' && valeurs.modePaiement !== 'ESPECES') {
      this.formulaire.controls.modePaiement.markAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.orders.creer({
      telephone: valeurs.telephone,
      adresseLivraison: valeurs.adresseLivraison,
      modePaiement: valeurs.modePaiement,
      articles: articles.map(({ referenceCasak, quantite }) => ({ referenceCasak, quantite }))
    }).pipe(
      finalize(() => this.envoiEnCours.set(false))
    ).subscribe({
      next: () => {
        this.panier.vider();
        this.formulaire.reset();
        this.confirmation.set(
          'Votre demande de commande est enregistrée. CASAK AUTO vous contactera pour confirmer la disponibilité et le prix. Aucun paiement en ligne n’a été effectué.'
        );
      },
      error: (erreur: unknown) => this.erreur.set(this.messageErreur(erreur))
    });
  }

  private messageErreur(erreur: unknown): string {
    if (erreur instanceof HttpErrorResponse
        && (erreur.status === 401 || erreur.status === 403)) {
      return 'Votre session client a expiré. Reconnectez-vous puis réessayez.';
    }
    return 'La commande n’a pas pu être envoyée. Vérifiez votre connexion et réessayez.';
  }
}
