"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { verifyPassword } from '../actions/auth'; // Import our new security check

export default function AdminPage() {
  // --- AUTH SECURITY STATE ---
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // --- MENU DASHBOARD STATE ---
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '', price: '', category: 'Sandwiches', ingredients: '', allergens: '', image_url: ''
  });

  // --- TOAST NOTIFICATION SYSTEM ---
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- INITIAL LOAD ---
  useEffect(() => { fetchMenu(); }, []);

  async function fetchMenu() {
    const { data } = await supabase.from('menu_items').select('*').order('category');
    if (data) setItems(data);
  }

  // --- SECURITY LOGIN HANDLER ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(false);

    const isCorrect = await verifyPassword(authPassword);

    if (isCorrect) {
      setIsUnlocked(true);
    } else {
      setAuthError(true);
      setAuthPassword('');
    }
    setAuthLoading(false);
  };

  // --- SINGLE ITEM AUTO-SCANNER ---
  const checkAllergens = async () => {
    if (!formData.name) {
      showToast("Please type the Dish Name first!");
      return;
    }

    setIsChecking(true);
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dishName: formData.name })
      });

      const data = await res.json();

      setFormData({
        ...formData,
        ingredients: data.ingredients,
        allergens: data.allergens.join(', '),
        image_url: data.image_url
      });
      showToast("Auto-Scan Complete!");
    } catch (err) {
      console.error("Scan failed", err);
      showToast("Auto-Scan Failed.");
    }
    setIsChecking(false);
  };

  // --- SAVE OR UPDATE SINGLE ITEM ---
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const dishData = {
      name: formData.name,
      price: parseFloat(formData.price),
      category: formData.category,
      ingredients: formData.ingredients,
      allergens: formData.allergens.split(',').map(a => a.trim().toLowerCase()).filter(Boolean),
      image_url: formData.image_url || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop`
    };

    if (editingId) {
      await supabase.from('menu_items').update(dishData).eq('id', editingId);
      showToast("Dish Updated Successfully!");
    } else {
      await supabase.from('menu_items').insert([dishData]);
      showToast("New Dish Published!");
    }

    setFormData({ name: '', price: '', category: 'Sandwiches', ingredients: '', allergens: '', image_url: '' });
    setEditingId(null);
    fetchMenu();
    setLoading(false);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      ingredients: item.ingredients || '',
      allergens: item.allergens ? item.allergens.join(', ') : '',
      image_url: item.image_url || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteItem = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this dish?")) {
      await supabase.from('menu_items').delete().eq('id', id);
      showToast("Dish Deleted!");
      fetchMenu();
    }
  };

  // ==========================================
  // VIEW 1: THE SECURE VAULT LOGIN SCREEN
  // ==========================================
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-[40px] p-10 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-zinc-800 rounded-3xl mb-6 flex items-center justify-center text-3xl">🔐</div>
            <h1 className="text-3xl font-black italic tracking-tighter text-white mb-2">DENGEOS ADMIN</h1>
            <p className="text-zinc-500 text-sm font-medium mb-8 uppercase tracking-widest">Ultra-Secure Gateway</p>

            <form onSubmit={handleLogin} className="w-full space-y-4">
              <input
                type="password"
                placeholder="Enter Access Key"
                className={`w-full bg-black border ${authError ? 'border-red-500' : 'border-zinc-800'} rounded-2xl p-5 text-center text-white outline-none focus:border-blue-500 transition-all tracking-[0.5em]`}
                value={authPassword}
                onChange={(e) => { setAuthPassword(e.target.value); setAuthError(false); }}
                disabled={authLoading}
              />
              {authError && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest">Access Denied</p>}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-white text-black font-black uppercase tracking-widest py-5 rounded-2xl hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-50"
              >
                {authLoading ? 'Verifying...' : 'Unlock System'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: YOUR ACTUAL DASHBOARD
  // ==========================================
  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-12 flex flex-col items-center font-sans pb-32 animate-in fade-in duration-500">

      {/* PREMIUM TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-[100] bg-zinc-900 border border-zinc-700 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-5 duration-300">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <p className="text-sm font-bold tracking-wide">{toastMessage}</p>
        </div>
      )}

      {/* SECTION 1: ADD/EDIT FORM */}
      <form onSubmit={handleSave} className="w-full max-w-2xl space-y-4 md:space-y-6 bg-zinc-900/50 p-5 md:p-8 rounded-3xl border border-zinc-800 mb-8 relative overflow-hidden mt-8 md:mt-0">
        {editingId && <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 animate-pulse" />}

        {/* HEADER & LOCK BUTTON */}
        <div className="flex justify-between items-end pb-4 border-b border-zinc-800 flex-wrap gap-4">
          <h1 className="text-2xl md:text-3xl font-black italic">
            {editingId ? 'EDIT DISH' : 'MENU PUBLISHER'}
          </h1>
          <div className="flex gap-2 items-center">
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setFormData({ name: '', price: '', category: 'Sandwiches', ingredients: '', allergens: '', image_url: '' }); }} className="text-[10px] text-zinc-500 uppercase font-black hover:text-white tracking-widest bg-zinc-800 px-3 py-1.5 rounded-lg transition-colors">
                Cancel Edit
              </button>
            )}
            {/* NEW LOCK VAULT BUTTON */}
            <button
              type="button"
              onClick={() => {
                setIsUnlocked(false);
                setAuthPassword(''); // This instantly erases the typed password
              }}
              className="text-[10px] text-red-500 uppercase font-black hover:text-red-400 tracking-widest bg-red-900/20 px-3 py-1.5 rounded-lg border border-red-900/50 transition-colors"
            >
              Lock Vault 🔐
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            placeholder="Dish Name" required
            className="flex-1 bg-black p-4 md:p-5 rounded-2xl outline-none border border-zinc-800 focus:border-blue-500 text-sm"
            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
          <button
            type="button" onClick={checkAllergens}
            className="bg-zinc-800 py-4 sm:py-0 px-6 rounded-2xl text-[10px] font-black uppercase hover:bg-zinc-700 tracking-widest w-full sm:w-auto transition-colors text-white"
          >
            {isChecking ? 'Scanning...' : 'Auto-Scan Site'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-4">
          <input
            placeholder="Price ($)" type="number" step="0.01" required
            className="bg-black p-4 md:p-5 rounded-2xl outline-none border border-zinc-800 focus:border-blue-500 text-sm"
            value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })}
          />
          <select
            className="bg-black p-4 md:p-5 rounded-2xl outline-none border border-zinc-800 text-sm"
            value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}
          >
            <option>Sandwiches</option><option>Hot Dogs</option><option>Burgers</option><option>Salads</option><option>Soups</option><option>Sides</option><option>Dinners</option><option>Imported</option>
          </select>
        </div>

        <textarea
          placeholder="Ingredients (Auto-filled or manual)"
          className="w-full bg-black p-4 md:p-5 rounded-2xl outline-none border border-zinc-800 focus:border-blue-500 h-24 text-sm"
          value={formData.ingredients} onChange={e => setFormData({ ...formData, ingredients: e.target.value })}
        />

        <input
          placeholder="Allergens (Comma separated, e.g. dairy, gluten)"
          className="w-full bg-black p-4 md:p-5 rounded-2xl outline-none border border-zinc-800 focus:border-blue-500 text-sm"
          value={formData.allergens} onChange={e => setFormData({ ...formData, allergens: e.target.value })}
        />

        <button type="submit" className={`w-full py-5 md:py-6 rounded-2xl font-black uppercase tracking-widest transition-all ${editingId ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-white text-black hover:bg-zinc-200'}`}>
          {loading ? 'Saving...' : (editingId ? 'Update Live Dish' : 'Publish to Live Menu')}
        </button>
      </form>

      {/* SECTION 2: LIVE MENU INVENTORY */}
      <div className="w-full max-w-2xl">
        <h2 className="text-xs font-black uppercase text-zinc-500 tracking-widest mb-4 md:mb-6 px-2 md:px-4">Live Inventory ({items.length})</h2>
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="bg-zinc-900 p-4 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center border border-zinc-800/50 hover:border-zinc-700 transition-all group gap-3">

              <div className="flex items-center gap-3 md:gap-4 w-full overflow-hidden flex-1">
                <img src={item.image_url} alt={item.name} className="w-14 h-14 md:w-16 md:h-16 rounded-xl object-cover bg-zinc-800 shrink-0" />
                <div className="overflow-hidden flex-1 pr-2">
                  <h3 className="font-bold text-sm md:text-base uppercase text-white truncate">{item.name}</h3>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                    {item.category} • <span className="text-blue-400">${item.price.toFixed(2)}</span>
                  </p>
                  <p className="text-[10px] text-zinc-500 truncate mt-1">
                    {item.ingredients || 'No ingredients listed.'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto pt-3 sm:pt-0 border-t border-zinc-800 sm:border-t-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity justify-end shrink-0">
                <button onClick={() => handleEdit(item)} className="bg-zinc-800 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-700 flex-1 sm:flex-none">
                  Edit
                </button>
                <button onClick={() => deleteItem(item.id)} className="bg-red-900/20 text-red-500 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-900/40 flex-1 sm:flex-none">
                  Delete
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}