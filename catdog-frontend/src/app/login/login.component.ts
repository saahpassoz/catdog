import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PerfilUsuario, RegisterRequestDto } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { PwaService } from '../core/services/pwa.service';
import { extractApiErrorMessage } from '../core/utils/api-error.util';

export type AuthMode = 'login' | 'register';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  readonly form: FormGroup;
  readonly canInstall$: Observable<boolean>;
  readonly showIosInstallHint$: Observable<boolean>;

  mode: AuthMode = 'login';
  isSubmitting = false;
  errorMessage: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly pwaService: PwaService,
    private readonly router: Router
  ) {
    this.canInstall$ = this.pwaService.canInstall$;
    this.showIosInstallHint$ = this.pwaService.showIosInstallHint$;

    this.form = this.fb.group({
      perfil: ['Tutor(a)' as PerfilUsuario, [Validators.required]],
      nome: [''],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      tipoEntidade: [''],
      endereco: [''],
      telefone: ['']
    });
  }

  ngOnInit(): void {
    const currentUser = this.authService.currentUserValue;
    if (currentUser && this.authService.isAuthenticated()) {
      this.navigateByProfile(currentUser.perfil);
    }
  }

  get perfilSelecionado(): PerfilUsuario {
    return this.form.get('perfil')?.value as PerfilUsuario;
  }

  setMode(mode: AuthMode): void {
    if (this.mode === mode) {
      return;
    }
    this.mode = mode;
    this.errorMessage = null;

    const nomeCtrl = this.form.get('nome');
    if (mode === 'register') {
      nomeCtrl?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100)]);
    } else {
      nomeCtrl?.clearValidators();
    }
    nomeCtrl?.updateValueAndValidity();
  }

  selecionarPerfil(perfil: PerfilUsuario): void {
    this.form.patchValue({ perfil });
    this.errorMessage = null;
  }

  submeter(): void {
    if (this.isSubmitting) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = null;
    this.isSubmitting = true;

    const raw = this.form.value as {
      perfil: PerfilUsuario;
      nome: string;
      email: string;
      senha: string;
      tipoEntidade: string;
      endereco: string;
      telefone: string;
    };

    if (this.mode === 'login') {
      this.authService
        .login({
          email: raw.email.trim(),
          senha: raw.senha
        })
        .pipe(finalize(() => (this.isSubmitting = false)))
        .subscribe({
          next: (res) => this.navigateByProfile(res.usuario.perfil),
          error: (err) => {
            this.errorMessage = extractApiErrorMessage(
              err,
              'E-mail ou senha inválidos. Verifique seus dados e tente novamente.'
            );
          }
        });
      return;
    }

    const registerDto: RegisterRequestDto = {
      nome: raw.nome.trim(),
      email: raw.email.trim(),
      senha: raw.senha,
      perfil: raw.perfil
    };

    if (raw.perfil === 'Entidade Parceira') {
      if (raw.tipoEntidade?.trim()) {
        registerDto.tipoEntidade = raw.tipoEntidade.trim();
      }
      if (raw.endereco?.trim()) {
        registerDto.endereco = raw.endereco.trim();
      }
      if (raw.telefone?.trim()) {
        registerDto.telefone = raw.telefone.trim();
      }
    }

    this.authService
      .register(registerDto)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (res) => this.navigateByProfile(res.usuario.perfil),
        error: (err) => {
          this.errorMessage = extractApiErrorMessage(
            err,
            'Não foi possível criar sua conta. Tente novamente.'
          );
        }
      });
  }

  instalarApp(): void {
    void this.pwaService.promptInstall();
  }

  private navigateByProfile(perfil: PerfilUsuario): void {
    const target = perfil === 'Entidade Parceira' ? '/app-home-entidade' : '/app-home-tutor';
    void this.router.navigate([target]);
  }
}
