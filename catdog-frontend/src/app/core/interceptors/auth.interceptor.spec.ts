import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { AuthInterceptor } from './auth.interceptor';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['getToken', 'logout']);
    authServiceSpy.getToken.and.returnValue('test-jwt');

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach Authorization Bearer header on API requests', () => {
    http.get(`${environment.apiUrl}/animais`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/animais`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-jwt');
    req.flush([]);
  });

  it('should not attach Authorization header for external URLs', () => {
    http.get('https://example.com/public').subscribe();

    const req = httpMock.expectOne('https://example.com/public');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('should logout and redirect to / on 401 from protected API endpoint', () => {
    const navigateSpy = spyOn(router, 'navigate');
    http.get(`${environment.apiUrl}/animais`).subscribe({ error: () => undefined });

    const req = httpMock.expectOne(`${environment.apiUrl}/animais`);
    req.flush({ title: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(authServiceSpy.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should not redirect on 401 from /auth/login', () => {
    const navigateSpy = spyOn(router, 'navigate');
    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe({ error: () => undefined });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    req.flush({ detail: 'Credenciais inválidas' }, { status: 401, statusText: 'Unauthorized' });

    expect(authServiceSpy.logout).not.toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
