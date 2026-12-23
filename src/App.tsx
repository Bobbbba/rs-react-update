/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { Route, Routes, useParams } from 'react-router';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { CatalogPage } from './pages/CatalogPage';
import { CharacterDetails } from './pages/CharacterDetails';
import { NotFoundPage } from './pages/NotFoundPage';

function CharacterDetailsWithKey() {
  const { id } = useParams();
  return <CharacterDetails key={id} />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route element={<CatalogPage />}>
          <Route index element={null} />
          <Route path="character/:id" element={<CharacterDetailsWithKey />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
