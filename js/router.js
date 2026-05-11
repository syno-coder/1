// =========================================
// AZEEL STUDIO — Router
// Lightweight hash-based router for landing page
// =========================================

export class Router {
  constructor(routes) {
    this.routes = routes; // { '/': fn, '/templates': fn, ... }
    this._listen();
  }

  _listen() {
    window.addEventListener('hashchange', () => this._resolve());
    window.addEventListener('load',       () => this._resolve());
  }

  _resolve() {
    const hash    = window.location.hash.slice(1) || '/';
    const handler = this.routes[hash] || this.routes['*'];
    if (typeof handler === 'function') handler(hash);
  }

  navigate(path) {
    window.location.hash = path;
  }
}

// Default router instance for landing page
export const router = new Router({
  '/':          () => scrollTo({ top: 0, behavior: 'smooth' }),
  '/features':  () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }),
  '/templates': () => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' }),
  '/faq':       () => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }),
  '*':          (path) => console.warn('Unknown route:', path),
});
