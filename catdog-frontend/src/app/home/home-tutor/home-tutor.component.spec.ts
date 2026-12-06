import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { environment } from '../../../environments/environment';
import { HomeTutorComponent } from './home-tutor.component';

describe('HomeTutorComponent', () => {
  let component: HomeTutorComponent;
  let fixture: ComponentFixture<HomeTutorComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [HomeTutorComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeTutorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/animais`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/tipos-evento`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/entidades`).flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create and load pets and catalogs on init', () => {
    expect(component).toBeTruthy();
  });

  it('should open and close new pet modal', () => {
    component.openNewPetModal();
    expect(component.isNewPetModalOpen).toBeTrue();
    component.closeNewPetModal();
    expect(component.isNewPetModalOpen).toBeFalse();
  });

  it('should submit new pet to POST /api/animais and close modal', () => {
    component.openNewPetModal();
    component.newPetForm.patchValue({
      nome: 'Pipoca',
      especie: 'Cão',
      raca: 'SRD',
      peso: 9.2,
      dataNascimento: '2022-05-10'
    });

    component.submitNewPet();

    const req = httpMock.expectOne(`${environment.apiUrl}/animais`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.nome).toBe('Pipoca');
    req.flush({
      id: 10,
      nome: 'Pipoca',
      especie: 'Cão',
      raca: 'SRD',
      peso: 9.2,
      dataNascimento: '2022-05-10T00:00:00Z',
      fotoUrl: null,
      usuarioId: 1
    });

    expect(component.isNewPetModalOpen).toBeFalse();
  });
});
