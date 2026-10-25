import { useState, useContext } from 'react';
import { X } from 'lucide-react';
import { LanguageContext } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

const ProductModal = ({ product, onClose }) => {
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', address: '' });
  const { t, language } = useContext(LanguageContext);

  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
  const [selectedSize, setSelectedSize] = useState(hasSizes ? product.sizes[0] : null);

  const activePrice = selectedSize ? Number(selectedSize.price) : Number(product.price);
  const activeIsOffer = selectedSize ? !!selectedSize.isOffer : !!product.isOffer;
  const activeOldPrice = selectedSize 
    ? (selectedSize.isOffer && selectedSize.oldPrice ? Number(selectedSize.oldPrice) : null)
    : (product.isOffer && product.oldPrice ? Number(product.oldPrice) : null);

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    const phoneNumber = "201019060961";
    
    let text = '';
    if (selectedSize) {
      if (language === 'en') {
        text = `Hi, I want to order ${product.name} (Size: ${selectedSize.size}, Price: ${activePrice} EGP)\nName : ${formData.name}\nAddress : ${formData.address}`;
      } else {
        text = `اهلا لو سمحت عايز اطلب ${product.name} (الحجم: ${selectedSize.size}، السعر: ${activePrice} EGP)\nالإسم : ${formData.name}\nالعنوان : ${formData.address}`;
      }
    } else {
      if (language === 'en') {
        text = `Hi, I want to order ${product.name} (Price: ${activePrice} EGP)\nName : ${formData.name}\nAddress : ${formData.address}`;
      } else {
        text = `اهلا لو سمحت عايز اطلب ${product.name} (السعر: ${activePrice} EGP)\nالإسم : ${formData.name}\nالعنوان : ${formData.address}`;
      }
    }

    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="glass-surface"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '900px',
          borderRadius: '12px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: language === 'en' ? '1rem' : 'auto',
            left: language === 'ar' ? '1rem' : 'auto',
            color: 'var(--color-text-main)',
            background: 'rgba(0,0,0,0.5)',
            borderRadius: '50%',
            padding: '0.5rem',
            zIndex: 10,
            display: 'flex',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        <div style={{ flex: '1 1 400px', background: '#111' }}>
          <img 
            src={product.image || "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=800&auto=format&fit=crop"} 
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '300px' }}
          />
        </div>

        <div style={{ flex: '1 1 400px', padding: '3rem 2rem', display: 'flex', flexDirection: 'column' }}>
          <AnimatePresence mode="wait">
            {!showOrderForm ? (
              <motion.div 
                key="product-details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
              >
                <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '1rem' }}>
                  {t(product.category, product.category)} 
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{product.name}</h2>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                  {activeIsOffer && activeOldPrice && (
                    <span style={{ color: 'var(--color-text-muted)', textDecoration: 'line-through', fontSize: '1.2rem' }}>
                      {activeOldPrice} EGP
                    </span>
                  )}
                  <span style={{ color: 'var(--color-primary)', fontSize: '1.5rem', fontWeight: 600 }}>
                    {activePrice} EGP
                  </span>
                  {activeIsOffer && (
                    <span style={{ background: 'var(--color-danger)', color: 'white', padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderRadius: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
                      {t('Offer', 'عرض')}
                    </span>
                  )}
                </div>

                {/* ── Size Selection Section ── */}
                {hasSizes && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem', fontWeight: 600 }}>
                      {t('Select Size', 'اختر الحجم')}: {selectedSize ? selectedSize.size : ''}
                    </label>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      {product.sizes.map((s, idx) => {
                        const isSelected = selectedSize && selectedSize.size === s.size;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedSize(s)}
                            style={{
                              padding: '0.5rem 1.2rem',
                              borderRadius: '6px',
                              border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-glass-border)',
                              background: isSelected ? 'rgba(220, 184, 88, 0.18)' : 'rgba(0, 0, 0, 0.4)',
                              color: isSelected ? 'var(--color-primary)' : 'var(--color-text-main)',
                              fontWeight: isSelected ? 700 : 500,
                              fontSize: '0.85rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              boxShadow: isSelected ? '0 0 12px rgba(220, 184, 88, 0.25)' : 'none'
                            }}
                          >
                            {s.size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', flex: 1 }}>
                  {product.description || t("A captivating blend of the finest ingredients, crafted to leave a memorable impression. Perfect for those who seek elegance and distinction.", "مزيج آسر من أجود المكونات، صُمم ليترك انطباعاً لا يُنسى. مثالي لمن يبحثون عن الأناقة والتميز.")}
                </p>

                <button 
                  className="btn-primary" 
                  onClick={() => setShowOrderForm(true)}
                  style={{ width: '100%', padding: '1rem' }}
                >
                  {t('Order via WhatsApp', 'اطلب عبر واتساب')}
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="order-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
              >
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>{t('Complete Your Order', 'أكمل طلبك')}</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                  {t('You are ordering:', 'أنت تطلب:')} <strong>{product.name}</strong> {selectedSize ? `(${selectedSize.size})` : ''} — <strong>{activePrice} EGP</strong>
                </p>

                <form onSubmit={handleOrderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{t('Full Name', 'الاسم الكامل')}</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder={t('Enter your name', 'أدخل اسمك')}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{t('Delivery Address', 'عنوان التوصيل')}</label>
                    <textarea 
                      required
                      rows="3"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder={t('Enter your full address', 'أدخل عنوانك بالكامل')}
                    ></textarea>
                  </div>
                  
                  <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem', paddingTop: '2rem' }}>
                    <button type="button" className="btn-outline" onClick={() => setShowOrderForm(false)} style={{ flex: 1 }}>
                      {t('Back', 'رجوع')}
                    </button>
                    <button type="submit" className="btn-primary" style={{ flex: 2 }}>
                      {t('Send to WhatsApp', 'أرسل عبر واتساب')}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductModal;

