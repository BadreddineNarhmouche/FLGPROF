import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Commande, OrdersService } from '../../core/orders/orders.service';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-commandes',
  imports: [DatePipe, SiteHeaderComponent],
  templateUrl: './commandes.component.html',
  styleUrl: './commandes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommandesComponent implements OnInit {
  private readonly orders = inject(OrdersService);
  protected readonly commandes = signal<Commande[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal('');

  ngOnInit(): void {
    this.chargerCommandes();
  }

  protected chargerCommandes(): void {
    this.erreur.set('');
    this.chargement.set(true);
    this.orders.lister().pipe(
      finalize(() => this.chargement.set(false))
    ).subscribe({
      next: (commandes) => this.commandes.set(commandes),
      error: () => this.erreur.set('Impossible de charger les commandes. Vérifiez votre connexion administrateur.')
    });
  }
}
