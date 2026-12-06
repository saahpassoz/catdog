import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { Animal, Evento } from '../core/models';
import { EventoService } from '../core/services/evento.service';
import { PetService } from '../core/services/pet.service';
import { PetComponent } from './pet.component';

describe('PetComponent', () => {
  let component: PetComponent;
  let fixture: ComponentFixture<PetComponent>;
  let petService: PetService;
  let httpMock: HttpTestingController;

  const mockPet: Animal = {
    id: 1,
    nome: 'Bento',
    especie: 'Cão',
    raca: 'Golden Retriever',
    peso: 28.4,
    dataNascimento: '2021-05-14T00:00:00Z',
    fotoUrl: null,
    usuarioId: 1
  };

  const mockEventos: Evento[] = [
    {
      id: 100,
      dataEvento: '2026-12-01T14:00:00Z',
      animalId: 1,
      animalNome: 'Bento',
      tipoEventoId: 1,
      tipoEventoNome: 'Saúde',
      entidadeId: 1,
      entidadeNome: 'Clínica Vida Animal',
      legenda: 'Vacina V10 aplicada',
      fotoUrl: null,
      criadoPorUsuarioId: 1,
      criadoPorPerfil: 'Tutor(a)'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      declarations: [PetComponent],
      providers: [PetService, EventoService]
    }).compileComponents();

    petService = TestBed.inject(PetService);
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load events from API when a pet is selected and allow deletion', () => {
    petService.selectPet(mockPet);

    const req = httpMock.expectOne(`${environment.apiUrl}/eventos?animalId=1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockEventos);

    component.requestDelete(100);
    component.confirmDelete(100);

    const delReq = httpMock.expectOne(`${environment.apiUrl}/eventos/100`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);

    expect(component.confirmDeleteId).toBeNull();
  });
});
