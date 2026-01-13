# Pokémon App

A full-stack Pokémon application with authentication, search, and detailed Pokémon information. Built as a technical interview exercise demonstrating React, TypeScript, Express.js, and modern web development practices.

## Features

### Authentication
- ✅ Login screen with username/password validation
- ✅ Credentials: `admin` / `admin`
- ✅ Form validation with error messages
- ✅ JWT-based authentication
- ✅ Protected routes (redirects based on auth state)
- ✅ Persistent login using localStorage

### Main Pokédex Page
- ✅ Search functionality (by name or number, e.g., "Pikachu" or "#025")
- ✅ Sort by name or number (toggle button)
- ✅ Pagination with "Load More" button
- ✅ Pokémon cards displaying:
  - Pokémon image
  - Name
  - Number (formatted as #001, #002, etc.)
- ✅ Responsive grid layout

### Detail View
- ✅ Comprehensive Pokémon information:
  - About section (weight, height, base experience, description)
  - Base stats with visual progress bars
  - Abilities list (including hidden abilities)
  - Moves list (showing first 20, with count of remaining)
  - Forms (if available)
- ✅ Navigation between Pokémon (previous/next buttons)
- ✅ Type-based color theming

### Design System
- ✅ Color palette implementation:
  - Primary color (#DC0A2B)
  - All 18 Pokémon type colors
  - Grayscale palette
- ✅ Typography system:
  - Headers (Headline, Subtitles 1-3)
  - Body text (Body 1-3, Caption)
- ✅ Elevation (drop shadows and inner shadows)
- ✅ Mobile-first responsive design

### Additional Features
- ✅ SEO optimization (meta tags, dynamic titles)
- ✅ Error handling and loading states
- ✅ Accessible UI components
- ✅ Clean, maintainable code architecture
- ✅ **Performance optimizations**:
  - React.memo for component memoization
  - useMemo and useCallback hooks
  - Debounced search (300ms)
  - Lazy loading of images
  - Code splitting with React.lazy
  - Incremental data loading
  - Intersection Observer for infinite scroll
  - **React Query (TanStack Query)** for intelligent caching:
    - Automatic request deduplication
    - Background data synchronization
    - Smart prefetching (hover, navigation)
    - Infinite query support
    - Optimized cache management

### IA PROMPT
- Scan my folders and files and help me with Documentation in README have in count the aspects of features, tech stack, backend, frontend, perfomance optimization
- The performance of the app is too bad, I need improve it. I want use react query cache system, debounce and prevent re-renders with useMemo and useCallback, show me firstly the possible solution and after I will approve.
- I need keep the border and it should be dynamic according to the type of pokemon and his respective color, show me the possible solution options and I will approve.

## Tech Stack

### Frontend
- **React 18** with **TypeScript**
- **Vite** for build tooling and dev server
- **React Router** for navigation
- **Context API** for state management
- **Axios** for API calls
- **CSS3** with custom properties (design system)

### Backend
- **Node.js** with **Express.js**
- **JWT** for authentication
- **Axios** for PokeAPI integration
- **CORS** enabled for frontend communication

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. **Install backend dependencies:**
```bash
cd backend
npm install
```

2. **Install frontend dependencies:**
```bash
cd frontend
npm install
```

### Running the Application

1. **Start the backend server:**
```bash
cd backend
npm start
```
The backend will run on `http://localhost:3001`

2. **Start the frontend development server:**
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:3000` and automatically open in your browser.

### Login Credentials
- **Username:** `admin`
- **Password:** `admin`

## API Endpoints

### Authentication
- `POST /api/login` - Authenticate user
  - Body: `{ username: string, password: string }`
  - Returns: `{ success: boolean, token: string, user: object }`

### Pokémon
- `GET /api/pokemons` - Get paginated list of Pokémon
  - Query params: `offset` (default: 0), `limit` (default: 20)
  - Requires: Bearer token in Authorization header
  - Returns: `{ success: boolean, count: number, results: Pokemon[] }`

- `GET /api/pokemons/:id` - Get detailed Pokémon information
  - Requires: Bearer token in Authorization header
  - Returns: `{ success: boolean, data: PokemonDetail }`


## Project Structure

```
pokemon-test/
├── backend/
│   ├── server.js          # Express server with API endpoints
│   ├── package.json       # Backend dependencies
│   └── .env.example       # Environment variables template
├── frontend/
│   ├── public/
│   │   ├── index.html     # HTML template
│   │   ├── manifest.json  # PWA manifest
│   │   └── robots.txt     # SEO robots file
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   ├── PokemonCard.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   └── SEO.tsx
│   │   ├── contexts/      # React contexts
│   │   │   └── AuthContext.tsx
│   │   ├── pages/         # Page components
│   │   │   ├── Login.tsx
│   │   │   ├── Pokedex.tsx
│   │   │   └── PokemonDetail.tsx
│   │   ├── services/      # API services
│   │   │   └── api.ts
│   │   ├── utils/         # Utility functions
│   │   │   └── pokemonTypes.ts
│   │   ├── App.tsx        # Main app component
│   │   └── index.tsx      # Entry point
│   ├── package.json       # Frontend dependencies
│   └── tsconfig.json      # TypeScript configuration
├── .gitignore
├── README.md
└── SETUP.md              # Detailed setup instructions
```

## Architecture Decisions

### State Management
- **Context API** chosen over Redux for simplicity and scalability
- Authentication state managed globally via `AuthContext`
- Local component state for UI interactions

### Routing
- **React Router v6** for navigation
- Protected routes using wrapper components
- Automatic redirects based on authentication state

### API Design
- Lightweight Express backend acts as a proxy to PokeAPI
- JWT tokens for stateless authentication
- Error handling with meaningful messages

### Styling
- CSS with CSS Variables for design system
- Mobile-first responsive design
- Component-scoped CSS files

### SEO
- Dynamic meta tags via React component
- Semantic HTML structure
- Proper heading hierarchy

## Future Enhancements

The architecture supports easy addition of:
- Favorites/bookmarks
- Pokémon comparison
- Advanced filtering (by type, generation, etc.)
- User profiles
- Dark/light theme toggle
- PWA features (offline support)

## Notes

- The app loads up to 1000 Pokémon for search functionality
- Images are fetched from PokeAPI's official artwork
- All Pokémon data is sourced from [PokeAPI](https://pokeapi.co/)
- Design follows the provided Figma specifications
