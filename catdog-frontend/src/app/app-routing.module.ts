import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { EventoComponent } from './evento/evento.component';
import { HomeEntidadeComponent } from './home/home-entidade/home-entidade.component';
import { HomeTutorComponent } from './home/home-tutor/home-tutor.component';
import { LoginComponent } from './login/login.component';
import { PetComponent } from './pet/pet.component';

const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'app-home-tutor', component: HomeTutorComponent, canActivate: [AuthGuard] },
  { path: 'app-home-entidade', component: HomeEntidadeComponent, canActivate: [AuthGuard] },
  { path: 'app-evento', component: EventoComponent, canActivate: [AuthGuard] },
  { path: 'app-pet', component: PetComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
