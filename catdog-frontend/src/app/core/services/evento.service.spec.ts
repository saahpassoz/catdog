import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { Entidade, Evento, TipoEvento } from '../models';
import { EventoService } from './evento.service';

describe('EventoService', () => {
  let service: EventoService;
  let httpMock: HttpTestingController;

  const mockTipos: TipoEvento[] = [
    { id: 1, nome: 'Saúde', icone: 'pi pi-heart', cor: '#B42318', corFundo: '#FEF3F2' },
    { id: 2, nome: 'Estética', icone: 'pi pi-sparkles', cor: '#0E7C86', corFundo: '#E4F5F7' }
  ];

  const mockEntidades: Entidade[] = [
    { id: 1, nome: 'Clínica Vida Animal', tipo: 'Clínica Veterinária' }
  ];

  const mockEventos: Evento[] = [
    {
      id: 10,
      dataEvento: '2026-12-01T10:00:00Z',
      animalId: 1,
      animalNome: 'Bento',
      tipoEventoId: 1,
      tipoEventoNome: 'Saúde',
      entidadeId: 1,
      entidadeNome: 'Clínica Vida Animal',
      legenda: 'Check-up anual',
      fotoUrl: null,
      criadoPorUsuarioId: 1,
      criadoPorPerfil: 'Tutor(a)'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EventoService]
    });
    service = TestBed.inject(EventoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should start empty without hardcoded catalogs or events', () => {
    expect(service.getEventosSnapshot()).toEqual([]);
    expect(service.getTiposEventoSnapshot()).toEqual([]);
    expect(service.getEntidadesSnapshot()).toEqual([]);
  });

  it('should load tipos-evento and entidades catalogs from API', () => {
    service.loadCatalogs().subscribe();

    const tiposReq = httpMock.expectOne(`${environment.apiUrl}/tipos-evento`);
    const entidadesReq = httpMock.expectOne(`${environment.apiUrl}/entidades`);
    expect(tiposReq.request.method).toBe('GET');
    expect(entidadesReq.request.method).toBe('GET');

    tiposReq.flush(mockTipos);
    entidadesReq.flush(mockEntidades);

    expect(service.getTiposEventoSnapshot().length).toBe(2);
    expect(service.getEntidadesSnapshot().length).toBe(1);
    expect(service.getTipoEventoById(1).nome).toBe('Saúde');
  });

  it('should GET /api/eventos with query parameters', () => {
    service.loadEventos({ animalId: 1, tipoEventoId: 1, busca: 'vacina' }).subscribe();

    const req = httpMock.expectOne(
      `${environment.apiUrl}/eventos?animalId=1&tipoEventoId=1&busca=vacina`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockEventos);

    expect(service.getEventosSnapshot().length).toBe(1);
    expect(service.getEventosSnapshot()[0].id).toBe(10);
  });

  it('should POST /api/eventos and prepend sorted event to stream', () => {
    const created: Evento = {
      ...mockEventos[0],
      id: 11,
      dataEvento: '2026-12-05T14:00:00Z',
      legenda: 'Vacina V10'
    };

    service
      .addEvento({
        dataEvento: '2026-12-05T14:00:00Z',
        animalId: 1,
        tipoEventoId: 1,
        entidadeId: 1,
        legenda: 'Vacina V10'
      })
      .subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/eventos`);
    expect(req.request.method).toBe('POST');
    req.flush(created);

    expect(service.getEventosSnapshot()[0].id).toBe(11);
  });

  it('should DELETE /api/eventos/:id and remove event from stream', () => {
    service.loadEventos().subscribe();
    httpMock.expectOne(`${environment.apiUrl}/eventos`).flush(mockEventos);

    service.deleteEvento(10).subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}/eventos/10`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.getEventosSnapshot().length).toBe(0);
  });
});
