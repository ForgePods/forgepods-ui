import { fileURLToPath } from 'node:url';
const origin = new URL(process.env.FORGEPODS_API_ORIGIN || 'http://127.0.0.1:3001').origin;
export default {
  poweredByHeader: false,
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async rewrites() {
    const auth = ['login','register','me','logout','forgot-password','reset-password'].map(route => ({
      source: '/auth/' + route, destination: origin + '/auth/' + route
    }));
    return [...auth, ...['/templates', '/forges', '/forges/:path*'].map(source => ({source, destination: origin + source}))];
  }
};
