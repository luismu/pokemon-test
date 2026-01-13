export const pokemonTypeColors: Record<string, string> = {
  bug: '#A7B723',
  dark: '#70574C',
  dragon: '#7037FF',
  electric: '#F9CF30',
  fairy: '#E96EAC',
  fighting: '#C12239',
  fire: '#F57031',
  flying: '#A891EC',
  ghost: '#70559B',
  normal: '#AAA67F',
  grass: '#74C848',
  ground: '#DEC168',
  ice: '#9AD6DF',
  poison: '#A43E9E',
  psychic: '#FB5584',
  rock: '#B6A136',
  steel: '#B7B9D0',
  water: '#6493EB',
};

export const getTypeColor = (typeName: string): string => {
  return pokemonTypeColors[typeName.toLowerCase()] || pokemonTypeColors.normal;
};

export const capitalizeFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};
