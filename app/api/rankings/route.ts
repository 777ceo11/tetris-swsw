import { NextResponse } from 'next/server';

const GAS_URL = process.env.NEXT_PUBLIC_GAS_URL;

export async function GET(request: Request) {
  if (!GAS_URL) {
    console.error('GAS URL is missing in environment variables.');
    return NextResponse.json([]);
  }

  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || 'getRankings';
    
    const response = await fetch(`${GAS_URL}?action=${action}`, {
      method: 'GET',
      cache: 'no-store'
    });
    
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      // Ensure we return an array
      return NextResponse.json(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('GAS returned non-JSON response:', text);
      return NextResponse.json([]);
    }
  } catch (error) {
    console.error('Proxy GET error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  if (!GAS_URL) {
    console.error('GAS URL is missing for POST.');
    return NextResponse.json({ error: 'Config missing' }, { status: 500 });
  }

  try {
    const body = await request.json();
    await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Proxy POST error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
