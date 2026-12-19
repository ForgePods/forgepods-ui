import { fileURLToPath } from 'node:url';
export default {
  output: 'standalone',
  poweredByHeader: false,
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async rewrites() {
    // Production Ingress routes API paths directly, preserving the dashboard Host.
    if (process.env.NODE_ENV !== 'development') return [];
    const origin = new URL(process.env.FORGEPODS_API_ORIGIN || 'http://127.0.0.1:3001').origin;
    const auth = ['login','register','verify-email','resend-verification','me','logout','forgot-password','reset-password'].map(route => ({
      source: '/auth/' + route, destination: origin + '/auth/' + route
    }));
    return [...auth, ...['/templates', '/forges', '/forges/:path*'].map(source => ({source, destination: origin + source}))];
  }
};
