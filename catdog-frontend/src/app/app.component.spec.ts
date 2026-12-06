import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { AppComponent } from './app.component';
import { PwaService } from './core/services/pwa.service';

describe('AppComponent', () => {
  let isOnlineSubject: BehaviorSubject<boolean>;
  let updateAvailableSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    isOnlineSubject = new BehaviorSubject<boolean>(true);
    updateAvailableSubject = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      providers: [
        {
          provide: PwaService,
          useValue: {
            isOnline$: isOnlineSubject.asObservable(),
            updateAvailable$: updateAvailableSubject.asObservable(),
            activateUpdate: jasmine.createSpy('activateUpdate')
          }
        }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'catdog-frontend'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('catdog-frontend');
  });

  it('should display offline banner when offline', () => {
    isOnlineSubject.next(false);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.cd-banner-offline')?.textContent).toContain('Você está offline');
  });

  it('should display update banner when update is available', () => {
    updateAvailableSubject.next(true);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.cd-banner-update')?.textContent).toContain('Nova versão do CatDog disponível');
  });
});
