import { HashRouter, Route, Routes } from 'react-router-dom';
import { FavoritesProvider } from './hooks/useFavorites';
import { PantryProvider } from './hooks/usePantry';
import { NavBar } from './components/NavBar';
import { HomePage } from './pages/HomePage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { PantryPage } from './pages/PantryPage';
import { RoulettePage } from './pages/RoulettePage';
import { ScrollToTop } from './components/ScrollToTop';

export function AppRoutes() {
  return (
    <FavoritesProvider>
      <PantryProvider>
        <ScrollToTop />
        <NavBar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/recipe/:id" element={<RecipeDetailPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/pantry" element={<PantryPage />} />
          <Route path="/roulette" element={<RoulettePage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </PantryProvider>
    </FavoritesProvider>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
