import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { AuthResponseDto } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { PwaService } from '../core/services/pwa.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  const mockTutorAuth: AuthResponseDto = {
    token: 'jwt-tutor',
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    usuario: {
      id: 1,
      nome: 'Maria Silva',
      email: 'maria@exemplo.com',
      perfil: 'Tutor(a)',
      entidadeId: null
    }
  };

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj<AuthService>(
      'AuthService',
      ['login', 'register', 'isAuthenticated'],
      { currentUserValue: null }
    );
    authServiceSpy.isAuthenticated.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        {
          provide: PwaService,
          useValue: {
            canInstall$: of(false),
            showIosInstallHint$: of(false),
            promptInstall: jasmine.createSpy('promptInstall')
          }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create in login mode with empty credentials', () => {
    expect(component).toBeTruthy();
    expect(component.mode).toBe('login');
    expect(component.form.get('email')?.value).toBe('');
    expect(component.form.get('senha')?.value).toBe('');
  });

  it('should call AuthService.login and navigate to tutor home on valid submit', () => {
    authServiceSpy.login.and.returnValue(of(mockTutorAuth));
    const navigateSpy = spyOn(router, 'navigate');

    component.form.patchValue({
      email: 'maria@exemplo.com',
      senha: 'Password@123'
    });
    component.submeter();

    expect(authServiceSpy.login).toHaveBeenCalledWith({
      email: 'maria@exemplo.com',
      senha: 'Password@123'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/app-home-tutor']);
  });

  it('should display pt-BR API error message when login fails', () => {
    authServiceSpy.login.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            error: { detail: 'E-mail ou senha incorretos.' }
          })
      )
    );

    component.form.patchValue({
      email: 'maria@exemplo.com',
      senha: 'wrongpassword'
    });
    component.submeter();

    expect(component.errorMessage).toBe('E-mail ou senha incorretos.');
  });

  it('should register Entidade Parceira and navigate to entidade home', () => {
    const mockEntidadeAuth: AuthResponseDto = {
      token: 'jwt-ent',
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      usuario: {
        id: 2,
        nome: 'Clínica Vida',
        email: 'contato@vida.app',
        perfil: 'Entidade Parceira',
        entidadeId: 5
      }
    };
    authServiceSpy.register.and.returnValue(of(mockEntidadeAuth));
    const navigateSpy = spyOn(router, 'navigate');

    component.setMode('register');
    component.selecionarPerfil('Entidade Parceira');
    component.form.patchValue({
      nome: 'Clínica Vida',
      email: 'contato@vida.app',
      senha: 'Password@123',
      tipoEntidade: 'Clínica Veterinária'
    });
    component.submeter();

    expect(authServiceSpy.register).toHaveBeenCalledWith({
      nome: 'Clínica Vida',
      email: 'contato@vida.app',
      senha: 'Password@123',
      perfil: 'Entidade Parceira',
      tipoEntidade: 'Clínica Veterinária'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/app-home-entidade']);
  });
});
