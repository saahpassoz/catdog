import { Component, OnInit } from '@angular/core';
import { PrimeNGConfig } from 'primeng/api';
import { Observable } from 'rxjs';
import { PwaService } from './core/services/pwa.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  readonly title = 'catdog-frontend';
  readonly isOnline$: Observable<boolean>;
  readonly updateAvailable$: Observable<boolean>;

  constructor(
    private readonly primengConfig: PrimeNGConfig,
    private readonly pwaService: PwaService
  ) {
    this.isOnline$ = this.pwaService.isOnline$;
    this.updateAvailable$ = this.pwaService.updateAvailable$;
  }

  ngOnInit(): void {
    this.primengConfig.ripple = false;
  }

  atualizarApp(): void {
    void this.pwaService.activateUpdate();
  }
}
