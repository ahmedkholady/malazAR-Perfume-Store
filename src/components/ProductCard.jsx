import { useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';

const ProductCard = ({ product, onClick }) => {
  const { t } = useContext(LanguageContext);
  
  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
  const minPrice = hasSizes ? Math.min(...product.sizes.map(s => Number(s.price))) : Number(product.price);

  const isAllSizesOnSale = hasSizes && product.sizes.every(s => s.isOffer);
  const isAnySizeOnSale = hasSizes && product.sizes.some(s => s.isOffer);
  const showBadge = hasSizes ? isAnySizeOnSale : product.isOffer;
  const badgeLabel = hasSizes ? (isAllSizesOnSale ? t('Sale', 'تخفيض') : t('Offer', 'عرض')) : t('Sale', 'تخفيض');

  return (
    <div 
      className="product-card glass-card"
      onClick={onClick}
      style={{
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative',
      }}
    >
      {/* Sale / Offer Badge */}
      {showBadge && (
        <div style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          background: 'var(--color-danger)',
          color: 'white',
          padding: '0.25rem 0.75rem',
          fontSize: '0.75rem',
          fontWeight: 600,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          zIndex: 10,
          borderRadius: '2px'
        }}>
          {badgeLabel}
        </div>
      )}

      <div style={{ 
        height: '350px', 
        overflow: 'hidden',
        background: '#111'
      }}>
        <img 
          src={product.image || "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=600&auto=format&fit=crop"} 
          alt={product.name}
          className="product-img"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.6s ease'
          }}
        />
      </div>

      <div style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.5rem' }}>
          {product.category}
        </div>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-serif)' }}>
          {product.name}
        </h3>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center' }}>
          {!hasSizes && product.isOffer && product.oldPrice && (
            <span style={{ color: 'var(--color-text-muted)', textDecoration: 'line-through', fontSize: '0.9rem' }}>
              {product.oldPrice} EGP
            </span>
          )}
          <span style={{ color: 'var(--color-text-main)', fontSize: '1.1rem', fontWeight: 600 }}>
            {hasSizes && product.sizes.length > 1 ? `${t('From', 'من')} ${minPrice} EGP` : `${minPrice} EGP`}
          </span>
        </div>
      </div>

      <style>{`
        .product-card:hover {
          transform: translateY(-10px);
          border-color: var(--color-primary);
          box-shadow: 0 15px 30px rgba(0,0,0,0.5);
        }
        .product-card:hover .product-img {
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
