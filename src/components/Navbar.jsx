import { Link } from 'react-router-dom';
import { Menu, X, Sun, Moon, Globe } from 'lucide-react';
import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LanguageContext } from '../context/LanguageContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const { t, toggleLanguage, language } = useContext(LanguageContext);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 60);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <header style={{
        background: isScrolled
          ? 'rgba(17, 5, 8, 0.96)'
          : 'transparent',
        backdropFilter: isScrolled ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: isScrolled ? 'blur(16px)' : 'none',
        position: 'fixed',
        width: '100%',
        top: 0,
        zIndex: 200,
        borderBottom: isScrolled
          ? '1px solid rgba(220, 184, 88, 0.18)'
          : '1px solid transparent',
        transition: 'background 0.4s ease, border-color 0.4s ease',
        willChange: 'transform',
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '80px',
        }}>

          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              border: '2px solid var(--color-primary)',
              overflow: 'hidden',
              boxShadow: '0 0 12px rgba(220,184,88,0.35)',
              flexShrink: 0,
            }}>
              <img
                src="/logo.jpeg"
                alt="MALAZAR Logo"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <span style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.3rem',
              fontWeight: 700,
              letterSpacing: '1px',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              MALAZAR
              <span style={{ fontWeight: 300, opacity: 0.7, fontSize: '1rem' }}>|</span>
              <span style={{ fontFamily: "'Cairo', sans-serif", fontSize: '1.1rem' }}>ملاذار</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="desktop-nav" style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
            <Link to="/" className="nav-link">{t('Home', 'الرئيسية')}</Link>
            <a href="/#about" className="nav-link">{t('Story', 'قصتنا')}</a>
            <a href="/#products" className="nav-link">{t('Collection', 'المجموعة')}</a>

            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              borderInlineStart: '1px solid var(--color-glass-border)',
              paddingInlineStart: '1rem',
            }}>
              <button
                onClick={toggleLanguage}
                className="icon-btn"
                title="Switch Language"
                style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '1px' }}
              >
                <Globe size={16} />
                {language === 'en' ? 'AR' : 'EN'}
              </button>
              <button onClick={toggleTheme} className="icon-btn" title="Toggle Theme">
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="mobile-toggle" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={toggleLanguage} className="icon-btn" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
              {language === 'en' ? 'AR' : 'EN'}
            </button>
            <button onClick={toggleTheme} className="icon-btn">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setIsOpen(v => !v)} className="icon-btn">
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              style={{
                position: 'fixed', inset: 0, zIndex: 150,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(4px)',
              }}
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: language === 'ar' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              style={{
                position: 'fixed',
                top: 0,
                [language === 'ar' ? 'left' : 'right']: 0,
                width: '280px',
                height: '100vh',
                background: 'var(--color-surface)',
                zIndex: 300,
                display: 'flex',
                flexDirection: 'column',
                padding: '2rem 1.5rem',
                borderInlineStart: '1px solid var(--color-glass-border)',
              }}
            >
              <button
                onClick={() => setIsOpen(false)}
                style={{ alignSelf: 'flex-end', color: 'var(--color-text-main)', marginBottom: '2rem' }}
                className="icon-btn"
              >
                <X size={24} />
              </button>

              {/* Drawer Logo */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2.5rem' }}>
                <img src="/logo.jpeg" alt="MALAZAR" style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  border: '2px solid var(--color-primary)', objectFit: 'cover',
                }} />
                <span style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-serif)', fontSize: '1.1rem', fontWeight: 700 }}>
                  MALAZAR
                </span>
              </div>

              <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <Link to="/" onClick={() => setIsOpen(false)} className="mobile-link">{t('Home', 'الرئيسية')}</Link>
                <a href="/#about" onClick={() => setIsOpen(false)} className="mobile-link">{t('Story', 'قصتنا')}</a>
                <a href="/#products" onClick={() => setIsOpen(false)} className="mobile-link">{t('Collection', 'المجموعة')}</a>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .icon-btn {
          color: var(--color-text-main);
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: color 0.25s ease;
          padding: 0.25rem;
        }
        .icon-btn:hover { color: var(--color-primary); }

        .nav-link {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: var(--color-text-main);
          position: relative;
          transition: color 0.3s ease;
          padding-bottom: 2px;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 0;
          height: 1px;
          background: var(--color-primary);
          transition: width 0.3s ease;
        }
        [dir="rtl"] .nav-link::after { left: auto; right: 0; }
        .nav-link:hover::after { width: 100%; }
        .nav-link:hover { color: var(--color-primary); }

        .mobile-link {
          font-size: 1.1rem;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--color-text-main);
          transition: color 0.25s ease;
        }
        .mobile-link:hover { color: var(--color-primary); }

        .desktop-nav { display: none !important; }
        .mobile-toggle { display: flex !important; }

        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
      `}</style>
    </>
  );
};

export default Navbar;
