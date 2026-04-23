import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Instagram, Phone as WhatsApp } from 'lucide-react';

// Types & Constants
import { Product, Category, Banner } from './types';
import { INITIAL_PRODUCTS, INITIAL_BANNERS } from './constants';

// Components
import { Toast } from './components/ui/Toast';
import { Navigation } from './components/Navigation';
import { Sidebar } from './components/Sidebar';
import { Hero } from './components/Hero';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductCard } from './components/Product/ProductCard';
import { ProductDetailModal } from './components/Product/ProductDetailModal';
import { AdminPanel } from './components/Admin/AdminPanel';
import { AdminLogin } from './components/Admin/AdminLogin';
import { ProductForm } from './components/Admin/ProductForm';
import { BannerForm } from './components/Admin/BannerForm';
import { MobileNav } from './components/MobileNav';

export default function App() {
  // --- Data State ---
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('aura_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [banners, setBanners] = useState<Banner[]>(() => {
    const saved = localStorage.getItem('aura_banners');
    return saved ? JSON.parse(saved) : INITIAL_BANNERS;
  });
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('aura_categories');
    return saved ? JSON.parse(saved) : ['Todos', 'Conjuntos', 'Leggings', 'Tops', 'Shorts', 'Acessórios'];
  });

  // --- UI State ---
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<Category>('Todos');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [password, setPassword] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);

  // --- Edit & Select States ---
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adminTab, setAdminTab] = useState<'banners' | 'produtos' | 'categorias'>('banners');

  // --- Persistence & Sync ---
  useEffect(() => { localStorage.setItem('aura_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('aura_banners', JSON.stringify(banners)); }, [banners]);
  useEffect(() => { localStorage.setItem('aura_categories', JSON.stringify(categories)); }, [categories]);

  useEffect(() => {
    const syncData = (e: StorageEvent) => {
      if (e.key === 'aura_products' && e.newValue) setProducts(JSON.parse(e.newValue));
      if (e.key === 'aura_banners' && e.newValue) setBanners(JSON.parse(e.newValue));
      if (e.key === 'aura_categories' && e.newValue) setCategories(JSON.parse(e.newValue));
    };
    window.addEventListener('storage', syncData);
    return () => window.removeEventListener('storage', syncData);
  }, []);

  // --- Layout Side Effects ---
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const hasFixedBanner = banners.some(b => b.isFixed);
    if (hasFixedBanner) {
      const fixedIdx = banners.findIndex(b => b.isFixed);
      if (fixedIdx !== -1) setCurrentBannerIndex(fixedIdx);
      return;
    }
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  // --- Handlers ---
  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '#Josi0907') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setShowAdminPanel(true);
      setPassword('');
      notify('Bem-vinda ao painel de controle Aura Fit.');
    } else {
      setPassword('');
      notify('Senha incorreta.', 'error');
    }
  };

  const filteredProducts = activeCategory === 'Todos' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const deleteProduct = (id: string) => {
    if (window.confirm('Excluir este produto permanentemente?')) {
      setProducts(products.filter(p => p.id !== id));
      notify('Produto removido do catálogo.');
    }
  };

  const saveProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const mainImageFiles = (e.currentTarget.elements.namedItem('mainImages') as HTMLInputElement).files;
    const variationFiles = (e.currentTarget.elements.namedItem('variationFiles') as HTMLInputElement).files;

    let mainImageUrls = editingProduct?.images || [];
    if (mainImageFiles && mainImageFiles.length > 0) {
      const newImages = await Promise.all(Array.from(mainImageFiles).slice(0, 6).map(f => fileToBase64(f)));
      mainImageUrls = [...mainImageUrls, ...newImages].slice(0, 6);
    }

    let variationUrls = editingProduct?.variations || [];
    if (variationFiles && variationFiles.length > 0) {
      const newVariations = await Promise.all(Array.from(variationFiles).slice(0, 6).map(f => fileToBase64(f)));
      variationUrls = [...variationUrls, ...newVariations].slice(0, 6);
    }

    const productData: Product = {
      id: editingProduct?.id || Date.now().toString(),
      name: formData.get('name') as string,
      price: Number(formData.get('price')),
      category: formData.get('category') as Category,
      images: mainImageUrls,
      description: formData.get('description') as string,
      variations: variationUrls,
      sizes: (formData.get('sizes') as string).split(',').map(s => s.trim().toUpperCase()).filter(s => s),
      videoUrl: formData.get('videoUrl') as string,
    };

    if (editingProduct && editingProduct.id) {
      setProducts(products.map(p => p.id === editingProduct.id ? productData : p));
      notify('Produto atualizado com sucesso.');
    } else {
      setProducts([productData, ...products]);
      setActiveCategory('Todos');
      notify('Novo produto adicionado ao catálogo.');
    }
    setEditingProduct(null);
  };

  const deleteBanner = (id: string) => {
    if (window.confirm('Excluir este banner?')) {
      setBanners(banners.filter(b => b.id !== id));
      if (currentBannerIndex >= banners.length - 1) setCurrentBannerIndex(0);
      notify('Banner removido.');
    }
  };

  const saveBanner = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const bannerImageFile = (e.currentTarget.elements.namedItem('bannerImage') as HTMLInputElement).files?.[0];

    let bannerImageUrl = editingBanner?.image || '';
    if (bannerImageFile) {
      bannerImageUrl = await fileToBase64(bannerImageFile);
    }

    const bannerData: Banner = {
      id: editingBanner?.id || Date.now().toString(),
      title: formData.get('title') as string,
      subtitle: formData.get('subtitle') as string,
      image: bannerImageUrl,
      link: formData.get('link') as string,
      isFixed: formData.get('isFixed') === 'on',
    };

    if (editingBanner && editingBanner.id) {
      let newBanners = banners.map(b => b.id === editingBanner.id ? bannerData : b);
      if (bannerData.isFixed) {
        newBanners = newBanners.map(b => b.id !== bannerData.id ? { ...b, isFixed: false } : b);
      }
      setBanners(newBanners);
      notify('Banner atualizado selecionado.');
    } else {
      let newBanners = [...banners, bannerData];
      if (bannerData.isFixed) {
        newBanners = newBanners.map(b => b.id !== bannerData.id ? { ...b, isFixed: false } : b);
      }
      setBanners(newBanners);
      notify('Novo banner publicado.');
    }
    setEditingBanner(null);
  };

  const addCategory = () => {
    const newCat = window.prompt('Digite o nome da nova categoria:');
    if (newCat && !categories.includes(newCat)) {
      setCategories(prev => {
        const newCats = [...prev, newCat.trim()];
        localStorage.setItem('aura_categories', JSON.stringify(newCats));
        return newCats;
      });
      notify(`Categoria "${newCat}" criada.`);
    }
  };

  const removeCategory = (cat: string) => {
    if (cat === 'Todos') return;
    if (window.confirm(`Deseja excluir a categoria "${cat}"?`)) {
      setCategories(prev => {
        const newCats = prev.filter(c => c !== cat);
        localStorage.setItem('aura_categories', JSON.stringify(newCats));
        return newCats;
      });
      if (activeCategory === cat) setActiveCategory('Todos');
      notify('Categoria removida com sucesso.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans cursor-default selection:bg-primary/20">
      <AnimatePresence>
        {notification && <Toast message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      </AnimatePresence>

      <Navigation 
        scrolled={scrolled} 
        onOpenMenu={() => setIsMenuOpen(true)} 
        onOpenAdmin={() => isAdmin ? setShowAdminPanel(true) : setShowAdminLogin(true)} 
      />

      <Sidebar 
        isOpen={isMenuOpen} 
        isAdmin={isAdmin}
        onClose={() => setIsMenuOpen(false)} 
        categories={categories} 
        activeCategory={activeCategory} 
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setIsMenuOpen(false);
          document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
        }}
        isCategoriesExpanded={isCategoriesExpanded}
        onToggleCategories={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
        onOpenAdmin={() => { setShowAdminLogin(!isAdmin); setShowAdminPanel(isAdmin); setIsMenuOpen(false); }}
      />

      <Hero 
        banners={banners} 
        currentBannerIndex={currentBannerIndex} 
        setCurrentBannerIndex={setCurrentBannerIndex} 
        isAdmin={isAdmin}
        onNewBanner={() => setEditingBanner({ id: '', title: '', subtitle: '', image: '', isFixed: false, link: '' })}
        onOpenAdmin={() => setShowAdminPanel(true)}
      />

      <CategoryFilter 
        categories={categories} 
        activeCategory={activeCategory} 
        onSelect={setActiveCategory} 
      />

      <main className="container mx-auto px-6 max-w-7xl py-12 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 md:mb-24 gap-8">
          <div>
             <span className="text-primary tracking-[0.5em] font-black italic text-[10px] uppercase block mb-4">Coleção Aura</span>
             <h2 className="text-4xl md:text-6xl font-serif text-dark lowercase tracking-tighter">
               {activeCategory === 'Todos' ? 'todos os produtos' : activeCategory.toLowerCase()}
             </h2>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setEditingProduct({ id: '', name: '', price: 0, category: 'Todos', images: [], description: '', variations: [], sizes: ['P', 'M', 'G', 'GG'] })}
              className="flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-full font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Adicionar Produto
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-20">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id}
                product={product}
                isAdmin={isAdmin}
                onSelect={setSelectedProduct}
                onEdit={setEditingProduct}
                onDelete={deleteProduct}
              />
            ))}
          </AnimatePresence>
        </div>

        {filteredProducts.length === 0 && (
          <div className="py-40 flex flex-col items-center text-center opacity-20">
             <div className="w-20 h-20 border-2 border-dark rounded-full flex items-center justify-center mb-6">
                <Plus size={32} />
             </div>
             <p className="font-serif italic text-xl">Nenhum produto encontrado nesta categoria.</p>
          </div>
        )}
      </main>

      <footer className="bg-dark text-white py-24 md:py-32 pb-40 md:pb-32">
        <div className="container mx-auto px-6 max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-16 md:gap-8">
          <div className="md:col-span-2">
            <h1 className="text-5xl font-serif font-black tracking-tighter mb-4">AURA <span className="text-primary italic">FIT</span></h1>
            <p className="text-white/40 max-w-sm leading-relaxed tracking-tight mb-12">
              Performance e sofisticação em cada movimento. Criada para mulheres que buscam o equilíbrio perfeito entre estilo e performance.
            </p>
            <div className="flex gap-6 items-center">
              {[
                { icon: <Instagram size={22} />, url: "https://www.instagram.com/lojaaurafit" },
                { icon: <WhatsApp size={22} />, url: "https://wa.me/5591983770237" }
              ].map((social, i) => (
                <a key={i} href={social.url} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white hover:text-dark transition-all duration-500">
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-10">Explorar</h4>
            <ul className="space-y-5 text-sm font-medium text-white/60">
              {['Home', 'Novidades', 'Sobre Nós', 'Trocas e Devoluções', 'Privacidade'].map(item => (
                <li key={item}><a href="#" className="hover:text-white transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-10">Contato</h4>
            <ul className="space-y-5 text-sm font-medium text-white/60">
              <li>+55 91 98377-0237</li>
              <li>aurafitmodafitness25@gmail.com</li>
              <li className="pt-4 text-white/20 text-[10px] uppercase tracking-[0.2em] font-black leading-loose">
                Belem, Pará - Br<br />
                Aura Fit Studio @ 2024
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      
      <AdminLogin 
        isOpen={showAdminLogin} 
        onClose={() => setShowAdminLogin(false)} 
        onLogin={handleLogin}
        password={password}
        setPassword={setPassword}
      />

      <AnimatePresence>
        {showAdminPanel && (
          <AdminPanel 
            banners={banners}
            products={products}
            categories={categories}
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            onClose={() => setShowAdminPanel(false)}
            onLogout={() => { setIsAdmin(false); setShowAdminPanel(false); notify('Logout realizado.'); }}
            onEditProduct={setEditingProduct}
            onDeleteProduct={deleteProduct}
            onEditBanner={setEditingBanner}
            onDeleteBanner={deleteBanner}
            onAddCategory={addCategory}
            onRemoveCategory={removeCategory}
            onNewProduct={() => setEditingProduct({ id: '', name: '', price: 0, category: 'Todos', images: [], description: '', variations: [], sizes: ['P', 'M', 'G', 'GG'] })}
            onNewBanner={() => setEditingBanner({ id: '', title: '', subtitle: '', image: '', isFixed: false, link: '' })}
          />
        )}
      </AnimatePresence>

      <ProductForm 
        product={editingProduct} 
        categories={categories}
        onCancel={() => setEditingProduct(null)}
        onSave={saveProduct}
        onUpdateState={setEditingProduct}
      />

      <BannerForm 
        banner={editingBanner}
        onCancel={() => setEditingBanner(null)}
        onSave={saveBanner}
      />

      <MobileNav 
        onOpenMenu={() => setIsMenuOpen(true)}
        onScrollToProducts={() => document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' })}
      />
    </div>
  );
}
