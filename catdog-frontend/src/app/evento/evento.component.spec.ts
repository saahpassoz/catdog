import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { EventoComponent } from './evento.component';

describe('EventoComponent', () => {
  let component: EventoComponent;
  let fixture: ComponentFixture<EventoComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [EventoComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EventoComponent);
    component = fixture.componentInstance;
    component.embedded = true;
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/animais`).flush([
      {
        id: 1,
        nome: 'Bento',
        especie: 'Cão',
        raca: 'Golden Retriever',
        peso: 28.4,
        dataNascimento: '2021-05-14T00:00:00Z',
        fotoUrl: null,
        usuarioId: 1
      }
    ]);
    httpMock.expectOne(`${environment.apiUrl}/tipos-evento`).flush([
      { id: 1, nome: 'Saúde', icone: 'pi pi-heart', cor: '#B42318', corFundo: '#FEF3F2' }
    ]);
    httpMock.expectOne(`${environment.apiUrl}/entidades`).flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create and default animalId and tipoEventoId from loaded API data', () => {
    expect(component).toBeTruthy();
    expect(component.eventoForm.get('animalId')?.value).toBe('1');
    expect(component.eventoForm.get('tipoEventoId')?.value).toBe('1');
  });

  it('should POST /api/eventos and emit eventoSalvo when embedded', () => {
    const emitSpy = spyOn(component.eventoSalvo, 'emit');
    component.eventoForm.patchValue({
      legenda: 'Check-up anual concluído'
    });

    component.salvar();

    const req = httpMock.expectOne(`${environment.apiUrl}/eventos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.animalId).toBe(1);
    expect(req.request.body.tipoEventoId).toBe(1);

    const created = {
      id: 77,
      dataEvento: req.request.body.dataEvento,
      animalId: 1,
      animalNome: 'Bento',
      tipoEventoId: 1,
      tipoEventoNome: 'Saúde',
      entidadeId: null,
      entidadeNome: null,
      legenda: 'Check-up anual concluído',
      fotoUrl: null,
      criadoPorUsuarioId: 1,
      criadoPorPerfil: 'Tutor(a)' as const
    };
    req.flush(created);

    expect(emitSpy).toHaveBeenCalledWith(created);
    expect(component.savedPetName).toBe('Bento');
  });
});
