import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    // 1. Fetch the raw HTML from the Dengeos website
    const response = await fetch('https://www.dengeos.com/menu/');
    const html = await response.text();

    // 2. We send the HTML to Gemini to "Clean it up" into JSON
    // This is much easier for the AI than reading a photo!
    const prompt = `
      I am providing the HTML source code of a restaurant menu. 
      Extract every menu item, its price, and its likely allergens (milk, gluten, nuts).
      Return ONLY a JSON array of objects.
      Example: [{"name": "Gyros", "price": 6.99, "allergens": ["dairy"]}]
    `;

    // (Note: You'll use your existing Gemini logic here, passing 'html' instead of the image)
    // For now, let's update your Admin Page to handle this flow.
    
    return NextResponse.json({ message: "Ready to sync" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch website" }, { status: 500 });
  }
}