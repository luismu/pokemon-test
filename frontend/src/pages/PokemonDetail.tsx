import React, { useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTypeColor, capitalizeFirst } from '../utils/pokemonTypes';
import { usePokemon, usePrefetchPokemon } from '../hooks/usePokemonQueries';
import SEO from '../components/SEO';
import './PokemonDetail.css';

const PokemonDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pokemonId = id ? parseInt(id) : 0;
  
  const { data, isLoading, error } = usePokemon(pokemonId);
  const pokemon = data?.data;
  
  const prefetchPokemon = usePrefetchPokemon();
  
  React.useEffect(() => {
    if (pokemonId > 1) {
      prefetchPokemon(pokemonId - 1);
    }
    prefetchPokemon(pokemonId + 1);
  }, [pokemonId, prefetchPokemon]);

  React.useEffect(() => {
    if (data?.data) {
      const primaryType = data.data.types[0]?.name || 'normal';
      const typeColor = getTypeColor(primaryType);
      document.documentElement.style.setProperty('--border-color', typeColor);
    } else {
      document.documentElement.style.setProperty('--border-color', '#DC0A2B');
    }
    
    return () => {
      document.documentElement.style.setProperty('--border-color', '#DC0A2B');
    };
  }, [data]);

  const handlePrevious = useCallback(() => {
    if (pokemonId > 1) {
      navigate(`/pokemon/${pokemonId - 1}`);
    }
  }, [navigate, pokemonId]);

  const handleNext = useCallback(() => {
    navigate(`/pokemon/${pokemonId + 1}`);
  }, [navigate, pokemonId]);

  if (isLoading) {
    return (
      <div className="pokemon-detail-container">
        <div className="loading">Loading Pokémon details...</div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="pokemon-detail-container">
        <div className="error-container">
          <p className="body-1-regular">
            {error instanceof Error 
              ? error.message 
              : 'Pokémon not found'}
          </p>
          <button className="btn-primary" onClick={() => navigate('/')}>
            Back to Pokédex
          </button>
        </div>
      </div>
    );
  }

  const primaryType = pokemon.types[0]?.name || 'normal';
  const typeColor = getTypeColor(primaryType);
  const maxStat = Math.max(...pokemon.stats.map((s: { base_stat: number }) => s.base_stat), 100);

  return (
    <div className="pokemon-detail-container">
      <SEO
        title={capitalizeFirst(pokemon.name)}
        description={`Learn about ${capitalizeFirst(pokemon.name)} - ${pokemon.types.map((t: { name: string }) => capitalizeFirst(t.name)).join(' and ')} type Pokémon. View stats, abilities, moves, and more.`}
        keywords={`${pokemon.name}, Pokémon, ${pokemon.types.map((t: { name: string }) => capitalizeFirst(t.name)).join(', ')}, Pokédex`}
      />
      <div
        className="pokemon-detail-header"
        style={{ backgroundColor: typeColor }}
      >
        <div className="header-top-row">
          <button className="back-button" onClick={() => navigate('/')}>
            ←
          </button>
          <h1 className="pokemon-name-header headline-bold">{capitalizeFirst(pokemon.name)}</h1>
          <div className="pokemon-number-header">
            <p className="subtitle-1-bold">#{String(pokemon.number).padStart(3, '0')}</p>
          </div>
        </div>
        <div className="header-content">
          <button
            className="nav-button nav-button-left"
            onClick={handlePrevious}
            disabled={pokemonId <= 1}
            aria-label="Previous Pokémon"
          >
            ←
          </button>
          <div className="pokemon-image-container">
            <img
              src={pokemon.image || '/placeholder-pokemon.png'}
              alt={pokemon.name}
              className="pokemon-detail-image"
              loading="eager"
              decoding="async"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder-pokemon.png';
              }}
            />
          </div>
          <button
            className="nav-button nav-button-right"
            onClick={handleNext}
            aria-label="Next Pokémon"
          >
            →
          </button>
        </div>
      </div>

      <div className="pokemon-detail-body">
        <div className="types-section">
          {pokemon.types.map((type: { slot: number; name: string }) => (
            <span
              key={type.slot}
              className="type-badge"
              style={{ backgroundColor: getTypeColor(type.name) }}
            >
              {capitalizeFirst(type.name)}
            </span>
          ))}
        </div>

        <section className="about-section">
          <h2 className="section-title subtitle-3-bold">About</h2>
          <div className="about-grid">
            <div className="about-item">
              <div className="about-icon">👜</div>
              <span className="about-value body-1-regular">{pokemon.weight} kg</span>
              <span className="about-label body-2-regular">Weight</span>
            </div>
            <div className="about-separator"></div>
            <div className="about-item">
              <div className="about-icon">📏</div>
              <span className="about-value body-1-regular">{pokemon.height} m</span>
              <span className="about-label body-2-regular">Height</span>
            </div>
            <div className="about-separator"></div>
            <div className="about-item about-abilities-column">
              <div className="abilities-column">
                {pokemon.abilities.slice(0, 2).map((ability: { name: string; is_hidden: boolean }, index: number) => (
                  <div key={index} className="ability-label body-2-regular">
                    {capitalizeFirst(ability.name)}
                    {ability.is_hidden && ' (Hidden)'}
                  </div>
                ))}
                <div className="moves-label body-2-regular">Moves</div>
              </div>
            </div>
          </div>
          {pokemon.description && (
            <p className="description body-1-regular">{pokemon.description}</p>
          )}
        </section>

        <section className="base-stats-section">
          <h2 className="section-title subtitle-3-bold">Base Stats</h2>
          <div className="stats-list">
            {pokemon.stats.map((stat: { name: string; base_stat: number }) => {
              const statName = stat.name
                .replace('special-', 'S')
                .toUpperCase()
                .replace('-', ' ');
              const percentage = (stat.base_stat / maxStat) * 100;
              return (
                <div key={stat.name} className="stat-item">
                  <div className="stat-header">
                    <span className="stat-name body-2-regular">{statName}</span>
                    <span className="stat-value body-2-regular">
                      {String(stat.base_stat).padStart(3, '0')}
                    </span>
                  </div>
                  <div className="stat-bar-container">
                    <div
                      className="stat-bar"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: typeColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>


        <section className="moves-section">
          <h2 className="section-title subtitle-3-bold">Moves</h2>
          <div className="moves-grid">
            {pokemon.moves.slice(0, 20).map((move: { name: string }, index: number) => (
              <span key={index} className="move-badge body-2-regular">
                {capitalizeFirst(move.name.replace('-', ' '))}
              </span>
            ))}
            {pokemon.moves.length > 20 && (
              <span className="move-more body-2-regular">
                +{pokemon.moves.length - 20} more
              </span>
            )}
          </div>
        </section>

        {pokemon.forms.length > 1 && (
          <section className="forms-section">
            <h2 className="section-title subtitle-3-bold">Forms</h2>
            <div className="forms-list">
              {pokemon.forms.map((form: { name: string }, index: number) => (
                <span key={index} className="form-badge body-2-regular">
                  {capitalizeFirst(form.name.replace('-', ' '))}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default PokemonDetailPage;
