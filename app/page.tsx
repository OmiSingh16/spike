'use client';

import { useEffect, useRef, useState } from 'react';
import Vapi from '@vapi-ai/web';

type Status = 'idle' | 'connecting' | 'active';

export default function InterviewCall() {
  const vapiRef = useRef<Vapi | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  // Component hatne par call band karo
  useEffect(() => {
    return () => {
      vapiRef.current?.stop();
    };
  }, []);

  async function startCall() {
    if (status !== 'idle') return;
    setStatus('connecting');
    setError('');

    try {
      const response = await fetch('/api/vapi-token', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not create Vapi token');
      }

      const vapi = new Vapi(data.token);
      vapiRef.current = vapi;

      vapi.on('call-start', () => setStatus('active'));

      vapi.on('call-end', () => {
        setStatus('idle');
        vapiRef.current = null;
      });

      vapi.on('call-start-failed', (event) => {
        console.error('Start failed:', event);
        setError(`Call start failed (${event.stage}): ${event.error}`);
        setStatus('idle');
      });

      vapi.on('error', (event) => {
        console.error('Vapi error:', event);
        setError((prev) => prev || 'Voice call failed. Console check karo.');
        vapi.stop();
        setStatus('idle');
      });

      vapi.on('message', (message) => {
        console.log(message.type, message);
      });

      const call = await vapi.start(data.assistantId);
      if (!call) setStatus('idle');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Call failed');
      setStatus('idle');
    }
  }

  return (
    <div>
      {status === 'active' ? (
        <button onClick={() => vapiRef.current?.stop()}>End Interview</button>
      ) : (
        <button onClick={startCall} disabled={status === 'connecting'}>
          {status === 'connecting' ? 'Connecting...' : 'Start Interview'}
        </button>
      )}
      {error && <p>{error}</p>}
    </div>
  );
}