const requiredEnvironmentValue = (value, name) => {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    throw new Error(`${name} is required`);
  }
  return normalizedValue.replace(/\/+$/, "");
};

export const API_BASE_URL = requiredEnvironmentValue(
  import.meta.env.VITE_API_BASE_URL,
  "VITE_API_BASE_URL",
);
export const SOCKET_URL = requiredEnvironmentValue(
  import.meta.env.VITE_SOCKET_URL,
  "VITE_SOCKET_URL",
);
