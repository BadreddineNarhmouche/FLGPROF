import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { CartService } from '../../core/cart/cart.service';

/** En-tête unique : sa hauteur et son contenu restent identiques sur chaque page. */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  protected readonly compte = inject(AuthService).compte;
  protected readonly nombreArticlesPanier = inject(CartService).nombreArticles;
  protected readonly rechercheMessage = signal('');

  protected rechercher(evenement: SubmitEvent): void {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget as HTMLFormElement;
    const recherche = new FormData(formulaire).get('q')?.toString().trim() ?? '';
    void this.router.navigate(['/catalogue'], { queryParams: recherche ? { q: recherche } : {} });
  }
}
