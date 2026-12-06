import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Usuario } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { EventoService } from '../core/services/evento.service';
import { PetService } from '../core/services/pet.service';
import { PwaService } from '../core/services/pwa.service';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent {
  @Input() perfil: string | null = null;
  @Input() nome: string | null = null;

  readonly currentUser$: Observable<Usuario | null>;
  readonly canInstall$: Observable<boolean>;

  constructor(
    private readonly authService: AuthService,
    private readonly petService: PetService,
    private readonly eventoService: EventoService,
    private readonly pwaService: PwaService,
    private readonly router: Router
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.canInstall$ = this.pwaService.canInstall$;
  }

  getHomeRoute(user: Usuario | null): string {
    const activePerfil = user?.perfil ?? this.perfil;
    return activePerfil === 'Entidade Parceira' ? '/app-home-entidade' : '/app-home-tutor';
  }

  getDisplayName(user: Usuario | null): string {
    return user?.nome ?? this.nome ?? '';
  }

  instalarApp(): void {
    void this.pwaService.promptInstall();
  }

  sair(): void {
    this.petService.clearState();
    this.eventoService.clearState();
    this.authService.logout();
    void this.router.navigate(['/']);
  }
}
