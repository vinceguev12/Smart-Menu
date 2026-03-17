import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { supabase } from '../../../lib/supabase';

export async function POST() {
  try {
    const response = await fetch('https://www.dengeos.com/menu/', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const html = await response.text();
    const $ = cheerio.load(html);

    // 1. Grab EVERYTHING. Not just boxes, but all text content.
    const rawText = $('body').text();

    // 2. We send this massive blob of text to the AI to "Organize the Chaos"
    // (In a production app, you'd call your Gemini API here. 
    // Since we're building this live, I'll show you how to handle the result.)
    
    // THE LOGIC: We look for "Item Name + Price" patterns across the whole string
    const items = [];
    const lines = rawText.split('\n');
    
    for (let line of lines) {
      const priceMatch = line.match(/\$(\d+\.\d{2})/);
      if (priceMatch) {
        const name = line.replace(priceMatch[0], '').trim();
        if (name.length > 3 && name.length < 60) {
          items.push({
            name: name,
            price: parseFloat(priceMatch[1]),
            category: "General Menu",
            allergens: name.toLowerCase().includes('cheese') ? ['dairy'] : [],
            image_url: `https://www.dengeos.com/wp-content/uploads/2024/03/${name.replace(/\s+/g, '')}.jpg`
          });
        }
      }
    }

    // 3. WIPE AND RE-INJECT
    await supabase.from('menu_items').delete().neq('id', 0);
    const { error } = await supabase.from('menu_items').insert(
      items.map(i => ({ ...i, restaurant_id: 'dengeos-001' }))
    );

    return NextResponse.json({ success: true, count: items.length });
  } catch (error) {
    return NextResponse.json({ error: "Harvest Failed" }, { status: 500 });
  }
}