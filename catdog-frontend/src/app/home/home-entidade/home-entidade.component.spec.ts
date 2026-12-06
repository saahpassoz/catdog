import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { HomeEntidadeComponent } from './home-entidade.component';

describe('HomeEntidadeComponent', () => {
  let component: HomeEntidadeComponent;
  let fixture: ComponentFixture<HomeEntidadeComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [HomeEntidadeComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeEntidadeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/animais`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/tipos-evento`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/entidades`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/eventos`).flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create and load workspace data from API', () => {
    expect(component).toBeTruthy();
  });

  it('should delete event via DELETE /api/eventos/:id on confirmDelete()', () => {
    component.requestDelete(42);
    expect(component.confirmDeleteId).toBe(42);

    component.confirmDelete(42);
    const req = httpMock.expectOne(`${environment.apiUrl}/eventos/42`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(component.confirmDeleteId).toBeNull();
  });
});
