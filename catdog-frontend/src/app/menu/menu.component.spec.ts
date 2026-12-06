import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { Usuario } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { EventoService } from '../core/services/evento.service';
import { PetService } from '../core/services/pet.service';
import { PwaService } from '../core/services/pwa.service';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  let component: MenuComponent;
  let fixture: ComponentFixture<MenuComponent>;
  let currentUserSubject: BehaviorSubject<Usuario | null>;
  let canInstallSubject: BehaviorSubject<boolean>;
  let logoutSpy: jasmine.Spy;
  let clearPetsSpy: jasmine.Spy;
  let clearEventosSpy: jasmine.Spy;
  let router: Router;

  beforeEach(async () => {
    currentUserSubject = new BehaviorSubject<Usuario | null>({
      id: 1,
      nome: 'Maria Silva',
      email: 'maria@catdog.app',
      perfil: 'Tutor(a)'
    });
    canInstallSubject = new BehaviorSubject<boolean>(false);
    logoutSpy = jasmine.createSpy('logout');
    clearPetsSpy = jasmine.createSpy('clearState');
    clearEventosSpy = jasmine.createSpy('clearState');

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [MenuComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            currentUser$: currentUserSubject.asObservable(),
            logout: logoutSpy
          }
        },
        {
          provide: PetService,
          useValue: { clearState: clearPetsSpy }
        },
        {
          provide: EventoService,
          useValue: { clearState: clearEventosSpy }
        },
        {
          provide: PwaService,
          useValue: {
            canInstall$: canInstallSubject.asObservable(),
            promptInstall: jasmine.createSpy('promptInstall')
          }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the authenticated user name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.cd-user-name')?.textContent?.trim()).toBe('Maria Silva');
  });

  it('should show install button only when canInstall$ is true', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.cd-install-btn')).toBeNull();

    canInstallSubject.next(true);
    fixture.detectChanges();
    expect(compiled.querySelector('.cd-install-btn')).not.toBeNull();
  });

  it('should clear state, logout, and navigate to login on sair()', () => {
    const navigateSpy = spyOn(router, 'navigate');
    component.sair();
    expect(clearPetsSpy).toHaveBeenCalled();
    expect(clearEventosSpy).toHaveBeenCalled();
    expect(logoutSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });
});
