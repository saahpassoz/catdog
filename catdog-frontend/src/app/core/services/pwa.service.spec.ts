import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { first } from 'rxjs/operators';
import { BeforeInstallPromptEvent, PwaService } from './pwa.service';

describe('PwaService', () => {
  let service: PwaService;
  let versionUpdates$: Subject<VersionEvent>;
  let mockSwUpdate: Partial<SwUpdate>;

  beforeEach(() => {
    versionUpdates$ = new Subject<VersionEvent>();
    mockSwUpdate = {
      isEnabled: true,
      versionUpdates: versionUpdates$.asObservable(),
      checkForUpdate: jasmine.createSpy('checkForUpdate').and.returnValue(Promise.resolve(true)),
      activateUpdate: jasmine.createSpy('activateUpdate').and.returnValue(Promise.resolve(true))
    };

    TestBed.configureTestingModule({
      providers: [{ provide: SwUpdate, useValue: mockSwUpdate }, PwaService]
    });
    service = TestBed.inject(PwaService);
  });

  it('should be created with default install/update states', (done) => {
    expect(service).toBeTruthy();
    service.canInstall$.pipe(first()).subscribe((canInstall) => {
      expect(canInstall).toBeFalse();
      done();
    });
  });

  it('should update isOnline$ when offline and online window events fire', () => {
    const states: boolean[] = [];
    const sub = service.isOnline$.subscribe((v) => states.push(v));

    window.dispatchEvent(new Event('offline'));
    window.dispatchEvent(new Event('online'));

    expect(states[states.length - 2]).toBeFalse();
    expect(states[states.length - 1]).toBeTrue();
    sub.unsubscribe();
  });

  it('should capture beforeinstallprompt and resolve promptInstall()', async () => {
    let canInstall = false;
    const sub = service.canInstall$.subscribe((v) => (canInstall = v));

    const promptSpy = jasmine.createSpy('prompt').and.returnValue(Promise.resolve());
    const evt = new Event('beforeinstallprompt') as BeforeInstallPromptEvent;
    Object.defineProperties(evt, {
      platforms: { value: ['web'] },
      prompt: { value: promptSpy },
      userChoice: { value: Promise.resolve({ outcome: 'accepted', platform: 'web' }) }
    });

    window.dispatchEvent(evt);
    expect(canInstall).toBeTrue();

    const outcome = await service.promptInstall();
    expect(promptSpy).toHaveBeenCalled();
    expect(outcome).toBe('accepted');
    expect(canInstall).toBeFalse();
    sub.unsubscribe();
  });

  it('should emit updateAvailable$ when SwUpdate reports VERSION_READY', () => {
    let updateAvailable = false;
    const sub = service.updateAvailable$.subscribe((v) => (updateAvailable = v));

    versionUpdates$.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new' }
    } as VersionEvent);

    expect(updateAvailable).toBeTrue();
    sub.unsubscribe();
  });
});
