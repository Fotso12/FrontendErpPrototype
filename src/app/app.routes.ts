import { Routes } from '@angular/router';
import { LoginComponent } from './component/login/login.component';
import { Home } from './component/home/home'
import { authGuard } from './guards/auth.guard';
import { UserListComponent } from './component/user-list.component/user-list.component';
import { EntrepriseListComponent } from './component/entreprise/entreprise-list.component/entreprise-list.component';
import { FilialeListComponent } from './component/filiale/filiale-list.component/filiale-list.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'utilisateurs', component: UserListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'entreprises', component: EntrepriseListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'filiales', component: FilialeListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'home', component: Home,
    canActivate: [authGuard]
  },
  {
    path: '**', redirectTo: '/login'
  }
];
