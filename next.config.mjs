/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: false, // avoids running the grass effect (and its video download) twice in dev
  turbopack: { root: import.meta.dirname },
};
