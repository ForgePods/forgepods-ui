'use client';
import Fault from './_checkpoints/Fault';
export default function ErrorBoundary({retry,reset}){
  return <Fault onRetry={retry??reset}/>;
}
