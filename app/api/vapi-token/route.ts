import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';



export async function POST(request: NextRequest) {
  const privateKey = process.env.VAPI_PRIVATE_KEY;
  const orgId = process.env.VAPI_ORG_ID;
  const assistantId = process.env.VAPI_ASSISTANT_ID;
  const allowedOrigin = process.env.VAPI_ALLOWED_ORIGIN;

  if (!privateKey || !orgId || !assistantId || !allowedOrigin) {
    return NextResponse.json(
      { error: 'Vapi server configuration is incomplete.' },
      { status: 500 },
    );
  }

  const requestOrigin = request.headers.get('origin');

  // Optional but recommended: unknown websites ko token mat do.
  if (requestOrigin && requestOrigin !== allowedOrigin) {
    return NextResponse.json(
      { error: 'Origin not allowed.' },
      { status: 403 },
    );
  }

  const publicToken = jwt.sign(
    {
      orgId,
      token: {
        tag: 'public',
        restrictions: {
          allowedOrigins: [allowedOrigin],
          allowedAssistantIds: [assistantId],
          allowTransientAssistant: false,
        },
      },
    },
    privateKey,
    {
      algorithm: 'HS256',
      expiresIn: '5m',
    },
  );

  return NextResponse.json(
    {
      token: publicToken,
      assistantId,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}