import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, of, Subscription } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';
import { Animal, Entidade, Evento, TipoEvento, UploadResponseDto } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { EventoService } from '../core/services/evento.service';
import { PetService } from '../core/services/pet.service';
import { UploadService } from '../core/services/upload.service';
import { extractApiErrorMessage } from '../core/utils/api-error.util';

@Component({
  selector: 'app-evento',
  templateUrl: './evento.component.html',
  styleUrls: ['./evento.component.css']
})
export class EventoComponent implements OnInit, OnDestroy {
  @Input() embedded = false;
  @Output() eventoSalvo = new EventEmitter<Evento>();

  readonly pets$: Observable<Animal[]> = this.petService.pets$;
  readonly tiposEvento$: Observable<TipoEvento[]> = this.eventoService.tiposEvento$;
  readonly entidadesParceiras$: Observable<Entidade[]> = this.eventoService.entidades$;

  eventoForm!: FormGroup;
  isEntidadePerfil = false;
  entidadeAtualNome = '';
  photoPreview: string | null = null;
  photoError: string | null = null;
  submitError: string | null = null;
  isProcessingPhoto = false;
  isSaving = false;
  savedPetName: string | null = null;

  private selectedPhotoBlob: Blob | null = null;
  private selectedPhotoFilename = 'evento.jpg';
  private readonly sub = new Subscription();

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly petService: PetService,
    private readonly eventoService: EventoService,
    private readonly authService: AuthService,
    private readonly uploadService: UploadService
  ) {}

  ngOnInit(): void {
    const selectedPet =
      this.petService.getSelectedPetSnapshot() ?? this.petService.getPetsSnapshot()[0] ?? null;
    const initialTipo = this.eventoService.getTiposEventoSnapshot()[0];

    this.eventoForm = this.fb.group({
      animalId: [selectedPet ? String(selectedPet.id) : '', [Validators.required]],
      dataEvento: [this.toLocalDateTimeInput(new Date()), [Validators.required]],
      tipoEventoId: [initialTipo ? String(initialTipo.id) : '', [Validators.required]],
      entidadeId: [''],
      legenda: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]]
    });

    if (this.petService.getPetsSnapshot().length === 0) {
      this.petService.loadPets().subscribe({ error: () => undefined });
    }
    if (
      this.eventoService.getTiposEventoSnapshot().length === 0 ||
      this.eventoService.getEntidadesSnapshot().length === 0
    ) {
      this.eventoService.loadCatalogs().subscribe({ error: () => undefined });
    }

    this.sub.add(
      this.authService.currentUser$.subscribe((user) => {
        this.isEntidadePerfil = user?.perfil === 'Entidade Parceira';
        this.entidadeAtualNome = user?.nome ?? '';
        if (this.isEntidadePerfil && user?.entidadeId) {
          this.eventoForm.patchValue({ entidadeId: String(user.entidadeId) });
        }
      })
    );

    this.sub.add(
      this.petService.pets$.subscribe((pets) => {
        if (!this.eventoForm.get('animalId')?.value && pets.length > 0) {
          this.eventoForm.patchValue({ animalId: String(pets[0].id) });
        }
      })
    );

    this.sub.add(
      this.eventoService.tiposEvento$.subscribe((tipos) => {
        if (!this.eventoForm.get('tipoEventoId')?.value && tipos.length > 0) {
          this.eventoForm.patchValue({ tipoEventoId: String(tipos[0].id) });
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.photoError = 'Selecione um arquivo de imagem válido.';
      input.value = '';
      return;
    }

    this.photoError = null;
    this.isProcessingPhoto = true;

    this.uploadService
      .compressImage(file, 800, 0.78)
      .then((result) => {
        this.photoPreview = result.previewUrl;
        this.selectedPhotoBlob = result.blob;
        this.selectedPhotoFilename = result.filename;
      })
      .catch(() => {
        this.photoError = 'Não foi possível processar esta foto. Tente outra imagem.';
      })
      .finally(() => {
        this.isProcessingPhoto = false;
      });
  }

  removePhoto(fileInput?: HTMLInputElement): void {
    this.photoPreview = null;
    this.selectedPhotoBlob = null;
    this.photoError = null;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  salvar(fileInput?: HTMLInputElement): void {
    if (this.eventoForm.invalid || this.isProcessingPhoto || this.isSaving) {
      this.eventoForm.markAllAsTouched();
      return;
    }

    this.submitError = null;
    this.savedPetName = null;
    this.isSaving = true;

    const raw = this.eventoForm.value;
    const parsedDate = raw.dataEvento ? new Date(raw.dataEvento) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const parsedEntidadeId = raw.entidadeId ? Number(raw.entidadeId) : null;

    const upload$: Observable<UploadResponseDto | null> = this.selectedPhotoBlob
      ? this.uploadService.uploadImage(this.selectedPhotoBlob, this.selectedPhotoFilename)
      : of(null);

    upload$
      .pipe(
        switchMap((uploadRes) =>
          this.eventoService.addEvento({
            animalId: Number(raw.animalId),
            dataEvento: isoDate,
            tipoEventoId: Number(raw.tipoEventoId),
            entidadeId: parsedEntidadeId,
            legenda: String(raw.legenda).trim(),
            fotoUrl: uploadRes?.url ?? null
          })
        ),
        finalize(() => (this.isSaving = false))
      )
      .subscribe({
        next: (created) => {
          this.petService.selectPet(created.animalId);

          if (this.embedded) {
            this.savedPetName = created.animalNome;
            this.eventoSalvo.emit(created);
            this.eventoForm.patchValue({
              dataEvento: this.toLocalDateTimeInput(new Date()),
              legenda: ''
            });
            this.eventoForm.get('legenda')?.markAsUntouched();
            this.removePhoto(fileInput);
            return;
          }

          const targetRoute = this.isEntidadePerfil ? '/app-home-entidade' : '/app-home-tutor';
          void this.router.navigate([targetRoute]);
        },
        error: (err) => {
          this.submitError = extractApiErrorMessage(
            err,
            'Não foi possível salvar o evento. Verifique os dados e tente novamente.'
          );
        }
      });
  }

  private toLocalDateTimeInput(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  }
}
