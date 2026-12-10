/** The website build (`npm run build:web`), as opposed to the desktop app, the dev server and plain builds. */
export const IS_WEBSITE = import.meta.env.MODE === 'web';

/** The privacy notice of the deployment, set with `VITE_PRIVACY_URL` at build time; unset in builds others host. */
export const PRIVACY_NOTICE_URL: string | undefined = import.meta.env.VITE_PRIVACY_URL || undefined;

const UPSTREAM_URL = 'https://github.com/Shaydera/OpenLogs';

/** Where users get this build's corresponding source. Web deployments can host a local archive. */
export const SOURCE_URL = (IS_WEBSITE && import.meta.env.VITE_SOURCE_URL) || UPSTREAM_URL;

/** The version of this build, from `ui/package.json`, which the desktop app takes its version from too. */
export const APP_VERSION: string = __APP_VERSION__;

/** Running inside the Tauri desktop app, not in a browser (the dev server included). */
export const IN_DESKTOP_APP = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/** The releases of this build's repository; the desktop app's capabilities let it open only these pages. */
export const RELEASES_URL = `${UPSTREAM_URL}/releases/`;

export const RELEASES_API_URL = `${UPSTREAM_URL.replace('https://github.com/', 'https://api.github.com/repos/')}/releases?per_page=100`;
