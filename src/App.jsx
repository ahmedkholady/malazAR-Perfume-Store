import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Admin from './pages/Admin';

// Main site layout wrapper
const SiteLayout = () => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Navbar />
    <main style={{ flex: 1 }}>
      <Home />
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* Admin — fully standalone, no Navbar/Footer */}
        <Route path="/admin" element={<Admin />} />
        {/* Main website */}
        <Route path="/*" element={<SiteLayout />} />
      </Routes>
    </Router>
  );
}

export default App;

