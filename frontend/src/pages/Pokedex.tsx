import React, { useState, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Pokemon } from '../services/api';
import PokemonCard from '../components/PokemonCard';
import SearchBar from '../components/SearchBar';
import SEO from '../components/SEO';
import { useDebounce } from '../hooks/useDebounce';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { useSticky } from '../hooks/useSticky';
import { useInfinitePokemons, useAllCachedPokemons, usePrefetchPokemon } from '../hooks/usePokemonQueries';
import './Pokedex.css';

type SortBy = 'number' | 'name';

const Pokedex: React.FC = () => {
  const { logout } = useAuth();

  React.useEffect(() => {
    document.documentElement.style.setProperty('--border-color', '#DC0A2B');
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [sortBy, setSortBy] = useState<SortBy>('number');
  
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfinitePokemons(25);

  const allCachedPokemons = useAllCachedPokemons();
  
  const prefetchPokemon = usePrefetchPokemon();
  
  const [loadMoreRef, isLoadMoreVisible] = useIntersectionObserver({
    threshold: 0.1,
  });

  const [searchBarRef, isSearchBarStuck] = useSticky();

  React.useEffect(() => {
    if (isLoadMoreVisible && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [isLoadMoreVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allPokemons = useMemo(() => {
    if (!data?.pages) return allCachedPokemons;
    
    const flattened = data.pages.flatMap((page) => page.results);
    
    const merged = [...flattened, ...allCachedPokemons];
    return Array.from(new Map(merged.map((p) => [p.id, p])).values());
  }, [data?.pages, allCachedPokemons]);

  const filteredAndSortedPokemons = useMemo(() => {
    let filtered = allPokemons;

    if (debouncedSearchQuery.trim()) {
      const query = debouncedSearchQuery.toLowerCase().trim();
      filtered = allPokemons.filter((pokemon) => {
        const nameMatch = pokemon.name.toLowerCase().includes(query);
        const numberMatch = pokemon.number.toString().includes(query);
        const numberWithHash = `#${pokemon.number}`.includes(query);
        return nameMatch || numberMatch || numberWithHash;
      });
    }

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'number') {
        return a.number - b.number;
      } else {
        return a.name.localeCompare(b.name);
      }
    });

    return sorted;
  }, [allPokemons, debouncedSearchQuery, sortBy]);

  const displayedPokemons = filteredAndSortedPokemons;

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSortChange = useCallback((newSortBy: SortBy) => {
    setSortBy(newSortBy);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
  }, []);

  const handleCardMouseEnter = useCallback((pokemonId: number) => {
    prefetchPokemon(pokemonId);
  }, [prefetchPokemon]);

  if (isLoading && allPokemons.length === 0) {
    return (
      <div className="pokedex-container">
        <div className="loading">Loading Pokémon...</div>
      </div>
    );
  }

  return (
    <div className="pokedex-container">
      <SEO
        title="Pokédex"
        description="Browse and search through hundreds of Pokémon. Sort by name or number, and discover detailed information about each Pokémon."
        keywords="Pokémon, Pokédex, search Pokémon, Pokémon list"
      />
      <header className="pokedex-header">
        <div className="header-content">
          <div className="header-title">
            <span className="pokeball-icon">⚪</span>
            <h1 className="headline-bold">Pokédex</h1>
          </div>
          <button className="logout-button subtitle-2-bold" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="pokedex-main">
        <div 
          ref={searchBarRef}
          className={`search-bar-sticky-wrapper ${isSearchBarStuck ? 'stuck' : ''}`}
        >
          <SearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search"
            sortBy={sortBy}
            onSortChange={handleSortChange}
          />
        </div>

        {error && (
          <div className="error-message">
            {error instanceof Error ? error.message : 'Failed to load Pokémon. Please try again.'}
          </div>
        )}

        {displayedPokemons.length === 0 && !isLoading ? (
          <div className="no-results">
            <p className="body-1-regular">No Pokémon found</p>
          </div>
        ) : (
          <>
            <div className="pokemon-grid">
              {displayedPokemons.map((pokemon) => (
                <div
                  key={pokemon.id}
                  onMouseEnter={() => handleCardMouseEnter(pokemon.id)}
                >
                  <PokemonCard pokemon={pokemon} />
                </div>
              ))}
            </div>

            {hasNextPage && (
              <div className="load-more-container" ref={loadMoreRef}>
                {isFetchingNextPage ? (
                  <div className="loading-indicator">
                    <div className="spinner"></div>
                    <p className="body-2-regular">Loading more Pokémon...</p>
                  </div>
                ) : (
                  <button 
                    className="btn-primary load-more-button" 
                    onClick={handleLoadMore}
                    aria-label="Load more Pokémon"
                  >
                    Load More
                  </button>
                )}
              </div>
            )}
            
            {!hasNextPage && displayedPokemons.length > 0 && (
              <div className="end-message">
                <p className="body-2-regular">All Pokémon loaded! 🎉</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Pokedex;
