import { Routes } from '@angular/router';
import { CatalogueComponent } from './pages/catalogue/catalogue.component';
import { ConnexionComponent } from './pages/connexion/connexion.component';
import { ComptesComponent } from './pages/comptes/comptes.component';
import { PanierComponent } from './pages/panier/panier.component';
import { CommandesComponent } from './pages/commandes/commandes.component';
import { HistoriqueComponent } from './pages/historique/historique.component';
import { ActivationComponent } from './pages/activation/activation.component';
import { adminGuard } from './core/auth/admin.guard';
import { customerGuard } from './core/auth/customer.guard';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'connexion', component: ConnexionComponent, title: 'Connexion | CASAK AUTO' },
  { path: 'activation', component: ActivationComponent, title: 'Activation du compte | CASAK AUTO' },
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'catalogue', pathMatch: 'full' },
      { path: 'qualite', redirectTo: 'catalogue', pathMatch: 'full' },
      { path: 'qui-sommes-nous', redirectTo: 'catalogue', pathMatch: 'full' },
      { path: 'contact', redirectTo: 'catalogue', pathMatch: 'full' },
      { path: 'catalogue', component: CatalogueComponent, title: 'Catalogue filtres | CASAK AUTO' },
      { path: 'panier', component: PanierComponent, canActivate: [customerGuard], title: 'Mon panier | CASAK AUTO' },
      { path: 'mes-commandes', component: HistoriqueComponent, canActivate: [customerGuard], title: 'Mes commandes | CASAK AUTO' },
      { path: 'admin/comptes', component: ComptesComponent, canActivate: [adminGuard], title: 'Gestion des comptes | CASAK AUTO' },
      { path: 'admin/commandes', component: CommandesComponent, canActivate: [adminGuard], title: 'Commandes reçues | CASAK AUTO' },
      { path: '**', redirectTo: 'catalogue' }
    ]
  }
];
