export type PerfilUsuario = 'Tutor(a)' | 'Entidade Parceira';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  cpfCnpj?: string | null;
  avatarUrl?: string | null;
  entidadeId?: number | null;
}

export interface LoginRequestDto {
  email: string;
  senha: string;
}

export interface RegisterRequestDto {
  nome: string;
  email: string;
  senha: string;
  perfil: PerfilUsuario;
  cpfCnpj?: string | null;
  tipoEntidade?: string | null;
  endereco?: string | null;
  telefone?: string | null;
}

export interface AuthResponseDto {
  token: string;
  expiresAt: string;
  usuario: Usuario;
}
