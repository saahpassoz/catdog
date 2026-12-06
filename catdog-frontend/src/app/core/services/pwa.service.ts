import { Injectable, NgZone, Optional } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { BehaviorSubject, fromEvent, merge, Observable, of } from 'rxjs';
import { filter, map } from 'rxjs/operators';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

@Injectable({
  providedIn: 'root'
})
export class PwaService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;

  private readonly canInstallSubject = new BehaviorSubject<boolean>(false);
  readonly canInstall$: Observable<boolean> = this.canInstallSubject.asObservable();

  private readonly updateAvailableSubject = new BehaviorSubject<boolean>(false);
  readonly updateAvailable$: Observable<boolean> = this.updateAvailableSubject.asObservable();

  private readonly isOnlineSubject = new BehaviorSubject<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  readonly isOnline$: Observable<boolean> = this.isOnlineSubject.asObservable();

  readonly isIos: boolean;
  readonly isStandalone: boolean;
  readonly showIosInstallHint$: Observable<boolean>;

  constructor(
    @Optional() private readonly swUpdate: SwUpdate | null,
    private readonly ngZone: NgZone
  ) {
    this.isIos = this.detectIos();
    this.isStandalone = this.detectStandalone();
    this.showIosInstallHint$ = of(this.isIos && !this.isStandalone);

    this.initConnectivityMonitor();
    this.initInstallPromptCapture();
    this.initSwUpdateMonitor();
  }

  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) {
      return 'unavailable';
    }

    const promptEvent = this.deferredPrompt;
    this.deferredPrompt = null;
    this.canInstallSubject.next(false);

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    return outcome;
  }

  async activateUpdate(): Promise<void> {
    if (this.swUpdate?.isEnabled) {
      await this.swUpdate.activateUpdate();
      document.location.reload();
    }
  }

  async checkForUpdate(): Promise<boolean> {
    if (!this.swUpdate?.isEnabled) {
      return false;
    }
    try {
      return await this.swUpdate.checkForUpdate();
    } catch {
      return false;
    }
  }

  private initConnectivityMonitor(): void {
    if (typeof window === 'undefined') {
      return;
    }
    merge(
      fromEvent(window, 'online').pipe(map(() => true)),
      fromEvent(window, 'offline').pipe(map(() => false))
    ).subscribe((online) => {
      this.ngZone.run(() => this.isOnlineSubject.next(online));
    });
  }

  private initInstallPromptCapture(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.addEventListener('beforeinstallprompt', (event: Event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
      this.ngZone.run(() => this.canInstallSubject.next(true));
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.ngZone.run(() => this.canInstallSubject.next(false));
    });
  }

  private initSwUpdateMonitor(): void {
    if (!this.swUpdate?.isEnabled) {
      return;
    }
    this.swUpdate.versionUpdates
      .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
      .subscribe(() => {
        this.ngZone.run(() => this.updateAvailableSubject.next(true));
      });
  }

  private detectIos(): boolean {
    if (typeof navigator === 'undefined') {
      return false;
    }
    const ua = navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(ua);
  }

  private detectStandalone(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const navStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const displayStandalone =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    return navStandalone || displayStandalone;
  }
}
