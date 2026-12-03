import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { catchError, of } from 'rxjs';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';
import { AuthService } from '../../core/auth/auth.service';
import { CartService } from '../../core/cart/cart.service';

type FamilleCode = 'air' | 'huile' | 'gasoil' | 'habitacle';

const ORDRE_FILTRES_AIR = new Map(
  ['fa182', 'fa028', 'fa170', 'fa928', 'fa006', 'fa092', 'fa027', 'fa530', 'fa016', 'fa591']
    .map((reference, index) => [reference, index])
);

const ORDRE_FILTRES_HUILE = new Map(
  [
    'do225', 'do1800', 'do1801', 'fc58', 'fc25', 'do218', '90915-yzzb2',
    '26320-2u000', '26320-2f000', 'md069782', 'fc95', 'fc28', 'fc08', 'fc17', 'fc21'
  ].map((reference, index) => [reference, index])
);

const ORDRE_FILTRES_GASOIL = new Map(
  ['fc50', 'fc38', 'fc90', '190197', 'kc63', '31922-2b900', '31922-2e900', 'fc29']
    .map((reference, index) => [reference, index])
);

interface Equivalence {
  marque: string;
  reference: string;
}

interface ProduitCatalogue {
  referenceCasak: string;
  famille: FamilleCode;
  designation: string;
  oem: string[];
  images: string[];
  equivalences: Equivalence[];
  applications: string;
}

interface ProduitCatalogueBrut {
  referenceCasak: string;
  famille: FamilleCode;
  designation: string;
  oem?: unknown;
  images?: unknown;
  equivalences?: unknown;
  applications?: string;
}

@Component({
  selector: 'app-catalogue',
  imports: [SiteHeaderComponent],
  templateUrl: './catalogue.component.html',
  styleUrl: './catalogue.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CatalogueComponent {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly cart = inject(CartService);

  protected readonly compte = inject(AuthService).compte;
  protected readonly articleAjoute = signal('');
  protected readonly produits = signal<ProduitCatalogue[]>([]);
  protected readonly recherche = signal('');
  protected readonly familleActive = signal<FamilleCode | 'tous'>('tous');
  protected readonly chargement = signal(true);
  protected readonly erreur = signal(false);

  protected readonly familles: ReadonlyArray<{ code: FamilleCode; nom: string; description: string }> = [
    { code: 'air', nom: 'Filtres à air', description: 'Admission et protection moteur' },
    { code: 'huile', nom: 'Filtres à huile', description: 'Lubrification et longévité moteur' },
    { code: 'gasoil', nom: 'Filtres à gasoil', description: 'Protection du système d’injection' },
    { code: 'habitacle', nom: 'Filtres d’habitacle', description: 'Confort et qualité de l’air intérieur' }
  ];

  protected readonly resultats = computed(() => {
    const terme = this.recherche().trim().toLocaleLowerCase('fr');
    const termeReference = this.normaliserReference(terme);
    const famille = this.familleActive();
    const resultats = this.produits().filter((produit) => {
      if (famille !== 'tous' && produit.famille !== famille) return false;
      if (!terme) return true;
      const references = [
        produit.referenceCasak,
        ...produit.oem,
        ...produit.equivalences.map(({ reference }) => reference)
      ];
      const indexRecherche = [
        produit.referenceCasak,
        produit.designation,
        produit.applications,
        ...produit.oem,
        ...produit.equivalences.map(({ marque, reference }) => `${marque} ${reference}`)
      ].join(' ').toLocaleLowerCase('fr');
      const indexReferences = references.map((reference) => this.normaliserReference(reference)).join(' ');
      return indexRecherche.includes(terme) || indexReferences.includes(termeReference);
    });
    if (famille === 'tous' || famille === 'habitacle') return resultats;
    const ordreFamille = famille === 'air'
      ? ORDRE_FILTRES_AIR
      : famille === 'huile' ? ORDRE_FILTRES_HUILE : ORDRE_FILTRES_GASOIL;
    return resultats.sort((a, b) => {
      const ordreA = ordreFamille.get(this.normaliserReference(a.referenceCasak));
      const ordreB = ordreFamille.get(this.normaliserReference(b.referenceCasak));
      if (ordreA === undefined) return ordreB === undefined ? 0 : 1;
      if (ordreB === undefined) return -1;
      return ordreA - ordreB;
    });
  });

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      this.recherche.set(params.get('q') ?? '');
      const famille = params.get('famille');
      if (famille === 'air' || famille === 'huile' || famille === 'gasoil' || famille === 'habitacle') {
        this.familleActive.set(famille);
      }
    });
    if (!isPlatformBrowser(this.platformId)) return;
    this.http.get<ProduitCatalogueBrut[]>('/catalogue/produits.json').pipe(
      catchError(() => {
        this.erreur.set(true);
        return of([]);
      })
    ).subscribe((produits) => {
      this.produits.set(produits.map((produit) => this.normaliserProduit(produit)));
      this.chargement.set(false);
    });
  }

  protected choisirFamille(famille: FamilleCode | 'tous'): void {
    this.familleActive.set(famille);
  }

  protected mettreAJourRecherche(event: Event): void {
    this.recherche.set((event.target as HTMLInputElement).value);
  }

  protected effacerRecherche(): void {
    this.recherche.set('');
  }

  protected nomFamille(code: FamilleCode): string {
    return this.familles.find((famille) => famille.code === code)?.nom ?? code;
  }

  protected equivalencesHorsOem(produit: ProduitCatalogue): Equivalence[] {
    return produit.equivalences.filter(({ marque }) => marque !== 'OEM');
  }

  protected ajouterAuPanier(produit: ProduitCatalogue): void {
    this.cart.ajouter({
      referenceCasak: produit.referenceCasak,
      designation: produit.designation,
      image: produit.images[0] ?? null
    });
    this.articleAjoute.set(produit.referenceCasak);
  }

  private normaliserProduit(produit: ProduitCatalogueBrut): ProduitCatalogue {
    return {
      referenceCasak: produit.referenceCasak,
      famille: produit.famille,
      designation: produit.designation,
      oem: this.normaliserListeTexte(produit.oem),
      images: this.normaliserListeTexte(produit.images),
      equivalences: this.normaliserEquivalences(produit.equivalences),
      applications: produit.applications ?? ''
    };
  }

  private normaliserReference(reference: string): string {
    return reference.toLocaleLowerCase('fr').replace(/\s+/g, '');
  }

  private normaliserListeTexte(value: unknown): string[] {
    const valeurs = Array.isArray(value) ? value : value == null ? [] : [value];
    return valeurs.filter((valeur): valeur is string => typeof valeur === 'string');
  }

  private normaliserEquivalences(value: unknown): Equivalence[] {
    const liste = Array.isArray(value)
      ? value
      : value && typeof value === 'object' && 'value' in value && Array.isArray(value.value)
        ? value.value
        : value == null ? [] : [value];
    return liste.filter((equivalence): equivalence is Equivalence =>
      typeof equivalence === 'object' && equivalence !== null &&
      'marque' in equivalence && typeof equivalence.marque === 'string' &&
      'reference' in equivalence && typeof equivalence.reference === 'string'
    );
  }
}
