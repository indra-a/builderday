'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus = 'starting' | 'ready' | 'denied' | 'no-camera' | 'unsupported' | 'error';

export const CAMERA_MESSAGES: Record<Exclude<CameraStatus, 'starting' | 'ready'>, string> = {
  denied: 'I need to use your camera to measure! Tap the camera icon in your browser bar and choose Allow, then try again.',
  'no-camera': "I can't find a camera on this device. Try a phone or tablet!",
  unsupported: 'This page needs a secure connection (https) to use the camera.',
  error: 'Oops, the camera did not start. Close other apps that use the camera and try again.',
};

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>('starting');
  const [attempt, setAttempt] = useState(0);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      setStatus('starting');
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStatus('unsupported');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          await v.play().catch(() => undefined);
        }
        setStatus('ready');
      } catch (e) {
        if (cancelled) return;
        const name = e instanceof DOMException ? e.name : '';
        if (name === 'NotAllowedError' || name === 'SecurityError') setStatus('denied');
        else if (name === 'NotFoundError' || name === 'OverconstrainedError') setStatus('no-camera');
        else setStatus('error');
      }
    }
    void start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [attempt, stop]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { videoRef, status, retry };
}
