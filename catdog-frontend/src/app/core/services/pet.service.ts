import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Animal, AnimalCreateDto, AnimalUpdateDto, Especie } from '../models';
import { extractApiErrorMessage } from '../utils/api-error.util';

@Injectable({
  providedIn: 'root'
})
export class PetService {
  private readonly petsSubject = new BehaviorSubject<Animal[]>([]);
  readonly pets$: Observable<Animal[]> = this.petsSubject.asObservable();

  private readonly selectedPetSubject = new BehaviorSubject<Animal | null>(null);
  readonly selectedPet$: Observable<Animal | null> = this.selectedPetSubject.asObservable();

  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();

  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  readonly error$: Observable<string | null> = this.errorSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  getPetsSnapshot(): Animal[] {
    return this.petsSubject.value;
  }

  getSelectedPetSnapshot(): Animal | null {
    return this.selectedPetSubject.value;
  }

  getPetById(id: number): Animal | undefined {
    return this.petsSubject.value.find((pet) => pet.id === id);
  }

  selectPet(petOrId: Animal | number | null): void {
    if (petOrId === null || petOrId === undefined) {
      this.selectedPetSubject.next(null);
      return;
    }

    const found =
      typeof petOrId === 'number'
        ? this.petsSubject.value.find((p) => p.id === petOrId) ?? null
        : petOrId;

    this.selectedPetSubject.next(found);
  }

  loadPets(busca?: string): Observable<Animal[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let params = new HttpParams();
    if (busca && busca.trim()) {
      params = params.set('busca', busca.trim());
    }

    return this.http.get<Animal[]>(`${environment.apiUrl}/animais`, { params }).pipe(
      tap((pets) => {
        const list = Array.isArray(pets) ? pets : [];
        this.petsSubject.next(list);
        const currentSelected = this.selectedPetSubject.value;
        if (currentSelected) {
          const match = list.find((p) => p.id === currentSelected.id) ?? list[0] ?? null;
          this.selectedPetSubject.next(match);
        } else {
          this.selectedPetSubject.next(list[0] ?? null);
        }
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível carregar os pets cadastrados.')
        );
        return throwError(() => err);
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  addPet(dto: AnimalCreateDto): Observable<Animal> {
    this.errorSubject.next(null);
    return this.http.post<Animal>(`${environment.apiUrl}/animais`, dto).pipe(
      tap((created) => {
        const updated = [...this.petsSubject.value, created];
        this.petsSubject.next(updated);
        this.selectedPetSubject.next(created);
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível cadastrar o pet. Tente novamente.')
        );
        return throwError(() => err);
      })
    );
  }

  updatePet(id: number, dto: AnimalUpdateDto): Observable<Animal> {
    this.errorSubject.next(null);
    return this.http.put<Animal>(`${environment.apiUrl}/animais/${id}`, dto).pipe(
      tap((updatedPet) => {
        const updatedList = this.petsSubject.value.map((p) => (p.id === id ? updatedPet : p));
        this.petsSubject.next(updatedList);
        if (this.selectedPetSubject.value?.id === id) {
          this.selectedPetSubject.next(updatedPet);
        }
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível atualizar os dados do pet.')
        );
        return throwError(() => err);
      })
    );
  }

  deletePet(id: number): Observable<void> {
    this.errorSubject.next(null);
    return this.http.delete<void>(`${environment.apiUrl}/animais/${id}`).pipe(
      tap(() => {
        const updated = this.petsSubject.value.filter((pet) => pet.id !== id);
        this.petsSubject.next(updated);
        if (this.selectedPetSubject.value?.id === id) {
          this.selectedPetSubject.next(updated[0] ?? null);
        }
      }),
      catchError((err) => {
        this.errorSubject.next(
          extractApiErrorMessage(err, 'Não foi possível remover o pet.')
        );
        return throwError(() => err);
      })
    );
  }

  getDefaultPhotoForSpecies(especie: Especie): string {
    if (especie === 'Gato') {
      return 'assets/imagens/gato.jpg';
    }
    return 'assets/imagens/cachorro.jpg';
  }

  clearState(): void {
    this.petsSubject.next([]);
    this.selectedPetSubject.next(null);
    this.loadingSubject.next(false);
    this.errorSubject.next(null);
  }
}
