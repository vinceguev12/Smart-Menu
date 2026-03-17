import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(req: Request) {
  try {
    const { dishName } = await req.json();
    const res = await fetch('https://www.dengeos.com/menu/', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      cache: 'no-store'
    });

    const html = await res.text();
    const $ = cheerio.load(html);
    
    let foundIngredients = "";
    let foundImage = "";
    const query = dishName.toLowerCase().trim();

    // 1. Find the exact Title
    $('h1, h2, h3, h4, h5, strong, b, span, p, div').each((_, el) => {
      const elementText = $(el).text().toLowerCase().trim();
      
      if (elementText === query) {
        
        // 2. FIND THE "CARD"
        let card = $(el).parent();
        for (let i = 0; i < 5; i++) {
          if (card.find('img').length > 0) break; 
          card = card.parent();
        }

        // 3. EXTRACT THE IMAGE
        const img = card.find('img').first();
        if (img.length > 0) {
          foundImage = img.attr('src') || img.attr('data-src') || "";
        }

        // 4. EXTRACT & CLEAN THE INGREDIENTS
        card.find('p, span, div').each((_, textEl) => {
          let rawText = $(textEl).text();
          
          // --- THE RED PEN (CLEANUP) ---
          // A. Crush all weird spacing, tabs, and newlines into single spaces
          let cleanText = rawText.replace(/\s+/g, ' ').trim();
          
          // B. Erase the dish name itself so it doesn't duplicate
          const nameRegex = new RegExp(dishName, 'ig');
          cleanText = cleanText.replace(nameRegex, '').trim();
          
          // C. Erase any weird leftover commas or dashes at the very beginning
          cleanText = cleanText.replace(/^[-:.,|&\s]+/, '').trim();
          // ------------------------------

          const lowerInner = cleanText.toLowerCase();

          // THE FILTER
          if (
            cleanText.length > 5 && 
            cleanText.length < 300 &&
            !lowerInner.includes('order now') &&
            !lowerInner.includes('add to cart') &&
            !cleanText.startsWith('$')
          ) {
            if (cleanText.length > foundIngredients.length) {
              foundIngredients = cleanText;
            }
          }
        });
      }
    });

    // 5. AI ALLERGEN LOGIC
    const textToAnalyze = foundIngredients.toLowerCase();
    const detected: string[] = [];
    if (textToAnalyze.includes('sauce') || textToAnalyze.includes('cheese') || textToAnalyze.includes('mayo') || textToAnalyze.includes('feta')) detected.push('dairy');
    if (textToAnalyze.includes('bread') || textToAnalyze.includes('pita') || textToAnalyze.includes('bun') || query.includes('sandwich') || query.includes('gyros')) detected.push('gluten');
    if (query.includes('cod') || query.includes('fish') || query.includes('tilapia')) detected.push('seafood');

    return NextResponse.json({ 
      ingredients: foundIngredients || "Ingredients not found in this card",
      allergens: detected,
      image_url: foundImage || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop"
    });

  } catch (error) {
    return NextResponse.json({ error: "Network Error" }, { status: 500 });
  }
}