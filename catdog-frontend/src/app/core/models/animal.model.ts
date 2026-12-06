export type Especie = 'Cão' | 'Gato' | 'Outro';

export interface Animal {
  id: number;
  nome: string;
  especie: Especie;
  raca: string;
  peso: number;
  dataNascimento: string; // ISO 8601 UTC string
  fotoUrl?: string | null;
  usuarioId: number;
  tutorNome?: string;
}

export interface AnimalCreateDto {
  nome: string;
  especie: Especie;
  raca: string;
  peso: number;
  dataNascimento: string;
  fotoUrl?: string | null;
}

export type AnimalUpdateDto = AnimalCreateDto;
