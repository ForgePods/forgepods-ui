'use client';
import { useEffect } from 'react';
import { captureException } from '@sentry/nextjs';
import Fault from './_checkpoints/Fault';
export default function GlobalError({error,retry,reset}){
  useEffect(() => {
    if (error && !error.digest) captureException(error);
  }, [error]);
  return <html lang="en"><head><title>Relay workshop · ForgePods</title></head><body style={{margin:0}}><Fault onRetry={retry??reset??(()=>window.location.reload())}/></body></html>;
}
