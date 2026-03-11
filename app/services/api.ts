import axios from "axios";
import type { AxiosInstance } from "axios";

let _api: AxiosInstance | null = null;

/**
 * Client-side Axios instance for calling internal `/api/*` BFF routes.
 * No credentials — the BFF handles Payd Connect auth server-side.
 */
export function useApi(): AxiosInstance {
  if (_api) return _api;

  _api = axios.create({
    baseURL: "/api",
    timeout: 30_000,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  return _api;
}
