import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';
import { Animal, Especie, UploadResponseDto } from '../../core/models';
import { EventoService } from '../../core/services/evento.service';
import { PetService } from '../../core/services/pet.service';
import { UploadService } from '../../core/services/upload.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-home-tutor',
  templateUrl: './home-tutor.component.html',
  styleUrls: ['./home-tutor.component.css']
})
export class HomeTutorComponent implements OnInit {
  readonly pets$: Observable<Animal[]> = this.petService.pets$;
  readonly selectedPet$: Observable<Animal | null> = this.petService.selectedPet$;
  readonly loading$: Observable<boolean> = this.petService.loading$;
  readonly error$: Observable<string | null> = this.petService.error$;
  readonly especies: Especie[] = ['Cão', 'Gato', 'Outro'];
  readonly todayIso: string = new Date().toISOString().slice(0, 10);

  isNewPetModalOpen = false;
  isProcessingPhoto = false;
  isSavingPet = false;
  photoPreview: string | null = null;
  photoError: string | null = null;
  submitError: string | null = null;
  newPetForm!: FormGroup;

  private selectedPhotoBlob: Blob | null = null;
  private selectedPhotoFilename = 'pet.jpg';

  constructor(
    private readonly petService: PetService,
    private readonly eventoService: EventoService,
    private readonly uploadService: UploadService,
    private readonly fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.newPetForm = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      especie: ['Cão' as Especie, [Validators.required]],
      raca: ['', [Validators.maxLength(60)]],
      peso: [null, [Validators.required, Validators.min(0.1), Validators.max(150)]],
      dataNascimento: [this.todayIso, [Validators.required]]
    });

    this.loadInitialData();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isNewPetModalOpen && !this.isSavingPet) {
      this.closeNewPetModal();
    }
  }

  loadInitialData(): void {
    this.petService.loadPets().subscribe({ error: () => undefined });
    this.eventoService.loadCatalogs().subscribe({ error: () => undefined });
  }

  selectPet(pet: Animal): void {
    this.petService.selectPet(pet);
  }

  getPetPhoto(pet: Animal): string {
    return pet.fotoUrl || this.petService.getDefaultPhotoForSpecies(pet.especie);
  }

  openNewPetModal(): void {
    this.newPetForm.reset({
      nome: '',
      especie: 'Cão',
      raca: '',
      peso: null,
      dataNascimento: this.todayIso
    });
    this.photoPreview = null;
    this.selectedPhotoBlob = null;
    this.photoError = null;
    this.submitError = null;
    this.isNewPetModalOpen = true;
  }

  closeNewPetModal(): void {
    this.isNewPetModalOpen = false;
    this.photoError = null;
    this.submitError = null;
  }

  setEspecie(especie: Especie): void {
    this.newPetForm.patchValue({ especie });
  }

  onPetPhotoSelected(event: Event): void {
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
      .compressImage(file, 600, 0.78)
      .then((result) => {
        this.photoPreview = result.previewUrl;
        this.selectedPhotoBlob = result.blob;
        this.selectedPhotoFilename = result.filename;
      })
      .catch(() => {
        this.photoError = 'Não foi possível processar esta imagem. Tente outra foto.';
      })
      .finally(() => {
        this.isProcessingPhoto = false;
      });
  }

  removePhoto(): void {
    this.photoPreview = null;
    this.selectedPhotoBlob = null;
    this.photoError = null;
  }

  submitNewPet(): void {
    if (this.newPetForm.invalid || this.isProcessingPhoto || this.isSavingPet) {
      this.newPetForm.markAllAsTouched();
      return;
    }

    this.submitError = null;
    this.isSavingPet = true;

    const raw = this.newPetForm.value;
    const birthIso = `${String(raw.dataNascimento).slice(0, 10)}T00:00:00Z`;

    const upload$: Observable<UploadResponseDto | null> = this.selectedPhotoBlob
      ? this.uploadService.uploadImage(this.selectedPhotoBlob, this.selectedPhotoFilename)
      : of(null);

    upload$
      .pipe(
        switchMap((uploadRes) =>
          this.petService.addPet({
            nome: String(raw.nome).trim(),
            especie: raw.especie as Especie,
            raca: String(raw.raca || '').trim() || 'Sem raça definida',
            peso: Number(raw.peso),
            dataNascimento: birthIso,
            fotoUrl: uploadRes?.url ?? null
          })
        ),
        finalize(() => (this.isSavingPet = false))
      )
      .subscribe({
        next: () => {
          this.closeNewPetModal();
        },
        error: (err) => {
          this.submitError = extractApiErrorMessage(
            err,
            'Não foi possível cadastrar o pet. Tente novamente.'
          );
        }
      });
  }

  formatAge(isoDate: string): string {
    if (!isoDate) {
      return '';
    }
    const datePart = isoDate.slice(0, 10);
    const birth = new Date(`${datePart}T00:00:00`);
    if (Number.isNaN(birth.getTime())) {
      return '';
    }

    const now = new Date();
    let months =
      (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    if (now.getDate() < birth.getDate()) {
      months -= 1;
    }

    if (months < 1) {
      return 'Recém-nascido';
    }
    if (months < 12) {
      return months === 1 ? '1 mês' : `${months} meses`;
    }

    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    const yearLabel = years === 1 ? '1 ano' : `${years} anos`;
    if (remMonths === 0) {
      return yearLabel;
    }
    const monthLabel = remMonths === 1 ? '1 mês' : `${remMonths} meses`;
    return `${yearLabel} e ${monthLabel}`;
  }

  trackByPetId(_index: number, pet: Animal): number {
    return pet.id;
  }
}
