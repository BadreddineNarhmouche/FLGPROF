import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogueComponent } from './catalogue.component';

describe('CatalogueComponent', () => {
  async function chargerCatalogue(produits: object[]) {
    await TestBed.configureTestingModule({
      imports: [CatalogueComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(CatalogueComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/catalogue/produits.json').flush(produits);
    fixture.detectChanges();
    return { fixture, http };
  }

  it('trouve une référence même si la recherche contient des espaces', async () => {
    const { fixture, http } = await chargerCatalogue([{
      referenceCasak: 'FLG1500A098',
      famille: 'air',
      designation: 'Filtre à air',
      oem: ['1500A098'],
      images: [],
      equivalences: [],
      applications: ''
    }]);

    const recherche = fixture.nativeElement.querySelector('#catalogue-search') as HTMLInputElement;
    recherche.value = '1500 A098';
    recherche.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('FLG1500A098');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune référence trouvée.');
    http.verify();
  });

  it('affiche les dix filtres à air demandés en premier et dans le bon ordre', async () => {
    const references = ['FA591', 'FA 016', 'FA530', 'FA027', 'FA092', 'FA006', 'FA928', 'FA170', 'FA028', 'FA 182', 'FA001'];
    const { fixture, http } = await chargerCatalogue(references.map((reference) => ({
      referenceCasak: reference,
      famille: 'air',
      designation: 'Filtre à air',
      oem: [],
      images: [],
      equivalences: [],
      applications: ''
    })));

    const boutons = fixture.nativeElement.querySelectorAll('.family-tabs button') as NodeListOf<HTMLButtonElement>;
    const boutonAir = Array.from(boutons)
      .find((button) => button.textContent.includes('Filtres à air')) as HTMLButtonElement;
    boutonAir.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(boutonAir.classList.contains('active')).toBe(true);
    const titres = fixture.nativeElement.querySelectorAll('.product-card h3') as NodeListOf<HTMLHeadingElement>;
    const cartes = Array.from(titres)
      .map((titre) => titre.textContent.trim());
    expect(cartes.slice(0, 10)).toEqual([
      'FA 182', 'FA028', 'FA170', 'FA928', 'FA006',
      'FA092', 'FA027', 'FA530', 'FA 016', 'FA591'
    ]);
    expect(cartes[10]).toBe('FA001');
    http.verify();
  });

  it('affiche les filtres à huile disponibles en premier dans l’ordre demandé', async () => {
    const references: Array<[string, 'huile' | 'gasoil']> = [
      ['FC 21', 'huile'], ['FC 17', 'huile'], ['FC 08', 'huile'], ['FC 28', 'huile'],
      ['FC 95', 'huile'], ['MD069782', 'huile'], ['26320-2F000', 'huile'],
      ['26320-2U000', 'huile'], ['90915-YZZB2', 'huile'], ['DO 218', 'huile'],
      ['FC 25', 'huile'], ['FC 58', 'huile'], ['DO 1801', 'huile'], ['DO 1800', 'huile'],
      ['DO 225', 'huile'], ['FC 50', 'gasoil']
    ];
    const { fixture, http } = await chargerCatalogue(references.map(([reference, famille]) => ({
      referenceCasak: reference,
      famille,
      designation: 'Filtre',
      oem: [],
      images: [],
      equivalences: [],
      applications: ''
    })));

    const boutons = fixture.nativeElement.querySelectorAll('.family-tabs button') as NodeListOf<HTMLButtonElement>;
    const boutonHuile = Array.from(boutons)
      .find((button) => button.textContent.includes('Filtres à huile')) as HTMLButtonElement;
    boutonHuile.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    const titres = fixture.nativeElement.querySelectorAll('.product-card h3') as NodeListOf<HTMLHeadingElement>;
    const cartes = Array.from(titres).map((titre) => titre.textContent.trim());
    expect(cartes).toEqual([
      'DO 225', 'DO 1800', 'DO 1801', 'FC 58', 'FC 25', 'DO 218',
      '90915-YZZB2', '26320-2U000', '26320-2F000', 'MD069782',
      'FC 95', 'FC 28', 'FC 08', 'FC 17', 'FC 21'
    ]);
    http.verify();
  });

  it('affiche les filtres à gasoil disponibles en premier dans l’ordre demandé', async () => {
    const references = ['FC 29', '31922-2E900', '31922-2B900', '190197', 'FC 90', 'FC 38', 'FC 50', 'OTHER'];
    const { fixture, http } = await chargerCatalogue(references.map((reference) => ({
      referenceCasak: reference,
      famille: 'gasoil',
      designation: 'Filtre gasoil',
      oem: [],
      images: [],
      equivalences: [],
      applications: ''
    })));

    const boutons = fixture.nativeElement.querySelectorAll('.family-tabs button') as NodeListOf<HTMLButtonElement>;
    const boutonGasoil = Array.from(boutons)
      .find((button) => button.textContent.includes('Filtres à gasoil')) as HTMLButtonElement;
    boutonGasoil.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    const titres = fixture.nativeElement.querySelectorAll('.product-card h3') as NodeListOf<HTMLHeadingElement>;
    const cartes = Array.from(titres).map((titre) => titre.textContent.trim());
    expect(cartes).toEqual([
      'FC 50', 'FC 38', 'FC 90', '190197', '31922-2B900', '31922-2E900', 'FC 29', 'OTHER'
    ]);
    http.verify();
  });
});
