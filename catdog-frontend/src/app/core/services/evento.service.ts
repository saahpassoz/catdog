import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin, Observable, throwError } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Entidade,
  Evento,
  EventoCreateDto,
  EventoQueryParams,
  TipoEvento
} from '../models';
import { extractApiErrorMessage } from '../utils/api-error.util';

const FALLBACK_TIPO: TipoEvento = {
  id: 0,
  nome: 'Evento',
  icone: 'pi pi-bookmark',
  cor: '#4F474C',
  corFundo: '#F2EFE9'
};

@Injectable({
  providedIn: 'root'
})
export class EventoService {
  private readonly tiposEventoSubject = new BehaviorSubject<TipoEvento[]>([]);
  readonly tiposEvento$: Observable<TipoEvento[]> = this.tiposEventoSubject.asObservable();

  private readonly entidadesSubject = new BehaviorSubject<Entidade[]>([]);
  readonly entidades$: Observable<Entidade[]> = this.entidadesSubject.asObservable();

  private readonly eventosSubject = new BehaviorSubject<Evento[]>([]);
  readonly eventos$: Observable<Evento[]> = this.eventosSubject.asObservable();

  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();

  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  readonly error$: Observable<string | null> = this.errorSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  getEventosSnapshot(): Evento[] {
    return this.eventosSubject.value;
  }

  getTiposEventoSnapshot(): TipoEvento[] {
    return this.tiposEventoSubject.value;
  }

  getEntidadesSnapshot(): Entidade[] {
    return this.entidadesSubject.value;
  }

  getTipoEventoById(id: number): TipoEvento {
    return (
      this.tiposEventoSubject.value.find((t) => t.id === Number(id)) ?? FALLBACK_TIPO
    );
  }

  loadCatalogs(): Observable<{ tiposEvento: TipoEvento[]; entidades: Entidade[] }> {
    return forkJoin({
      tiposEvento: this.http.get<TipoEvento[]>(`${environment.apiUrl}/tipos-evento`),
      entidades: this.http.get<Entidade[]>(`${environment.apiUrl}/entidades`)
    }).pipe(
      tap(({ tiposEvento, entidades }) => {
        this.tiposEventoSubject.next(Array.isArray(tiposEvento) ? tiposEvento : []);
        this.entidadesSubject.next(Array.isArray(entidades) ? entidades : []);
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível carregar os catálogos de tipos e parceiros.')
        );
        return throwError(() => err);
      })
    );
  }

  loadEventos(query?: EventoQueryParams): Observable<Evento[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let params = new HttpParams();
    if (query?.animalId !== undefined && query.animalId !== null) {
      params = params.set('animalId', String(query.animalId));
    }
    if (query?.tipoEventoId !== undefined && query.tipoEventoId !== null) {
      params = params.set('tipoEventoId', String(query.tipoEventoId));
    }
    if (query?.entidadeId !== undefined && query.entidadeId !== null) {
      params = params.set('entidadeId', String(query.entidadeId));
    }
    if (query?.busca && query.busca.trim()) {
      params = params.set('busca', query.busca.trim());
    }

    return this.http.get<Evento[]>(`${environment.apiUrl}/eventos`, { params }).pipe(
      tap((eventos) => {
        const sorted = this.sortDesc(Array.isArray(eventos) ? eventos : []);
        this.eventosSubject.next(sorted);
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível carregar os eventos da linha do tempo.')
        );
        return throwError(() => err);
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  addEvento(dto: EventoCreateDto): Observable<Evento> {
    this.errorSubject.next(null);
    return this.http.post<Evento>(`${environment.apiUrl}/eventos`, dto).pipe(
      tap((created) => {
        const updated = this.sortDesc([created, ...this.eventosSubject.value]);
        this.eventosSubject.next(updated);
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível registrar o evento. Tente novamente.')
        );
        return throwError(() => err);
      })
    );
  }

  deleteEvento(id: number): Observable<void> {
    this.errorSubject.next(null);
    return this.http.delete<void>(`${environment.apiUrl}/eventos/${id}`).pipe(
      tap(() => {
        const updated = this.eventosSubject.value.filter((evt) => evt.id !== id);
        this.eventosSubject.next(updated);
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível excluir o evento.')
        );
        return throwError(() => err);
      })
    );
  }

  clearState(): void {
    this.eventosSubject.next([]);
    this.loadingSubject.next(false);
    this.errorSubject.next(null);
  }

  private sortDesc(eventos: Evento[]): Evento[] {
    return [...eventos].sort(
      (a, b) => new Date(b.dataEvento).getTime() - new Date(a.dataEvento).getTime()
    );
  }
}
