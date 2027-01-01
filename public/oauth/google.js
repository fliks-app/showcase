// Google sends an admin back here after "Connect Gmail". This page hands Google's single-use code to
// the Fliks page that opened it, once the admin confirms the server's address. It keeps and sends nothing else.
(() => {
  const TEXT = {
    en: {
      title: 'Connect Gmail',
      check: 'Only continue if this is the address of your Fliks server:',
      go: 'Continue',
      paste: 'Only paste this code into your own Fliks server, at:',
      copy: 'Copy',
      copied: 'Copied',
      stopped: 'Gmail is not connected',
      retry: 'You can close this window and start again from Fliks.',
    },
    fr: {
      title: 'Connecter Gmail',
      check: "Continuez seulement si c'est l'adresse de votre serveur Fliks :",
      go: 'Continuer',
      paste: 'Collez ce code seulement dans votre serveur Fliks, à cette adresse :',
      copy: 'Copier',
      copied: 'Copié',
      stopped: "Gmail n'est pas connecté",
      retry: 'Vous pouvez fermer cette fenêtre et recommencer depuis Fliks.',
    },
  };
  const lang = navigator.language.startsWith('fr') ? 'fr' : 'en';
  const t = TEXT[lang];
  const el = (id) => document.getElementById(id);
  const show = (id, text) => {
    el(id).textContent = text;
    el(id).hidden = false;
  };

  /** The web origin named by `state`, or null: the code goes there and nowhere else. */
  const originOf = (state) => {
    try {
      const { origin } = JSON.parse(atob(state.replace(/-/g, '+').replace(/_/g, '/')));
      const url = new URL(origin);
      return /^https?:$/.test(url.protocol) && url.origin === origin ? origin : null;
    } catch {
      return null;
    }
  };

  const query = new URLSearchParams(location.search);
  const code = query.get('code');
  const state = query.get('state') ?? '';
  const origin = originOf(state);
  // Out of the address bar and the history.
  history.replaceState(null, '', location.pathname);
  document.documentElement.lang = lang;

  if (!code || !origin || window.top !== window) {
    show('title', t.stopped);
    show('text', t.retry);
    return;
  }

  show('title', t.title);
  show('server', origin);
  if (window.opener) {
    show('text', t.check);
    show('action', t.go);
    el('action').onclick = () => {
      window.opener.postMessage({ state, code }, origin);
      window.close();
    };
    return;
  }

  show('text', t.paste);
  show('code', code);
  show('action', t.copy);
  el('action').onclick = async () => {
    await navigator.clipboard.writeText(code);
    show('action', t.copied);
  };
})();
