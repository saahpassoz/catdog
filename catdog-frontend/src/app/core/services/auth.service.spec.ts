import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthResponseDto, Usuario } from '../models';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const AUTH_KEY = 'catdog_auth_v2';
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockUsuario: Usuario = {
    id: 1,
    nome: 'Marina Silva',
    email: 'marina@catdog.app',
    perfil: 'Tutor(a)',
    entidadeId: null
  };

  const mockAuthResponse: AuthResponseDto = {
    token: 'jwt-token-123',
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    usuario: mockUsuario
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created with no authenticated session when storage is empty', () => {
    expect(service).toBeTruthy();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUserValue).toBeNull();
    expect(service.getToken()).toBeNull();
  });

  it('should POST /auth/login, store JWT + user, and emit currentUser$', () => {
    let response: AuthResponseDto | undefined;
    service
      .login({ email: 'marina@catdog.app', senha: 'Password@123' })
      .subscribe((res) => (response = res));

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(mockAuthResponse);

    expect(response).toEqual(mockAuthResponse);
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.getToken()).toBe('jwt-token-123');
    expect(service.currentUserValue).toEqual(mockUsuario);
    expect(localStorage.getItem(AUTH_KEY)).toContain('jwt-token-123');
  });

  it('should POST /auth/register and authenticate the new user', () => {
    service
      .register({
        nome: 'Marina Silva',
        email: 'marina@catdog.app',
        senha: 'Password@123',
        perfil: 'Tutor(a)'
      })
      .subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
    expect(req.request.method).toBe('POST');
    req.flush(mockAuthResponse);

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUserValue?.email).toBe('marina@catdog.app');
  });

  it('should GET /auth/me and update currentUser', () => {
    service.login({ email: 'marina@catdog.app', senha: 'Password@123' }).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/auth/login`).flush(mockAuthResponse);

    const updatedUser: Usuario = { ...mockUsuario, nome: 'Marina Atualizada' };
    service.refreshMe().subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/me`);
    expect(req.request.method).toBe('GET');
    req.flush(updatedUser);

    expect(service.currentUserValue?.nome).toBe('Marina Atualizada');
  });

  it('should restore valid non-expired session on initialization', () => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(mockAuthResponse));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    const freshService = TestBed.inject(AuthService);

    expect(freshService.isAuthenticated()).toBeTrue();
    expect(freshService.getToken()).toBe('jwt-token-123');
    expect(freshService.currentUserValue).toEqual(mockUsuario);
  });

  it('should clear expired session automatically', () => {
    localStorage.setItem(
      AUTH_KEY,
      JSON.stringify({
        ...mockAuthResponse,
        expiresAt: new Date(Date.now() - 60_000).toISOString()
      })
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    const freshService = TestBed.inject(AuthService);

    expect(freshService.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem(AUTH_KEY)).toBeNull();
  });

  it('should clear session and token on logout', () => {
    service.login({ email: 'marina@catdog.app', senha: 'Password@123' }).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/auth/login`).flush(mockAuthResponse);

    service.logout();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getToken()).toBeNull();
    expect(service.currentUserValue).toBeNull();
    expect(localStorage.getItem(AUTH_KEY)).toBeNull();
  });
});
