/**
 * Centralised API base URL.
 * Override in a .env file at the frontend root:
 *   VITE_API_BASE=https://api.yoursite.com
 */
export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";
