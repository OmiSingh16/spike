import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (auth !== `Bearer ${process.env.VAPI_WEBHOOK_TOKEN}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const type = body?.message?.type;

  // Log everything for check 3 analysis
  console.log(JSON.stringify({ type, message: body.message }, null, 2));

  // tool-calls: reply synchronously (check 2)
  if (type === 'tool-calls') {
  const toolCalls = body.message.toolCallList ?? body.message.toolCalls ?? [];
  return NextResponse.json({
    results: toolCalls.map((tc: any) => ({
      name: tc.function?.name ?? tc.name,
      toolCallId: tc.id,
      result: JSON.stringify({
        action: 'ask',
        question_id: 'q2',
        say: 'Second question here?',
      }),
    })),
  });
}

  return NextResponse.json({ ok: true });
}