'use client';
import Fault from './_checkpoints/Fault';
export default function GlobalError({retry,reset}){
  return <html lang="en"><head><title>Relay workshop · ForgePods</title></head><body style={{margin:0}}><Fault onRetry={retry??reset??(()=>window.location.reload())}/></body></html>;
}
