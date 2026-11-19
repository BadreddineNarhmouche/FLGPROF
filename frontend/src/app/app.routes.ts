import { Routes } from '@angular/router';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { QualiteComponent } from './pages/qualite/qualite.component';
import { QuiSommesNousComponent } from './pages/qui-sommes-nous/qui-sommes-nous.component';
import { ContactComponent } from './pages/contact/contact.component';
import { CatalogueComponent } from './pages/catalogue/catalogue.component';

export const routes: Routes = [
  { path: '', component: AccueilComponent, title: 'CASAK AUTO | FLG PRO FILTER' },
  { path: 'qualite', component: QualiteComponent, title: 'Qualité et certifications | CASAK AUTO' },
  { path: 'qui-sommes-nous', component: QuiSommesNousComponent, title: 'Qui sommes-nous | CASAK AUTO' },
  { path: 'contact', component: ContactComponent, title: 'Contact | CASAK AUTO' },
  { path: 'catalogue', component: CatalogueComponent, title: 'Catalogue filtres | CASAK AUTO' },
  { path: '**', redirectTo: '' }
];
