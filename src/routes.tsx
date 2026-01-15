import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import OfertaEspecial from './ofertaespecial';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/ofertaespecial" element={<OfertaEspecial />} />
      </Routes>
    </BrowserRouter>
  );
}
