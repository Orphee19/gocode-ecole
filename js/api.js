window.GocodEApi = (function () {
  const TOKEN_KEY = "gocode.sessionToken";

  function base() {
    return String(window.GOCODE?.apiBaseUrl || "").replace(/\/$/, "");
  }

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; }
    catch { return ""; }
  }

  function setToken(token) {
    if (!token) localStorage.removeItem(TOKEN_KEY);
    else localStorage.setItem(TOKEN_KEY, token);
  }

  async function request(path, options) {
    const headers = Object.assign({ "Content-Type": "application/json" }, options?.headers || {});
    const token = getToken();
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(base() + path, {
      method: options?.method || "GET",
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data.error || ("HTTP " + response.status));
      err.status = response.status;
      throw err;
    }
    return data;
  }

  return { getToken, setToken, request };
})();
