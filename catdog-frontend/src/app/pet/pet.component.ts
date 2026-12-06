import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable, Subscription } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { Animal, Evento, TipoEvento } from '../core/models';
import { EventoService } from '../core/services/evento.service';
import { PetService } from '../core/services/pet.service';

interface TimelineViewModel {
  pet: Animal | null;
  eventos: Evento[];
  totalForPet: number;
  hasActiveFilters: boolean;
}

@Component({
  selector: 'app-pet',
  templateUrl: './pet.component.html',
  styleUrls: ['./pet.component.css']
})
export class PetComponent implements OnInit, OnDestroy {
  readonly tiposEvento$: Observable<TipoEvento[]> = this.eventoService.tiposEvento$;
  readonly loading$: Observable<boolean> = this.eventoService.loading$;
  readonly error$: Observable<string | null> = this.eventoService.error$;

  private readonly selectedTipoSubject = new BehaviorSubject<string>('');
  private readonly searchTermSubject = new BehaviorSubject<string>('');
  private readonly sub = new Subscription();

  selectedTipoId = '';
  searchTerm = '';
  confirmDeleteId: number | null = null;
  deletingId: number | null = null;

  readonly vm$: Observable<TimelineViewModel> = combineLatest([
    this.petService.selectedPet$,
    this.eventoService.eventos$,
    this.selectedTipoSubject,
    this.searchTermSubject
  ]).pipe(
    map(([pet, eventos, tipoId, query]) => {
      if (!pet) {
        return { pet: null, eventos: [], totalForPet: 0, hasActiveFilters: false };
      }

      const petEventos = eventos.filter((e) => e.animalId === pet.id);
      const normalizedQuery = query.trim().toLowerCase();
      const parsedTipoId = tipoId ? Number(tipoId) : null;

      const filtered = petEventos.filter((e) => {
        if (parsedTipoId !== null && e.tipoEventoId !== parsedTipoId) {
          return false;
        }
        if (normalizedQuery) {
          const haystack = `${e.legenda} ${e.entidadeNome ?? ''} ${e.tipoEventoNome}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        }
        return true;
      });

      return {
        pet,
        eventos: filtered,
        totalForPet: petEventos.length,
        hasActiveFilters: Boolean(parsedTipoId !== null || normalizedQuery)
      };
    })
  );

  constructor(
    private readonly petService: PetService,
    private readonly eventoService: EventoService
  ) {}

  ngOnInit(): void {
    this.sub.add(
      this.petService.selectedPet$
        .pipe(distinctUntilChanged((a, b) => a?.id === b?.id))
        .subscribe((pet) => {
          if (pet) {
            this.eventoService.loadEventos({ animalId: pet.id }).subscribe({
              error: () => undefined
            });
          }
        })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  reloadEventos(): void {
    const pet = this.petService.getSelectedPetSnapshot();
    if (pet) {
      this.eventoService.loadEventos({ animalId: pet.id }).subscribe({ error: () => undefined });
    }
  }

  getTipo(id: number): TipoEvento {
    return this.eventoService.getTipoEventoById(id);
  }

  onTipoChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedTipoId = value;
    this.selectedTipoSubject.next(value);
  }

  onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm = value;
    this.searchTermSubject.next(value);
  }

  clearFilters(): void {
    this.selectedTipoId = '';
    this.searchTerm = '';
    this.selectedTipoSubject.next('');
    this.searchTermSubject.next('');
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
