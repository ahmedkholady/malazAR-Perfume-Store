import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Trash2, Edit, Plus, ImageIcon, LogOut, Package, X, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const emptyForm = { name: '', price: '', oldPrice: '', category: 'Men', description: '', isOffer: false, image: '', sizes: [] };

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [sizeInput, setSizeInput] = useState('');
  const [sizePriceInput, setSizePriceInput] = useState('');
  const [sizeOldPriceInput, setSizeOldPriceInput] = useState('');
  const [sizeIsOfferInput, setSizeIsOfferInput] = useState(false);
  const [editingSizeIndex, setEditingSizeIndex] = useState(null);
  const [toast, setToast] = useState('');
  
  const [showSettings, setShowSettings] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      let validUser = 'kareem';
      let validPass = 'kemoo';
      
      try {
        const { data, error } = await supabase
          .from('settings')
          .select('*')
          .eq('id', 'admin')
          .maybeSingle();

        if (error) {
          console.warn('Supabase settings query returned error, using defaults:', error);
        } else if (data) {
          if (data.username) validUser = data.username;
          if (data.password) validPass = data.password;
        }
      } catch (dbErr) {
        console.warn('Supabase settings read failed, using defaults:', dbErr);
      }

      if (username.toLowerCase() === validUser.toLowerCase() && password === validPass) {
        setIsAuthenticated(true);
        setLoginError('');
        fetchProducts();
      } else {
        setLoginError('Incorrect username or password.');
      }
    } catch (err) {
      console.error("Login catch block error:", err);
      setLoginError(`Failed to login: ${err.message}`);
    }
  };

  const openSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('id', 'admin')
        .maybeSingle();

      if (error) {
        console.warn('Supabase load settings error:', error);
      }

      if (data) {
        setNewUsername(data.username || 'kareem');
        setNewPassword(data.password || 'kemoo');
      } else {
        setNewUsername('kareem');
        setNewPassword('kemoo');
      }
      setShowSettings(true);
    } catch (err) {
      console.error(err);
      showToast(`❌ Load error: ${err.message}`);
      setNewUsername('kareem');
      setNewPassword('kemoo');
      setShowSettings(true);
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ id: 'admin', username: newUsername, password: newPassword });

      if (error) throw error;
      showToast('✅ Settings updated!');
      setShowSettings(false);
    } catch (err) {
      console.error("Save settings error:", err);
      showToast(`❌ Failed to save: ${err.message}`);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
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
          const basic = await supabase.from('products').select('*, product_sizes(*)');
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

      setProducts((data || []).map(item => ({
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
      })));
    } catch (err) { 
      console.error(err); 
      showToast('❌ Failed to load products.');
    }
    finally { setLoading(false); }
  };

  const handleImageUpload = async () => {
    if (!imageFile) return formData.image;
    setUploading(true);
    try {
      const bucketName = import.meta.env.VITE_SUPABASE_BUCKET || 'products';
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
      const filePath = `products/${fileName}`;

      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, imageFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (err) {
      console.error('Image upload failed:', err);
      showToast(`❌ Image upload failed: ${err.message}`);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const syncProductSizes = async (productId, sizesList) => {
    if (!productId) return;
    try {
      const formattedSizes = (sizesList || []).map(s => ({
        size: s.size,
        price: Number(s.price),
        oldPrice: s.isOffer && s.oldPrice ? Number(s.oldPrice) : null,
        isOffer: !!s.isOffer
      }));

      const { error: rpcErr } = await supabase.rpc('sync_product_sizes', {
        p_product_id: productId,
        p_sizes: formattedSizes
      });

      if (rpcErr) {
        const { error: delErr } = await supabase.from('product_sizes').delete().eq('product_id', productId);
        if (delErr) console.warn('Deleting existing sizes warning:', delErr);

        if (formattedSizes.length > 0) {
          const rowsToInsert = formattedSizes.map(s => ({
            product_id: productId,
            size: s.size,
            price: s.price,
            old_price: s.oldPrice,
            is_offer: s.isOffer
          }));
          const { error: insErr } = await supabase.from('product_sizes').insert(rowsToInsert);
          if (insErr) throw insErr;
        }
      }
    } catch (err) {
      console.error('Size synchronization failed:', err);
      showToast(`⚠️ Saved product, but failed to sync sizes: ${err.message}`);
    }
  };

  const handleAddOrUpdateSize = () => {
    const sName = sizeInput.trim();
    if (!sName) {
      showToast('⚠️ Please enter a size (e.g. 50 ML).');
      return;
    }
    const numPrice = Number(sizePriceInput);
    if (!sizePriceInput || isNaN(numPrice) || numPrice <= 0) {
      showToast('⚠️ Please enter a valid price for the size.');
      return;
    }
    if (sizeIsOfferInput) {
      if (!sizeOldPriceInput || isNaN(Number(sizeOldPriceInput))) {
        showToast('⚠️ Old price is required when sale is enabled for a size.');
        return;
      }
      if (Number(sizeOldPriceInput) <= numPrice) {
        showToast('⚠️ Old price should be greater than current price.');
        return;
      }
    }

    const newSize = {
      size: sName,
      price: numPrice,
      oldPrice: sizeIsOfferInput && sizeOldPriceInput ? Number(sizeOldPriceInput) : null,
      isOffer: !!sizeIsOfferInput
    };

    setFormData(prev => {
      let updatedSizes = [...(prev.sizes || [])];
      if (editingSizeIndex !== null && editingSizeIndex >= 0) {
        updatedSizes[editingSizeIndex] = newSize;
      } else {
        updatedSizes.push(newSize);
      }
      return { ...prev, sizes: updatedSizes };
    });

    clearSizeInputs();
  };

  const handleEditSize = (index) => {
    const s = formData.sizes[index];
    if (!s) return;
    setSizeInput(s.size);
    setSizePriceInput(s.price !== undefined && s.price !== null ? String(s.price) : '');
    setSizeOldPriceInput(s.oldPrice !== undefined && s.oldPrice !== null ? String(s.oldPrice) : '');
    setSizeIsOfferInput(!!s.isOffer);
    setEditingSizeIndex(index);
  };

  const handleRemoveSize = (index) => {
    setFormData(prev => ({
      ...prev,
      sizes: (prev.sizes || []).filter((_, i) => i !== index)
    }));
    if (editingSizeIndex === index) {
      clearSizeInputs();
    }
  };

  const clearSizeInputs = () => {
    setSizeInput('');
    setSizePriceInput('');
    setSizeOldPriceInput('');
    setSizeIsOfferInput(false);
    setEditingSizeIndex(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const imageUrl = await handleImageUpload();
      const productData = { 
        name: formData.name, 
        price: Number(formData.price), 
        oldPrice: formData.oldPrice ? Number(formData.oldPrice) : null, 
        category: formData.category,
        description: formData.description || null,
        isOffer: !!formData.isOffer,
        image: imageUrl
      };

      let targetId = currentId;

      if (isEditing) {
        // Try camelCase update first
        const { error: camelErr } = await supabase.from('products').update(productData).eq('id', currentId);
        if (camelErr) {
          // Fall back to snake_case update
          const snakeData = {
            name: productData.name,
            price: productData.price,
            old_price: productData.oldPrice,
            category: productData.category,
            description: productData.description,
            is_offer: productData.isOffer,
            image: productData.image
          };
          const { error: snakeErr } = await supabase.from('products').update(snakeData).eq('id', currentId);
          if (snakeErr) throw snakeErr;
        }
        showToast('✅ Product updated!');
      } else {
        // Try camelCase insert first
        const { data: camelRes, error: camelErr } = await supabase.from('products').insert([{ ...productData, createdAt: new Date().toISOString() }]).select();
        if (camelErr) {
          // Fall back to snake_case insert
          const snakeData = {
            name: productData.name,
            price: productData.price,
            old_price: productData.oldPrice,
            category: productData.category,
            description: productData.description,
            is_offer: productData.isOffer,
            image: productData.image,
            created_at: new Date().toISOString()
          };
          const { data: snakeRes, error: snakeErr } = await supabase.from('products').insert([snakeData]).select();
          if (snakeErr) throw snakeErr;
          if (snakeRes && snakeRes[0]) targetId = snakeRes[0].id;
        } else if (camelRes && camelRes[0]) {
          targetId = camelRes[0].id;
        }
        showToast('✅ Product added!');
      }

      if (targetId) {
        await syncProductSizes(targetId, formData.sizes || []);
      }

      resetForm();
      fetchProducts();
    } catch (err) { 
      console.error(err); 
      showToast(`❌ Failed to save: ${err.message || 'Error occurred'}`); 
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      fetchProducts();
      showToast('🗑️ Product deleted.');
    } catch (err) {
      console.error(err);
      showToast('❌ Failed to delete product.');
    }
  };

  const handleEdit = (product) => {
    setIsEditing(true);
    setCurrentId(product.id);
    setFormData({ 
      name: product.name, 
      price: product.price, 
      oldPrice: product.oldPrice || '', 
      category: product.category, 
      description: product.description || '', 
      isOffer: product.isOffer || false, 
      image: product.image || '',
      sizes: product.sizes ? [...product.sizes] : []
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setIsEditing(false);
    setCurrentId(null);
    setImageFile(null);
    setFormData(emptyForm);
    clearSizeInputs();
    setShowForm(false);
  };

  // ─── LOGIN SCREEN ─────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0305', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;600&display=swap');
          .adm-input { width:100%; background:#1a080d; border:1px solid rgba(220,184,88,0.2); color:#fff; padding:0.85rem 1rem; border-radius:6px; font-family:Inter,sans-serif; font-size:0.95rem; transition:border 0.3s; outline:none; }
          .adm-input:focus { border-color:#dcb858; box-shadow:0 0 0 3px rgba(220,184,88,0.1); }
          .adm-btn { width:100%; background:linear-gradient(135deg,#dcb858,#f1cf5b); color:#1a0a00; padding:0.9rem; border-radius:6px; font-weight:700; font-size:0.9rem; letter-spacing:1.5px; text-transform:uppercase; cursor:pointer; border:none; transition:opacity 0.3s,transform 0.2s; }
          .adm-btn:hover { opacity:0.9; transform:translateY(-1px); }
        `}</style>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          style={{ width: '100%', maxWidth: '400px', background: 'rgba(30,9,16,0.95)', border: '1px solid rgba(220,184,88,0.15)', borderRadius: '16px', padding: '3rem 2.5rem', backdropFilter: 'blur(20px)', textAlign: 'center' }}>
          <img src="/logo.jpeg" alt="MALAZAR" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #dcb858', marginBottom: '1.5rem', boxShadow: '0 0 20px rgba(220,184,88,0.3)' }} />
          <h1 style={{ fontFamily: "'Playfair Display',serif", color: '#dcb858', fontSize: '1.8rem', marginBottom: '0.25rem' }}>Admin Panel</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginBottom: '2rem' }}>MALAZAR Fragrances — Owner Access</p>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input className="adm-input" type="text" placeholder="Username" required value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
            <input className="adm-input" type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
            {loginError && <p style={{ color: '#e74c3c', fontSize: '0.85rem', margin: 0 }}>{loginError}</p>}
            <button className="adm-btn" type="submit">Enter Dashboard</button>
          </form>
          <p style={{ marginTop: '2rem', color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>Restricted access — authorised personnel only</p>
        </motion.div>
      </div>
    );
  }

  // ─── DASHBOARD ────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#0a0305', color: '#fff', fontFamily: 'Inter,sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;600&display=swap');
        .adm-input { width:100%; background:#1a080d; border:1px solid rgba(220,184,88,0.2); color:#fff; padding:0.75rem 1rem; border-radius:6px; font-family:Inter,sans-serif; font-size:0.9rem; transition:border 0.3s; outline:none; }
        .adm-input:focus { border-color:#dcb858; }
        .adm-label { display:block; margin-bottom:0.4rem; font-size:0.8rem; letter-spacing:1px; text-transform:uppercase; color:rgba(255,255,255,0.5); }
        .adm-card { background:rgba(30,9,16,0.8); border:1px solid rgba(220,184,88,0.1); border-radius:12px; }
        .adm-row { display:flex; align-items:center; gap:1rem; padding:1rem 1.25rem; border-bottom:1px solid rgba(255,255,255,0.05); transition:background 0.2s; }
        .adm-row:last-child { border-bottom:none; }
        .adm-row:hover { background:rgba(220,184,88,0.03); }
        .adm-icon-btn { background:none; border:none; cursor:pointer; padding:0.4rem; border-radius:6px; transition:background 0.2s; display:flex; }
        .adm-icon-btn:hover { background:rgba(255,255,255,0.08); }
        .adm-btn-primary { background:linear-gradient(135deg,#dcb858,#f1cf5b); color:#1a0a00; padding:0.75rem 2rem; border-radius:6px; font-weight:700; font-size:0.85rem; letter-spacing:1px; text-transform:uppercase; cursor:pointer; border:none; }
        .adm-btn-outline { background:transparent; color:#dcb858; border:1px solid #dcb858; padding:0.75rem 1.5rem; border-radius:6px; font-weight:600; font-size:0.85rem; cursor:pointer; }
        .adm-stat { background:rgba(30,9,16,0.8); border:1px solid rgba(220,184,88,0.1); border-radius:12px; padding:1.25rem 1.5rem; }
        @media(max-width:600px){ .adm-grid { grid-template-columns:1fr !important; } }
      `}</style>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            style={{ position: 'fixed', top: '1.5rem', left: '50%', transform: 'translateX(-50%)', background: '#1e0910', border: '1px solid rgba(220,184,88,0.3)', color: '#dcb858', padding: '0.75rem 2rem', borderRadius: '8px', zIndex: 999, fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(10,3,5,0.8)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '1rem' }}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{ width: '100%', maxWidth: '400px', background: '#1e0910', border: '1px solid rgba(220,184,88,0.2)', borderRadius: '12px', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ color: '#dcb858', fontSize: '1.1rem', fontFamily: "'Playfair Display',serif" }}>Admin Settings</h3>
                <button className="adm-icon-btn" onClick={() => setShowSettings(false)} style={{ color: 'rgba(255,255,255,0.5)' }}><X size={20} /></button>
              </div>
              <form onSubmit={saveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="adm-label">Admin Username</label>
                  <input className="adm-input" type="text" required value={newUsername} onChange={e => setNewUsername(e.target.value)} />
                </div>
                <div>
                  <label className="adm-label">Admin Password</label>
                  <input className="adm-input" type="text" required value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                <button className="adm-btn-primary" type="submit" style={{ marginTop: '0.5rem' }}>Save Settings</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header style={{ borderBottom: '1px solid rgba(220,184,88,0.12)', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(10,3,5,0.95)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/logo.jpeg" alt="MALAZAR" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #dcb858' }} />
          <div>
            <div style={{ color: '#dcb858', fontFamily: "'Playfair Display',serif", fontSize: '1.1rem', fontWeight: 700 }}>MALAZAR Admin</div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Owner Dashboard</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>Logged in as <strong style={{ color: '#dcb858' }}>Admin</strong></span>
          <button className="adm-icon-btn" onClick={openSettings} title="Settings" style={{ color: '#dcb858' }}>
            <Settings size={20} />
          </button>
          <button className="adm-icon-btn" onClick={() => setIsAuthenticated(false)} title="Logout" style={{ color: '#e74c3c' }}>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Stats */}
        <div className="adm-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
          <div className="adm-stat">
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Total Products</div>
            <div style={{ color: '#dcb858', fontSize: '2rem', fontWeight: 700 }}>{products.length}</div>
          </div>
          <div className="adm-stat">
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>On Sale</div>
            <div style={{ color: '#e74c3c', fontSize: '2rem', fontWeight: 700 }}>{products.filter(p => p.isOffer).length}</div>
          </div>
          <div className="adm-stat">
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Categories</div>
            <div style={{ color: '#fff', fontSize: '2rem', fontWeight: 700 }}>{new Set(products.map(p => p.category)).size}</div>
          </div>
        </div>

        {/* Actions Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", color: '#dcb858', fontSize: '1.4rem' }}>
            <Package size={20} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
            Products
          </h2>
          <button className="adm-btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
            <Plus size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
            Add Product
          </button>
        </div>

        {/* Add/Edit Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} style={{ overflow: 'hidden', marginBottom: '2rem' }}>
              <div className="adm-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ color: '#dcb858', fontSize: '1rem', letterSpacing: '1px', textTransform: 'uppercase' }}>
                    {isEditing ? '✏️ Edit Product' : '➕ New Product'}
                  </h3>
                  <button className="adm-icon-btn" onClick={resetForm} style={{ color: 'rgba(255,255,255,0.5)' }}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="adm-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div style={{ gridColumn: '1/-1' }}>
                      <label className="adm-label">Product Name</label>
                      <input className="adm-input" type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Dior Sauvage" />
                    </div>
                    <div>
                      <label className="adm-label">Price (EGP)</label>
                      <input className="adm-input" type="number" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} placeholder="120" />
                    </div>
                    <div>
                      <label className="adm-label">Old Price (optional)</label>
                      <input className="adm-input" type="number" value={formData.oldPrice} onChange={e => setFormData({ ...formData, oldPrice: e.target.value })} placeholder="150" />
                    </div>
                    <div>
                      <label className="adm-label">Category</label>
                      <select className="adm-input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                        <option value="Men">Men</option>
                        <option value="Women">Women</option>
                        <option value="Unisex">Unisex</option>
                        <option value="Body Splash">Body Splash</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1.5rem' }}>
                      <input type="checkbox" id="isOffer" checked={formData.isOffer} onChange={e => setFormData({ ...formData, isOffer: e.target.checked })} style={{ width: '18px', height: '18px', accentColor: '#dcb858', cursor: 'pointer' }} />
                      <label htmlFor="isOffer" style={{ cursor: 'pointer', fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)' }}>Mark as Special Offer / Sale</label>
                    </div>
                    <div style={{ gridColumn: '1/-1' }}>
                      <label className="adm-label">Description</label>
                      <textarea className="adm-input" rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Brief product description..." style={{ resize: 'vertical' }}></textarea>
                    </div>
                    {/* ── Product Sizes Section ── */}
                    <div style={{ gridColumn: '1/-1', background: 'rgba(26,8,13,0.5)', padding: '1.25rem', borderRadius: '8px', border: '1px dashed rgba(220,184,88,0.2)' }}>
                      <label className="adm-label" style={{ color: '#dcb858', marginBottom: '0.5rem', fontWeight: 600 }}>
                        Product Sizes & Per-Size Pricing (Optional)
                      </label>
                      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                        Add sizes (e.g. 30 ML, 50 ML, 100 ML) with custom price, optional old price, and sale toggle for each size.
                      </p>
                      
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'flex-end' }}>
                        <div style={{ flex: '1 1 120px' }}>
                          <label className="adm-label" style={{ fontSize: '0.7rem' }}>Size</label>
                          <input
                            className="adm-input"
                            type="text"
                            placeholder="e.g. 50 ML"
                            value={sizeInput}
                            onChange={e => setSizeInput(e.target.value)}
                          />
                        </div>
                        <div style={{ flex: '1 1 100px' }}>
                          <label className="adm-label" style={{ fontSize: '0.7rem' }}>Price (EGP)</label>
                          <input
                            className="adm-input"
                            type="number"
                            placeholder="350"
                            value={sizePriceInput}
                            onChange={e => setSizePriceInput(e.target.value)}
                          />
                        </div>
                        <div style={{ flex: '1 1 100px' }}>
                          <label className="adm-label" style={{ fontSize: '0.7rem' }}>Old Price (EGP)</label>
                          <input
                            className="adm-input"
                            type="number"
                            placeholder={sizeIsOfferInput ? '450 (required)' : '—'}
                            value={sizeOldPriceInput}
                            onChange={e => setSizeOldPriceInput(e.target.value)}
                            disabled={!sizeIsOfferInput}
                          />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', height: '42px' }}>
                          <input
                            type="checkbox"
                            id="sizeIsOffer"
                            checked={sizeIsOfferInput}
                            onChange={e => setSizeIsOfferInput(e.target.checked)}
                            style={{ width: '16px', height: '16px', accentColor: '#dcb858', cursor: 'pointer' }}
                          />
                          <label htmlFor="sizeIsOffer" style={{ cursor: 'pointer', fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}>
                            Sale / Offer
                          </label>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="adm-btn-outline"
                            onClick={handleAddOrUpdateSize}
                            style={{ padding: '0.6rem 1rem', whiteSpace: 'nowrap', fontSize: '0.8rem' }}
                          >
                            <Plus size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            {editingSizeIndex !== null ? 'Update Size' : 'Add Size'}
                          </button>
                          {editingSizeIndex !== null && (
                            <button
                              type="button"
                              className="adm-btn-outline"
                              onClick={clearSizeInputs}
                              style={{ padding: '0.6rem 0.8rem', color: 'rgba(255,255,255,0.5)', borderColor: 'rgba(255,255,255,0.2)', fontSize: '0.8rem' }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Compact Table View of Added Sizes */}
                      {formData.sizes && formData.sizes.length > 0 && (
                        <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead>
                              <tr style={{ borderBottom: '1px solid rgba(220,184,88,0.2)', textAlign: 'left', color: '#dcb858' }}>
                                <th style={{ padding: '0.6rem 0.75rem' }}>Size</th>
                                <th style={{ padding: '0.6rem 0.75rem' }}>Price</th>
                                <th style={{ padding: '0.6rem 0.75rem' }}>Old Price</th>
                                <th style={{ padding: '0.6rem 0.75rem' }}>Sale</th>
                                <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right' }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {formData.sizes.map((s, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: editingSizeIndex === idx ? 'rgba(220,184,88,0.08)' : 'transparent' }}>
                                  <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600 }}>{s.size}</td>
                                  <td style={{ padding: '0.6rem 0.75rem' }}>{s.price} EGP</td>
                                  <td style={{ padding: '0.6rem 0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                                    {s.isOffer && s.oldPrice ? `${s.oldPrice} EGP` : '—'}
                                  </td>
                                  <td style={{ padding: '0.6rem 0.75rem' }}>
                                    {s.isOffer ? (
                                      <span style={{ background: '#e74c3c', color: '#fff', padding: '2px 8px', borderRadius: '3px', fontSize: '0.7rem', fontWeight: 700 }}>ON</span>
                                    ) : (
                                      <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>OFF</span>
                                    )}
                                  </td>
                                  <td style={{ padding: '0.6rem 0.75rem', textAlign: 'right' }}>
                                    <button type="button" onClick={() => handleEditSize(idx)} className="adm-icon-btn" style={{ color: '#dcb858', display: 'inline-flex', marginRight: '6px' }} title="Edit">
                                      <Edit size={16} />
                                    </button>
                                    <button type="button" onClick={() => handleRemoveSize(idx)} className="adm-icon-btn" style={{ color: '#e74c3c', display: 'inline-flex' }} title="Delete">
                                      <Trash2 size={16} />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div style={{ gridColumn: '1/-1' }}>
                      <label className="adm-label">Product Image</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.4rem' }}>
                        <label style={{ background: '#1a080d', border: '1px dashed rgba(220,184,88,0.3)', padding: '0.75rem 1.25rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#dcb858', fontSize: '0.85rem', transition: 'border-color 0.3s' }}>
                          <ImageIcon size={16} /> Choose Image
                          <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={{ display: 'none' }} />
                        </label>
                        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
                          {imageFile ? imageFile.name : (formData.image ? '✅ Image set' : 'No file chosen')}
                        </span>
                      </div>
                    </div>
                    <div style={{ gridColumn: '1/-1', display: 'flex', gap: '1rem', paddingTop: '0.5rem' }}>
                      <button className="adm-btn-primary" type="submit" disabled={uploading}>
                        {uploading ? 'Uploading...' : (isEditing ? 'Update Product' : 'Add Product')}
                      </button>
                      <button className="adm-btn-outline" type="button" onClick={resetForm}>Cancel</button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products Table */}
        <div className="adm-card" style={{ overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#dcb858' }}>Loading products...</div>
          ) : products.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
              <Package size={40} style={{ marginBottom: '1rem', opacity: 0.3 }} />
              <p>No products yet. Click "Add Product" to get started.</p>
            </div>
          ) : (
            products.map(product => (
              <div key={product.id} className="adm-row">
                <img src={product.image || 'https://via.placeholder.com/48'} alt={product.name}
                  style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0, border: '1px solid rgba(220,184,88,0.15)' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', white: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {product.name}
                    {product.isOffer && <span style={{ marginLeft: '0.5rem', background: '#e74c3c', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '3px', fontWeight: 700, textTransform: 'uppercase' }}>Sale</span>}
                    {product.sizes && product.sizes.length > 0 && (
                      <span style={{ marginLeft: '0.5rem', background: 'rgba(220,184,88,0.15)', color: '#dcb858', border: '1px solid rgba(220,184,88,0.3)', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '3px', fontWeight: 600 }}>
                        {product.sizes.length} sizes
                      </span>
                    )}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem' }}>
                    {product.category}
                    {product.sizes && product.sizes.length > 0 && ` (${product.sizes.map(s => s.size).join(', ')})`}
                  </div>
                </div>
                <div style={{ color: '#dcb858', fontWeight: 700, fontSize: '1rem', flexShrink: 0 }}>
                  {product.sizes && product.sizes.length > 0
                    ? `${Math.min(...product.sizes.map(s => s.price))} - ${Math.max(...product.sizes.map(s => s.price))} EGP`
                    : `${product.price} EGP`}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button className="adm-icon-btn" onClick={() => handleEdit(product)} style={{ color: '#dcb858' }} title="Edit">
                    <Edit size={18} />
                  </button>
                  <button className="adm-icon-btn" onClick={() => handleDelete(product.id)} style={{ color: '#e74c3c' }} title="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default Admin;
