import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, take } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-activation',
  imports: [RouterLink],
  templateUrl: './activation.component.html',
  styleUrl: './activation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActivationComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly envoiEnCours = signal(false);
  protected readonly erreur = signal('');
  protected readonly active = signal(false);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.route.queryParamMap.pipe(take(1)).subscribe((params) => {
      const token = params.get('token') ?? '';
      if (!token) {
        this.erreur.set('Le lien d’activation est incomplet ou invalide.');
        return;
      }

      this.envoiEnCours.set(true);
      this.auth.activerCompte(token).pipe(
        finalize(() => this.envoiEnCours.set(false))
      ).subscribe({
        next: () => this.active.set(true),
        error: (error: { status?: number }) => this.erreur.set(
          error.status === 400
            ? 'Ce lien est invalide, expiré ou déjà utilisé. Demandez un nouveau lien à l’administrateur.'
            : 'L’activation est momentanément impossible. Réessayez.'
        )
      });
    });
  }
}
