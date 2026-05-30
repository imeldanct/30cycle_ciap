import { NextRequest, NextResponse } from 'next/server';

// NextAuth route — not yet implemented.
// OAuth is handled by the backend. This file is a placeholder.
// TODO: Wire up NextAuth providers (Google, GitHub, etc.) when adding social login.

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: 'Not implemented' },
    { status: 501 }
  );
}

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: 'Not implemented' },
    { status: 501 }
  );
}
