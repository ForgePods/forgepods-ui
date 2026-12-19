'use client';
import { useEffect } from 'react';
import { captureException } from '@sentry/nextjs';
import Fault from './_checkpoints/Fault';
export default function ErrorBoundary({error,retry,reset}){
  useEffect(() => {
    if (error && !error.digest) captureException(error);
  }, [error]);
  return <Fault onRetry={retry??reset}/>;
}
