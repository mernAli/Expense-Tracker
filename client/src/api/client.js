export class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let accessToken = null;
let refreshPromise = null;
let onAuthFailure = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setAuthFailureHandler = (handler) => {
  onAuthFailure = handler;
};

const send = async (path, { method = "GET", body, auth = true } = {}) => {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(`/api${path}`, {
      method,
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection", "NETWORK");
  }
};

const parse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message || "Something went wrong", data.code);
  return data;
};

export const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = send("/auth/refresh", { method: "POST", auth: false })
      .then(parse)
      .then((data) => {
        accessToken = data.accessToken;
        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

export const api = async (path, options = {}) => {
  let res = await send(path, options);

  if (res.status === 401 && options.auth !== false) {
    try {
      await refreshSession();
    } catch (error) {
      accessToken = null;
      onAuthFailure();
      throw error;
    }
    res = await send(path, options);
  }

  return parse(res);
};
