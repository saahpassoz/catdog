import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Animal } from '../models';
import { PetService } from './pet.service';

describe('PetService', () => {
  let service: PetService;
  let httpMock: HttpTestingController;

  const mockPets: Animal[] = [
    {
      id: 1,
      nome: 'Bento',
      especie: 'Cão',
      raca: 'Golden Retriever',
      peso: 28.4,
      dataNascimento: '2021-05-14T00:00:00Z',
      fotoUrl: 'http://localhost:5044/uploads/bento.jpg',
      usuarioId: 1
    },
    {
      id: 2,
      nome: 'Lolita',
      especie: 'Gato',
      raca: 'Siamês',
      peso: 4.1,
      dataNascimento: '2020-09-02T00:00:00Z',
      fotoUrl: null,
      usuarioId: 1
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PetService]
    });
    service = TestBed.inject(PetService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should start empty without hardcoded pets', () => {
    expect(service.getPetsSnapshot()).toEqual([]);
    expect(service.getSelectedPetSnapshot()).toBeNull();
  });

  it('should GET /api/animais and select the first pet by default', () => {
    service.loadPets().subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/animais`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPets);

    expect(service.getPetsSnapshot().length).toBe(2);
    expect(service.getSelectedPetSnapshot()?.id).toBe(1);
  });

  it('should POST /api/animais and select the newly created pet', () => {
    const newPet: Animal = {
      id: 3,
      nome: 'Paçoca',
      especie: 'Cão',
      raca: 'SRD',
      peso: 12.5,
      dataNascimento: '2022-03-10T00:00:00Z',
      fotoUrl: null,
      usuarioId: 1
    };

    service
      .addPet({
        nome: 'Paçoca',
        especie: 'Cão',
        raca: 'SRD',
        peso: 12.5,
        dataNascimento: '2022-03-10T00:00:00Z'
      })
      .subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/animais`);
    expect(req.request.method).toBe('POST');
    req.flush(newPet);

    expect(service.getPetsSnapshot().some((p) => p.id === 3)).toBeTrue();
    expect(service.getSelectedPetSnapshot()?.id).toBe(3);
  });

  it('should DELETE /api/animais/:id and update selection fallback', () => {
    service.loadPets().subscribe();
    httpMock.expectOne(`${environment.apiUrl}/animais`).flush(mockPets);

    service.deletePet(1).subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}/animais/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.getPetsSnapshot().length).toBe(1);
    expect(service.getSelectedPetSnapshot()?.id).toBe(2);
  });

  it('should clear state on clearState()', () => {
    service.loadPets().subscribe();
    httpMock.expectOne(`${environment.apiUrl}/animais`).flush(mockPets);

    service.clearState();
    expect(service.getPetsSnapshot()).toEqual([]);
    expect(service.getSelectedPetSnapshot()).toBeNull();
  });
});
