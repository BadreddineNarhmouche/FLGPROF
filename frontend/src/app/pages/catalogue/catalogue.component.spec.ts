import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogueComponent } from './catalogue.component';

describe('CatalogueComponent', () => {
  it('trouve une référence même si la recherche contient des espaces', async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogueComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(CatalogueComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/catalogue/produits.json').flush([{
      referenceCasak: 'FLG1500A098',
      famille: 'air',
      designation: 'Filtre à air',
      oem: ['1500A098'],
      images: [],
      equivalences: [],
      applications: ''
    }]);
    fixture.detectChanges();

    const recherche = fixture.nativeElement.querySelector('#catalogue-search') as HTMLInputElement;
    recherche.value = '1500 A098';
    recherche.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('FLG1500A098');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune référence trouvée.');
    http.verify();
  });
});
