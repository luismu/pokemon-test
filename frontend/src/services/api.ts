import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pokemon_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Pokemon {
  id: number;
  name: string;
  number: number;
  image: string;
  types: Array<{
    name: string;
    slot: number;
  }>;
}

export interface PokemonListResponse {
  success: boolean;
  count: number;
  next: string | null;
  previous: string | null;
  results: Pokemon[];
}

export interface PokemonDetail extends Pokemon {
  height: number;
  weight: number;
  base_experience: number;
  stats: Array<{
    name: string;
    base_stat: number;
    effort: number;
  }>;
  abilities: Array<{
    name: string;
    is_hidden: boolean;
    slot: number;
    effect: string;
  }>;
  moves: Array<{
    name: string;
    version_group_details: any[];
  }>;
  forms: Array<{
    name: string;
    url: string;
  }>;
  description: string;
}

export interface PokemonDetailResponse {
  success: boolean;
  data: PokemonDetail;
}

export const pokemonApi = {
  getPokemons: async (offset: number = 0, limit: number = 20): Promise<PokemonListResponse> => {
    const response = await api.get<PokemonListResponse>('/pokemons', {
      params: { offset, limit },
    });
    return response.data;
  },

  getPokemonById: async (id: number): Promise<PokemonDetailResponse> => {
    const response = await api.get<PokemonDetailResponse>(`/pokemons/${id}`);
    return response.data;
  },
};

export default api;
