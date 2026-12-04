import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Commande, OrdersService } from '../../core/orders/orders.service';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-historique',
  imports: [DatePipe, RouterLink, SiteHeaderComponent],
  templateUrl: './historique.component.html',
  styleUrl: './historique.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistoriqueComponent implements OnInit {
  private readonly orders = inject(OrdersService);
  protected readonly commandes = signal<Commande[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal('');

  ngOnInit(): void {
    this.orders.mesCommandes().pipe(
      finalize(() => this.chargement.set(false))
    ).subscribe({
      next: (commandes) => this.commandes.set(commandes),
      error: () => this.erreur.set(
        'Impossible de charger votre historique. Reconnectez-vous puis réessayez.'
      )
    });
  }
}
