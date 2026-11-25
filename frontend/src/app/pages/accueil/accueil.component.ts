import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

interface FamilleFiltre {
  readonly titre: string;
  readonly description: string;
  readonly icone: string;
  readonly avantages: readonly string[];
  readonly classe: string;
  readonly codeCatalogue: 'air' | 'huile' | 'gasoil' | 'habitacle';
}

@Component({
  selector: 'app-accueil',
  templateUrl: './accueil.component.html',
  styleUrl: './accueil.component.scss',
  imports: [RouterLink, SiteHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccueilComponent {

  protected readonly familles: readonly FamilleFiltre[] = [
    { titre: 'Filtres à air', description: 'Un air propre pour préserver la puissance et la durée de vie du moteur.', icone: '✦', avantages: ['Haute efficacité', 'Grande rétention', 'Longue durée'], classe: 'air', codeCatalogue: 'air' },
    { titre: 'Filtres à huile', description: 'Une filtration précise pour protéger chaque composant de lubrification.', icone: '◉', avantages: ['Protège les composants', 'Haute précision', 'Durable'], classe: 'huile', codeCatalogue: 'huile' },
    { titre: 'Filtres à gasoil', description: 'Une protection fiable du circuit carburant et de l’injection.', icone: '◈', avantages: ['Élimine les impuretés', 'Protège l’injection', 'Sépare l’eau'], classe: 'gasoil', codeCatalogue: 'gasoil' },
    { titre: 'Filtres d’habitacle', description: 'Un air plus sain dans l’habitacle, pour chaque trajet.', icone: '☁', avantages: ['Poussières et pollen', 'Charbon actif en option', 'Confort'], classe: 'habitacle', codeCatalogue: 'habitacle' }
  ];

}
