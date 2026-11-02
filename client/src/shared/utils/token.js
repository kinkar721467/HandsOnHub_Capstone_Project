// Store accessToken in memory only — never localStorage (XSS safety)
let _token = null;
export const getToken   = ()      => _token;
export const setToken   = (t)     => { _token = t; };
export const clearToken = ()      => { _token = null; };
