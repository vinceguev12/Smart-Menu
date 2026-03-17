"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase'; // Make sure this path points correctly to your supabase file!

export default function Home() {
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [selectedDish, setSelectedDish] = useState<any | null>(null); // <--- ADD THIS LINE
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    async function loadMenu() {
      const { data } = await supabase.from('menu_items').select('*').order('name');
      if (data) setMenuItems(data);
      setLoading(false);
    }
    loadMenu();
  }, []);

  // 1. Grab whatever categories exist in the database
  const rawCategories = Array.from(new Set(menuItems.map(i => i.category)));

  // 2. The Master Order (Edit this list to arrange the buttons exactly how you want them)
  const masterOrder = ['Sandwiches', 'Burgers', 'Hot Dogs', 'Dinners', 'Salads', 'Soups', 'Sides', 'Imported'];

  // 3. Sort them so they match your Master Order
  const sortedCategories = rawCategories.sort((a: any, b: any) => {
    const aIndex = masterOrder.indexOf(a);
    const bIndex = masterOrder.indexOf(b);
    return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
  });

  // 4. Put 'All' at the very front
  const categories = ['All', ...sortedCategories]; const availableAllergens = Array.from(new Set(menuItems.flatMap(item => item.allergens || []))).filter(Boolean);

  const filteredMenu = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;

    // MULTI-SELECT SAFETY CHECK:
    // If we have filters active, check if the item contains ANY of them.
    // If it does, it is NOT safe.
    const isSafe = activeFilters.length === 0 || !activeFilters.some(filter =>
      item.allergens?.map((a: string) => a.toLowerCase()).includes(filter.toLowerCase())
    );

    return matchesCategory && isSafe;
  });

  // Helper function to handle the multi-click toggle
  const toggleAllergen = (allergen: string) => {
    setActiveFilters(prev =>
      prev.includes(allergen)
        ? prev.filter(a => a !== allergen) // Remove it if already clicked
        : [...prev, allergen]              // Add it if not clicked
    );
  };

  if (loading) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center font-black italic tracking-widest uppercase">Loading Menu...</div>;
  }

  // --- PUBLIC UI RENDER ---
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-32 selection:bg-blue-500/30">

      {/* PREMIUM HEADER */}
      <header className="relative pt-24 pb-16 px-6 text-center overflow-hidden border-b border-slate-200">
        {/* Subtle background glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-400/10 blur-[100px] rounded-full pointer-events-none" />

        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter mb-4 bg-gradient-to-br from-slate-900 via-slate-700 to-slate-500 bg-clip-text text-transparent relative z-10">
          DENGEOS
        </h1>
        <p className="text-slate-500 text-[10px] md:text-xs tracking-[0.4em] uppercase font-bold relative z-10">
          Live Interactive Menu • Skokie
        </p>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* FULL DETAILS MODAL */}
        {selectedDish && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-md transition-opacity"
            onClick={() => setSelectedDish(null)} // Clicking the blurry background closes it
          >
            {/* Modal Content Box */}
            <div
              className="bg-white w-full max-w-2xl rounded-[2rem] overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-300"
              onClick={(e) => e.stopPropagation()} // Prevents clicks inside the box from closing it
            >

              {/* Close Button */}
              <button
                onClick={() => setSelectedDish(null)}
                className="absolute top-4 right-4 z-20 bg-black/50 hover:bg-black/70 backdrop-blur-md text-white w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold transition-colors"
              >
                ✕
              </button>

              {/* Huge Image */}
              <div className="w-full h-48 sm:h-72 md:h-96 relative bg-slate-100 shrink-0">
                <img
                  src={selectedDish.image_url}
                  alt={selectedDish.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <h2 className="absolute bottom-4 left-6 md:bottom-6 md:left-8 text-2xl md:text-4xl font-black text-white uppercase tracking-tight pr-4">
                  {selectedDish.name}
                </h2>
              </div>

              {/* Scrollable Details */}
              <div className="p-6 md:p-8 overflow-y-auto">
                <div className="flex justify-between items-start border-b border-slate-100 pb-6 mb-6">
                  <div className="pr-4">
                    <p className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">
                      {selectedDish.category}
                    </p>
                    <p className="text-sm md:text-base text-slate-600 leading-relaxed font-medium">
                      {selectedDish.ingredients || "No specific ingredients listed for this item."}
                    </p>
                  </div>

                  <div className="bg-slate-50 px-4 py-3 md:px-6 md:py-4 rounded-2xl border border-slate-200 text-center shrink-0">
                    <span className="text-xs text-slate-400 font-bold block mb-1">PRICE</span>
                    <span className="text-xl md:text-3xl font-black text-slate-900">
                      ${selectedDish.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Big Allergen Warning Block */}
                {selectedDish.allergens && selectedDish.allergens.length > 0 && (
                  <div className="bg-red-50 border border-red-100 rounded-2xl p-4 md:p-6 mb-4">
                    <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-red-500 block mb-3">
                      Allergen Information
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedDish.allergens.map((a: string) => (
                        <span key={a} className="bg-white border border-red-200 text-red-600 text-xs md:text-sm font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg">
                          Contains {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}


              </div>

            </div>
          </div>
        )}

        {/* STICKY FILTERS & NAVIGATION (Glassmorphism) */}
        <div className="py-6 mb-10 border-b border-slate-200 -mx-4 px-4 sm:mx-0 sm:px-0 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          {/* Category Toggles */}
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all duration-300 ${activeCategory === cat
                  ? 'bg-slate-900 text-white shadow-lg scale-105'
                  : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Allergen Safety Toggle */}
          {availableAllergens.length > 0 && (
            <div className="flex items-center gap-3 bg-red-50 p-2 pl-5 rounded-2xl border border-red-100 w-full lg:w-auto overflow-x-auto scrollbar-hide">
              <span className="text-[9px] md:text-[10px] uppercase font-black text-slate-500 tracking-widest whitespace-nowrap">
                Safe From:
              </span>
              <div className="flex gap-2">
                {availableAllergens.map(allergen => (
                  <button
                    key={allergen}
                    onClick={() => toggleAllergen(allergen)}
                    className={`px-4 py-2 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeFilters.includes(allergen)
                      ? 'bg-red-600 text-white shadow-md shadow-red-200 scale-105 border border-red-500'
                      : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-700'
                      }`}
                  >
                    {allergen}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* PREMIUM MENU GRID */}
        <div className="grid grid-cols-3 gap-2 md:gap-6">
          {filteredMenu.map(item => (
            <div
              key={item.id}
              onClick={() => setSelectedDish(item)} // <--- ADD THIS
              className="bg-white border border-slate-200 rounded-2xl md:rounded-[2rem] overflow-hidden hover:border-slate-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] transition-all duration-500 flex flex-col group"
            >

              {/* Image Container */}
              <div className="h-28 md:h-64 w-full overflow-hidden relative bg-slate-100">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 group-hover:opacity-95 transition-all duration-700 ease-in-out"
                />

                {/* Frosted Price Tag (Light Mode) */}
                <div className="absolute bottom-2 right-2 md:bottom-5 md:right-5 bg-white/90 backdrop-blur-md px-2 py-1 md:px-4 md:py-2.5 rounded-lg md:rounded-2xl font-black text-[10px] md:text-base tracking-wide border border-slate-200 text-slate-900 z-20 shadow-lg flex items-center gap-1">
                  <span className="text-slate-400 text-[8px] md:text-xs">$</span>
                  {item.price.toFixed(2)}
                </div>
              </div>

              {/* Text Container */}
              <div className="p-3 md:p-8 flex flex-col flex-1 relative">
                <h3 className="font-black text-[11px] md:text-2xl uppercase leading-tight mb-1 md:mb-3 text-slate-900 group-hover:text-blue-600 transition-colors truncate md:whitespace-normal">
                  {item.name}
                </h3>

                <p className="text-[9px] md:text-sm text-slate-500 font-medium leading-relaxed flex-1 line-clamp-2 md:line-clamp-none">
                  {item.ingredients}
                </p>

                {/* Allergen Warning Tags */}
                {item.allergens && item.allergens.length > 0 && (
                  <div className="flex flex-wrap gap-1 md:gap-2 mt-3 md:mt-6 pt-3 md:pt-6 border-t border-slate-100">
                    {item.allergens.map((a: string) => (
                      <span key={a} className="text-[7px] md:text-[9px] font-black uppercase tracking-widest px-1.5 md:px-3 py-1 md:py-1.5 bg-red-50 text-red-600 rounded-md md:rounded-lg border border-red-100 flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-red-500 hidden md:block animate-pulse" />
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredMenu.length === 0 && (
          <div className="text-center py-32 flex flex-col items-center justify-center">
            <div className="w-16 h-16 md:w-24 md:h-24 border-2 border-dashed border-slate-300 rounded-full flex items-center justify-center mb-6">
              <span className="text-2xl md:text-4xl">🍽️</span>
            </div>
            <h3 className="text-lg md:text-2xl font-black italic text-slate-400 mb-2">NO DISHES FOUND</h3>
            <p className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-widest">Adjust your safety filters to see more options.</p>
          </div>
        )}

      </main>
    </div>
  );
}