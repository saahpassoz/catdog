import { PerfilUsuario } from './usuario.model';

export interface TipoEvento {
  id: number;
  nome: string;
  icone: string; // PrimeIcons class, e.g. 'pi pi-heart'
  cor: string; // WCAG AA foreground hex
  corFundo: string; // Subtle tinted background hex
}

export interface Entidade {
  id: number;
  nome: string;
  tipo: string;
  cnpj?: string | null;
  endereco?: string | null;
  telefone?: string | null;
}

export interface Evento {
  id: number;
  dataEvento: string; // ISO 8601 UTC string
  animalId: number;
  animalNome: string;
  tipoEventoId: number;
  tipoEventoNome: string;
  entidadeId?: number | null;
  entidadeNome?: string | null;
  legenda: string;
  fotoUrl?: string | null;
  criadoPorUsuarioId: number;
  criadoPorPerfil: PerfilUsuario;
}

export interface EventoCreateDto {
  dataEvento: string;
  animalId: number;
  tipoEventoId: number;
  entidadeId?: number | null;
  legenda: string;
  fotoUrl?: string | null;
}

export interface EventoQueryParams {
  animalId?: number;
  tipoEventoId?: number;
  entidadeId?: number;
  busca?: string;
}

export interface UploadResponseDto {
  url: string;
}
