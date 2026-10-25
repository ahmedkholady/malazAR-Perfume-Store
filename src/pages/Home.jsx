import { useEffect, useState, useContext } from 'react';
import { supabase } from '../supabaseClient';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import { LanguageContext } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';



const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useContext(LanguageContext);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Try fetching products with product_sizes relation
        let { data, error } = await supabase
          .from('products')
          .select('*, product_sizes(*)')
          .order('created_at', { ascending: false });

        if (error) {
          const fallback = await supabase
            .from('products')
            .select('*, product_sizes(*)')
            .order('createdAt', { ascending: false });

          if (fallback.error) {
            const basic = await supabase
              .from('products')
              .select('*, product_sizes(*)');
            if (basic.error) {
              // Fallback if product_sizes table doesn't exist yet
              const basicProd = await supabase.from('products').select('*');
              if (basicProd.error) throw basicProd.error;
              data = basicProd.data;
            } else {
              data = basic.data;
            }
          } else {
            data = fallback.data;
          }
        }

        const productsList = (data || []).map(item => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          oldPrice: item.oldPrice !== undefined ? item.oldPrice : (item.old_price !== undefined ? item.old_price : null),
          category: item.category,
          description: item.description,
          isOffer: item.isOffer !== undefined ? !!item.isOffer : (item.is_offer !== undefined ? !!item.is_offer : false),
          image: item.image,
          createdAt: item.createdAt || item.created_at,
          sizes: Array.isArray(item.product_sizes) ? item.product_sizes.map(s => ({
            id: s.id,
            size: s.size,
            price: Number(s.price),
            oldPrice: s.oldPrice !== undefined && s.oldPrice !== null ? Number(s.oldPrice) : (s.old_price !== undefined && s.old_price !== null ? Number(s.old_price) : null),
            isOffer: s.isOffer !== undefined ? !!s.isOffer : (s.is_offer !== undefined ? !!s.is_offer : false)
          })) : []
        }));

        setProducts(productsList);
      } catch (err) {
        console.error('Failed to fetch products from Supabase:', err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = ['All', 'Men', 'Women', 'Unisex', 'Body Splash', 'Offers'];
  const categoryTranslations = {
    'All': t('All', 'الكل'),
    'Men': t('Men', 'رجالي'),
    'Women': t('Women', 'نسائي'),
    'Unisex': t('Unisex', 'للجنسين'),
    'Body Splash': t('Body Splash', 'معطر جسم'),
    'Offers': t('Offers', 'عروض'),
  };

  const filteredProducts = products.filter(product => {
    const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
    const hasSizeOffer = hasSizes && product.sizes.some(s => s.isOffer);
    const matchesCategory =
      filter === 'All' ? true :
        filter === 'Offers' ? (product.isOffer || hasSizeOffer) :
          product.category === filter;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = q === '' ||
      product.name.toLowerCase().includes(q) ||
      (product.description || '').toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
  };
  const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } }
  };

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{
        height: '100vh', minHeight: '600px', display: 'flex', alignItems: 'center',
        position: 'relative',
        background: 'linear-gradient(160deg, rgba(17,5,8,0.5) 0%, rgba(0,0,0,0.85) 100%), url("./../../public/cover page.jpeg") center/cover no-repeat'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <motion.div initial="hidden" animate="visible" variants={fadeUp} style={{ maxWidth: '620px' }}>
            <p style={{ color: 'var(--color-primary)', fontSize: '0.85rem', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '1rem', fontWeight: 600 }}>
              MALAZAR | ملاذار
            </p>
            <h1 style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)', lineHeight: 1.1, marginBottom: '1.5rem', textTransform: 'uppercase', color: '#fff', fontFamily: 'var(--font-serif)' }}>
              {t('The Essence of', 'جوهر')} <br />
              <span style={{ color: 'var(--color-primary)' }}>{t('Luxury', 'الفخامة')}</span>
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', marginBottom: '2.5rem', maxWidth: '450px', lineHeight: 1.8 }}>
              {t(
                'Discover an exclusive collection of high-end perfumes crafted for those who appreciate the finer things in life.',
                'اكتشف مجموعة حصرية من العطور الفاخرة المصممة لمن يقدرون أرقى الأشياء في الحياة.'
              )}
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a href="#products" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '0.95rem' }}>
                {t('Explore Collection', 'استكشف المجموعة')}
              </a>
              <a href="#about" className="btn-outline" style={{ padding: '1rem 2rem', fontSize: '0.95rem', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>
                {t('Our Story', 'قصتنا')}
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" style={{ padding: '8rem 0', background: 'var(--color-bg)' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4rem', alignItems: 'center' }}>
            <motion.div
              initial="hidden" whileInView="visible"
              viewport={{ once: true, amount: 0.2 }} variants={fadeUp}
              style={{ flex: '1 1 380px' }}
            >
              <p style={{ color: 'var(--color-primary)', fontSize: '0.8rem', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '1rem' }}>
                {t('Est. 2024', 'تأسست 2024')}
              </p>
              <h2 style={{ fontSize: 'clamp(2rem,4vw,2.8rem)', marginBottom: '1.5rem', color: 'var(--color-text-main)', lineHeight: 1.2 }}>
                {t('Our Heritage', 'تراثنا')}
              </h2>
              <div style={{ width: '50px', height: '2px', background: 'var(--color-primary)', marginBottom: '1.5rem' }} />
              <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginBottom: '1.2rem', lineHeight: 1.9 }}>
                {t(
                  'MALAZAR was born from a desire to create truly exceptional fragrances. We source only the rarest and most precious ingredients from around the world to compose scents that tell a story.',
                  'ولدت ملاذار من الرغبة في ابتكار عطور استثنائية حقاً. نحن نحصل على أندر وأثمن المكونات من جميع أنحاء العالم لتركيب روائح تروي قصة.'
                )}
              </p>
              <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', lineHeight: 1.9 }}>
                {t(
                  'Each bottle is a masterpiece, designed to evoke emotion and leave a lasting impression. Experience the pinnacle of olfactory artistry.',
                  'كل زجاجة هي تحفة فنية، مصممة لإثارة المشاعر وترك انطباع دائم. جرب قمة الفن العطري.'
                )}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6 }}
              style={{ flex: '1 1 380px' }}
            >
              <img
                src="./../../public/our hiertage.jpeg"
                alt={t('Luxury Perfume', 'عطر فاخر')}
                loading="lazy"
                style={{ width: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 25px 50px rgba(0,0,0,0.4)', border: '1px solid var(--color-glass-border)' }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Products ── */}
      <section id="products" style={{ padding: '6rem 0', background: 'var(--color-surface)' }}>
        <div className="container">
          <motion.div
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.1 }} variants={fadeUp}
            style={{ textAlign: 'center', marginBottom: '3rem' }}
          >
            <h2 style={{ fontSize: 'clamp(2rem,4vw,2.8rem)', marginBottom: '0.5rem' }}>
              {t('The Collection', 'المجموعة')}
            </h2>
            <div style={{ width: '50px', height: '2px', background: 'var(--color-primary)', margin: '1rem auto 2.5rem' }} />

            {/* ── Search Bar ── */}
            <div style={{ maxWidth: '480px', margin: '0 auto 2rem', position: 'relative' }}>
              <Search
                size={18}
                style={{
                  position: 'absolute',
                  top: '50%', transform: 'translateY(-50%)',
                  left: '1rem', color: 'var(--color-primary)',
                  pointerEvents: 'none'
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('Search perfumes...', 'ابحث عن عطر...')}
                style={{
                  width: '100%',
                  padding: '0.85rem 3rem',
                  borderRadius: '40px',
                  border: '1px solid var(--color-glass-border)',
                  background: 'var(--color-bg)',
                  color: 'var(--color-text-main)',
                  fontSize: '0.95rem',
                  outline: 'none',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--color-primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(220,184,88,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-glass-border)'; e.target.style.boxShadow = 'none'; }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                    right: '1rem', color: 'var(--color-text-muted)',
                    background: 'none', border: 'none', cursor: 'pointer', display: 'flex'
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* ── Category Filters ── */}
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              {categories.map(cat => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`category-tab ${active ? 'active' : ''}`}
                  >
                    {categoryTranslations[cat]}
                  </button>
                );
              })}
            </div>

            {/* Search result count */}
            {searchQuery && (
              <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                {filteredProducts.length} {t('result(s) for', 'نتيجة لـ')} &ldquo;{searchQuery}&rdquo;
              </p>
            )}
          </motion.div>

          {/* ── Product Grid ── */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--color-primary)', fontSize: '1.1rem' }}>
              {t('Loading collection...', 'جاري تحميل المجموعة...')}
            </div>
          ) : filteredProducts.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={filter + searchQuery}
                variants={stagger} initial="hidden" animate="visible"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '2rem' }}
              >
                {filteredProducts.map(product => (
                  <motion.div key={product.id} variants={fadeUp}>
                    <ProductCard product={product} onClick={() => setSelectedProduct(product)} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          ) : (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--color-text-muted)' }}
            >
              <Search size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p style={{ fontSize: '1.1rem' }}>
                {t('No products found.', 'لم يتم العثور على منتجات.')}
              </p>
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="btn-outline" style={{ marginTop: '1.5rem', padding: '0.6rem 1.5rem', fontSize: '0.85rem' }}>
                  {t('Clear Search', 'مسح البحث')}
                </button>
              )}
            </motion.div>
          )}
        </div>
      </section>



      {/* ── Product Modal ── */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
