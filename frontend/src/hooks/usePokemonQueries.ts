import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pokemonApi, Pokemon, PokemonDetail } from '../services/api';

export const pokemonKeys = {
  all: ['pokemons'] as const,
  lists: () => [...pokemonKeys.all, 'list'] as const,
  list: (offset: number, limit: number) => [...pokemonKeys.lists(), { offset, limit }] as const,
  details: () => [...pokemonKeys.all, 'detail'] as const,
  detail: (id: number) => [...pokemonKeys.details(), id] as const,
};

export function usePokemons(offset: number = 0, limit: number = 20) {
  return useQuery({
    queryKey: pokemonKeys.list(offset, limit),
    queryFn: () => pokemonApi.getPokemons(offset, limit),
    staleTime: 1000 * 60 * 10,
  });
}

export function useInfinitePokemons(limit: number = 20) {
  return useInfiniteQuery({
    queryKey: [...pokemonKeys.lists(), 'infinite'],
    queryFn: ({ pageParam = 0 }) => pokemonApi.getPokemons(pageParam, limit),
    getNextPageParam: (lastPage, allPages) => {
      const currentOffset = allPages.length * limit;
      return lastPage.next ? currentOffset : undefined;
    },
    initialPageParam: 0,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  });
}

export function usePokemon(id: number) {
  return useQuery({
    queryKey: pokemonKeys.detail(id),
    queryFn: () => pokemonApi.getPokemonById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 15,
  });
}

export function usePrefetchPokemon() {
  const queryClient = useQueryClient();

  return (id: number) => {
    queryClient.prefetchQuery({
      queryKey: pokemonKeys.detail(id),
      queryFn: () => pokemonApi.getPokemonById(id),
      staleTime: 1000 * 60 * 15,
    });
  };
}

export function useAllCachedPokemons(): Pokemon[] {
  const queryClient = useQueryClient();
  
  const cachedData = queryClient.getQueriesData({
    queryKey: pokemonKeys.lists(),
  });

  const allPokemons: Pokemon[] = [];
  cachedData.forEach(([, data]) => {
    if (data && typeof data === 'object' && 'results' in data) {
      const response = data as { results: Pokemon[] };
      allPokemons.push(...response.results);
    }
  });

  const uniquePokemons = Array.from(
    new Map(allPokemons.map((p) => [p.id, p])).values()
  );

  return uniquePokemons;
}
