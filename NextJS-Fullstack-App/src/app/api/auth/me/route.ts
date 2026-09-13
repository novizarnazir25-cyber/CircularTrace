import { NextResponse } from 'next/server';
import { getCurrentUserSession } from '@/lib/auth';

export async function GET() {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}