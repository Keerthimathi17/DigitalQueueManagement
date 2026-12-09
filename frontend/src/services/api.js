const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const apiRequest = async (path, options = {}) => {
  const token = localStorage.getItem("queueflowToken");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem("queueflowToken");
      localStorage.removeItem("queueflowRole");
      window.dispatchEvent(new Event("queueflow:unauthorized"));
    }
    throw new Error(data.message || "Request failed");
  }
  return data;
};

export const logout = async () => {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } finally {
    localStorage.removeItem("queueflowToken");
    localStorage.removeItem("queueflowRole");
  }
};
