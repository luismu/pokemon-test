const express = require('express');
const cors = require('cors');
const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';


app.use(cors());
app.use(express.json());

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate credentials
    if (username === 'admin' && password === 'admin') {
      // Generate JWT token
      const token = jwt.sign(
        { username: 'admin' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return res.json({
        success: true,
        token,
        user: { username: 'admin' }
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid username or password'
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    req.user = user;
    next();
  });
};

// Get paginated list of Pokémon
app.get('/api/pokemons', authenticateToken, async (req, res) => {
  try {
    const { offset = 0, limit = 20 } = req.query;
    const offsetNum = parseInt(offset);
    const limitNum = parseInt(limit);

    // Fetch from PokeAPI
    const response = await axios.get(`${POKEAPI_BASE_URL}/pokemon`, {
      params: {
        offset: offsetNum,
        limit: limitNum
      }
    });

    // Fetch detailed info for each Pokémon
    const pokemonPromises = response.data.results.map(async (pokemon) => {
      const detailResponse = await axios.get(pokemon.url);
      const data = detailResponse.data;
      
      return {
        id: data.id,
        name: data.name,
        number: data.id,
        image: data.sprites.other['official-artwork'].front_default || 
               data.sprites.front_default,
        types: data.types.map(t => ({
          name: t.type.name,
          slot: t.slot
        }))
      };
    });

    const pokemonList = await Promise.all(pokemonPromises);

    res.json({
      success: true,
      count: response.data.count,
      next: response.data.next,
      previous: response.data.previous,
      results: pokemonList
    });
  } catch (error) {
    console.error('Error fetching Pokémon list:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching Pokémon list'
    });
  }
});

// Get detailed Pokémon information
app.get('/api/pokemons/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pokemonId = parseInt(id);

    if (isNaN(pokemonId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Pokémon ID'
      });
    }

    // Fetch Pokémon details
    const pokemonResponse = await axios.get(`${POKEAPI_BASE_URL}/pokemon/${pokemonId}`);
    const pokemonData = pokemonResponse.data;

    // Fetch species data for additional info
    const speciesResponse = await axios.get(pokemonData.species.url);
    const speciesData = speciesResponse.data;

    // Get English description
    const description = speciesData.flavor_text_entries
      .find(entry => entry.language.name === 'en')?.flavor_text || '';

    // Fetch abilities details
    const abilitiesPromises = pokemonData.abilities.map(async (ability) => {
      const abilityResponse = await axios.get(ability.ability.url);
      return {
        name: ability.ability.name,
        is_hidden: ability.is_hidden,
        slot: ability.slot,
        effect: abilityResponse.data.effect_entries
          .find(entry => entry.language.name === 'en')?.effect || ''
      };
    });
    const abilities = await Promise.all(abilitiesPromises);

    // Get forms
    const formsPromises = pokemonData.forms.map(async (form) => {
      const formResponse = await axios.get(form.url);
      return {
        name: formResponse.data.name,
        url: form.url
      };
    });
    const forms = await Promise.all(formsPromises);

    const pokemonDetail = {
      id: pokemonData.id,
      name: pokemonData.name,
      number: pokemonData.id,
      image: pokemonData.sprites.other['official-artwork'].front_default || 
             pokemonData.sprites.front_default,
      types: pokemonData.types.map(t => ({
        name: t.type.name,
        slot: t.slot
      })),
      height: pokemonData.height / 10, // Convert to meters
      weight: pokemonData.weight / 10, 
      base_experience: pokemonData.base_experience,
      stats: pokemonData.stats.map(stat => ({
        name: stat.stat.name,
        base_stat: stat.base_stat,
        effort: stat.effort
      })),
      abilities,
      moves: pokemonData.moves.map(move => ({
        name: move.move.name,
        version_group_details: move.version_group_details
      })),
      forms,
      description
    };

    res.json({
      success: true,
      data: pokemonDetail
    });
  } catch (error) {
    console.error('Error fetching Pokémon details:', error);
    if (error.response && error.response.status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Pokémon not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching Pokémon details'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
