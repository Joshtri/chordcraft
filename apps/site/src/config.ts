// Links that change per deployment. Set them in .env (see the comments there).
const env = import.meta.env;

export const site = {
  appUrl: env.VITE_APP_URL || '/app/',
  downloads: {
    windows: env.VITE_DOWNLOAD_WINDOWS || '',
    mac: env.VITE_DOWNLOAD_MAC || '',
  },
  contactEmail: env.VITE_CONTACT_EMAIL || '',
};
