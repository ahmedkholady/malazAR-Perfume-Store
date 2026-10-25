import { useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';

const Footer = () => {
  const { t } = useContext(LanguageContext);

  return (
    <footer style={{ 
      background: 'var(--color-surface)', 
      padding: '4rem 0 2rem',
      marginTop: 'auto',
      borderTop: '1px solid var(--color-glass-border)'
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
          <div>
            <h3 style={{ color: 'var(--color-primary)', fontSize: '1.5rem', marginBottom: '1rem', letterSpacing: '2px', fontFamily: 'var(--font-serif)' }}>
              MALAZAR | ملاذار
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', maxWidth: '300px', lineHeight: 1.7 }}>
              {t(
                'Crafting unforgettable olfactory experiences. Discover the essence of luxury in every drop.',
                'نصنع تجارب عطرية لا تُنسى. اكتشف جوهر الفخامة في كل قطرة.'
              )}
            </p>
          </div>
          
          <div>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', letterSpacing: '1px', color: 'var(--color-text-main)' }}>
              {t('Quick Links', 'روابط سريعة')}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li><a href="/" style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', transition: 'color 0.3s' }} onMouseEnter={e => e.target.style.color='var(--color-primary)'} onMouseLeave={e => e.target.style.color='var(--color-text-muted)'}>{t('Home', 'الرئيسية')}</a></li>
              <li><a href="/#about" style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', transition: 'color 0.3s' }} onMouseEnter={e => e.target.style.color='var(--color-primary)'} onMouseLeave={e => e.target.style.color='var(--color-text-muted)'}>{t('Our Story', 'قصتنا')}</a></li>
              <li><a href="/#products" style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', transition: 'color 0.3s' }} onMouseEnter={e => e.target.style.color='var(--color-primary)'} onMouseLeave={e => e.target.style.color='var(--color-text-muted)'}>{t('Collection', 'المجموعة')}</a></li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', letterSpacing: '1px', color: 'var(--color-text-main)' }}>
              {t('Contact', 'تواصل معنا')}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                
                <a 
                  href="https://www.facebook.com/profile.php?id=61590210727230"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: 600 }}
                >
                  {t('Facebook', 'فيسبوك')}: MALAZAR.frag
                </a>
              </li>
              <li>
                <a 
                  href="https://wa.me/201019060961"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: 600 }}
                >
                  {t('WhatsApp', 'واتساب')}: +201019060961
                </a>
              </li>
              <li style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                {t('Cairo, Egypt', 'القاهرة، مصر')}
              </li>
            </ul>
          </div>
        </div>
        
        <div style={{ 
          textAlign: 'center', 
          paddingTop: '2rem', 
          borderTop: '1px solid var(--color-glass-border)',
          color: 'var(--color-text-muted)',
          fontSize: '0.8rem'
        }}>
          &copy; {new Date().getFullYear()} MALAZAR Fragrances | ملاذار. {t('All rights reserved.', 'جميع الحقوق محفوظة.')}
        </div>
      </div>
    </footer>
  );
};

export default Footer;