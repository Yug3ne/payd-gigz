import axios from "axios";
import type { AxiosInstance } from "axios";

const clients = new Map<string, AxiosInstance>();

/**
 * Returns a configured Axios instance for Payd Connect.
 * Uses HTTP Basic Auth (same credentials as Payd Balance API).
 * Server-side only — credentials never reach the client.
 */
export function usePaydClient(): AxiosInstance {
  const config = useRuntimeConfig();
  const { baseUrl } = config.paydConnect;

  if (!baseUrl) {
    throw new Error("PAYD_CONNECT_BASE_URL is not configured");
  }

  const event = useRequestEvent();
  const auth = (event?.context as any)?.auth ?? null;
  const apiUsername = auth?.tenant.paydApiUsername;
  const apiPassword = auth?.tenant.paydApiPassword;

  if (!apiUsername || !apiPassword) {
    throw createError({
      statusCode: 400,
      statusMessage: "Payd Connect credentials are not configured for this tenant",
    });
  }

  const cacheKey = `${apiUsername}:${apiPassword}:${baseUrl}`;
  const existing = clients.get(cacheKey);
  if (existing) return existing;

  const client = axios.create({
    baseURL: baseUrl,
    timeout: 30_000,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    auth: { username: apiUsername, password: apiPassword },
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (axios.isAxiosError(error) && error.response) {
        const { status, data } = error.response;
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : JSON.stringify(data?.detail ?? data);

        console.error(
          `[payd-connect] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${status}: ${detail}`,
        );
      }
      return Promise.reject(error);
    },
  );

  clients.set(cacheKey, client);
  return client;
}

/**
 * Helper to forward Payd Connect errors as Nuxt H3 errors.
 */
export function handlePaydError(error: unknown): never {
  if (axios.isAxiosError(error) && error.response) {
    const { status, data } = error.response;
    throw createError({
      statusCode: status,
      statusMessage:
        typeof data?.detail === "string"
          ? data.detail
          : "Payd Connect request failed",
      data: data,
    });
  }

  throw createError({
    statusCode: 502,
    statusMessage: "Unable to reach Payd Connect",
  });
}
