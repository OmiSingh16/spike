'use client';

import { useRef, useState } from 'react';
import Vapi from '@vapi-ai/web';

export default function InterviewCall() {
  const vapiRef = useRef<Vapi | null>(null);
  const [callActive, setCallActive] = useState(false);
  const [error, setError] = useState('');

  async function startCall() {
    try {
      setError('');

      const response = await fetch('/api/vapi-token', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not create Vapi token');
      }

      // Har call ke liye fresh token aur fresh Vapi instance.
      const vapi = new Vapi(data.token);
      vapiRef.current = vapi;

      vapi.on('call-start', () => {
        setCallActive(true);
      });

      vapi.on('call-end', () => {
        setCallActive(false);
        vapiRef.current = null;
      });

      vapi.on('error', (event) => {
        console.error('Vapi error:', event);
        setError('Voice call failed.');
        setCallActive(false);
      });

      vapi.on('message', (message) => {
        if (message.type === 'transcript') {
          console.log('Transcript:', message);
        }

        if (message.type === 'speech-update') {
          console.log('Speech update:', message);
        }

        if (message.type === 'status-update') {
          console.log('Status:', message);
        }
      });

      await vapi.start(data.assistantId);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Call failed');
    }
  }

  function endCall() {
    vapiRef.current?.stop();
  }

  return (
    <div>
      {!callActive ? (
        <button onClick={startCall}>Start Interview</button>
      ) : (
        <button onClick={endCall}>End Interview</button>
      )}

      {error && <p>{error}</p>}
    </div>
  );
}