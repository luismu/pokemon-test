import React, { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pokemon } from '../services/api';
import { getTypeColor, capitalizeFirst } from '../utils/pokemonTypes';
import './PokemonCard.css';

interface PokemonCardProps {
  pokemon: Pokemon;
}

const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon }) => {
  const navigate = useNavigate();
  
  const primaryType = useMemo(() => pokemon.types[0]?.name || 'normal', [pokemon.types]);
  const typeColor = useMemo(() => getTypeColor(primaryType), [primaryType]);
  const formattedNumber = useMemo(
    () => `#${String(pokemon.number).padStart(3, '0')}`,
    [pokemon.number]
  );
  const capitalizedName = useMemo(
    () => capitalizeFirst(pokemon.name),
    [pokemon.name]
  );

  const handleClick = useCallback(() => {
    navigate(`/pokemon/${pokemon.id}`);
  }, [navigate, pokemon.id]);

  const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/placeholder-pokemon.png';
  }, []);

  return (
    <div
      className="pokemon-card"
      onClick={handleClick}
      style={{ '--type-color': typeColor } as React.CSSProperties}
    >
      <div className="pokemon-card-number">{formattedNumber}</div>
      <div className="pokemon-card-image-container">
        <img
          src={pokemon.image || '/placeholder-pokemon.png'}
          alt={pokemon.name}
          className="pokemon-card-image"
          loading="lazy"
          decoding="async"
          onError={handleImageError}
        />
      </div>
      <div className="pokemon-card-name subtitle-1-bold">
        {capitalizedName}
      </div>
    </div>
  );
};

export default React.memo(PokemonCard);
