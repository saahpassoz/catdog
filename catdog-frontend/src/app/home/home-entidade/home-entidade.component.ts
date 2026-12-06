import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Evento, TipoEvento, Usuario } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { EventoService } from '../../core/services/evento.service';
import { PetService } from '../../core/services/pet.service';

@Component({
  selector: 'app-home-entidade',
  templateUrl: './home-entidade.component.html',
  styleUrls: ['./home-entidade.component.css']
})
export class HomeEntidadeComponent implements OnInit {
  readonly currentUser$: Observable<Usuario | null> = this.authService.currentUser$;
  readonly eventos$: Observable<Evento[]> = this.eventoService.eventos$;
  readonly loading$: Observable<boolean> = this.eventoService.loading$;
  readonly error$: Observable<string | null> = this.eventoService.error$;

  confirmDeleteId: number | null = null;
  deletingId: number | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly eventoService: EventoService,
    private readonly petService: PetService
  ) {}

  ngOnInit(): void {
    this.loadWorkspace();
  }

  loadWorkspace(): void {
    const entidadeId = this.authService.currentUserValue?.entidadeId ?? undefined;
    this.petService.loadPets().subscribe({ error: () => undefined });
    this.eventoService.loadCatalogs().subscribe({ error: () => undefined });
    this.eventoService
      .loadEventos(entidadeId ? { entidadeId } : undefined)
      .subscribe({ error: () => undefined });
  }

  getTipo(id: number): TipoEvento {
    return this.eventoService.getTipoEventoById(id);
  }

  requestDelete(eventoId: number): void {
    this.confirmDeleteId = eventoId;
  }

  cancelDelete(): void {
    this.confirmDeleteId = null;
  }

  confirmDelete(eventoId: number): void {
    if (this.deletingId !== null) {
      return;
    }
    this.deletingId = eventoId;
    this.eventoService.deleteEvento(eventoId).subscribe({
      next: () => {
        this.confirmDeleteId = null;
        this.deletingId = null;
      },
      error: () => {
        this.deletingId = null;
      }
    });
  }

  trackByEventoId(_index: number, evento: Evento): number {
    return evento.id;
  }
}
