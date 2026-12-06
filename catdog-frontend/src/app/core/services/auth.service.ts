import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponseDto, LoginRequestDto, RegisterRequestDto, Usuario } from '../models';

const AUTH_STORAGE_KEY = 'catdog_auth_v2';

interface StoredAuthSession {
  token: string;
  expiresAt: string;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private token: string | null = null;
  private expiresAt: string | null = null;
  private readonly currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  readonly currentUser$: Observable<Usuario | null> = this.currentUserSubject.asObservable();

  constructor(private readonly http: HttpClient) {
    this.restoreSession();
  }

  get currentUserValue(): Usuario | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    if (!this.token) {
      return null;
    }
    if (this.expiresAt && this.isExpired(this.expiresAt)) {
      this.logout();
      return null;
    }
    return this.token;
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null && this.currentUserSubject.value !== null;
  }

  login(dto: LoginRequestDto): Observable<AuthResponseDto> {
    return this.http
      .post<AuthResponseDto>(`${environment.apiUrl}/auth/login`, dto)
      .pipe(tap((res) => this.applyAuthResponse(res)));
  }

  register(dto: RegisterRequestDto): Observable<AuthResponseDto> {
    return this.http
      .post<AuthResponseDto>(`${environment.apiUrl}/auth/register`, dto)
      .pipe(tap((res) => this.applyAuthResponse(res)));
  }

  refreshMe(): Observable<Usuario> {
    return this.http.get<Usuario>(`${environment.apiUrl}/auth/me`).pipe(
      tap((usuario) => {
        if (this.token && this.expiresAt) {
          this.persistSession({ token: this.token, expiresAt: this.expiresAt, usuario });
        }
        this.currentUserSubject.next(usuario);
      })
    );
  }

  logout(): void {
    this.token = null;
    this.expiresAt = null;
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    this.currentUserSubject.next(null);
  }

  private applyAuthResponse(res: AuthResponseDto): void {
    this.token = res.token;
    this.expiresAt = res.expiresAt;
    this.persistSession({
      token: res.token,
      expiresAt: res.expiresAt,
      usuario: res.usuario
    });
    this.currentUserSubject.next(res.usuario);
  }

  private restoreSession(): void {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw) as StoredAuthSession;
      if (
        !parsed ||
        !parsed.token ||
        !parsed.usuario ||
        typeof parsed.usuario.id !== 'number' ||
        !parsed.usuario.perfil
      ) {
        this.logout();
        return;
      }
      if (parsed.expiresAt && this.isExpired(parsed.expiresAt)) {
        this.logout();
        return;
      }
      this.token = parsed.token;
      this.expiresAt = parsed.expiresAt;
      this.currentUserSubject.next(parsed.usuario);
    } catch {
      this.logout();
    }
  }

  private isExpired(expiresAt: string): boolean {
    const expMs = Date.parse(expiresAt);
    return !Number.isNaN(expMs) && expMs <= Date.now();
  }

  private persistSession(session: StoredAuthSession): void {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }
}
