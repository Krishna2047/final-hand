const trimTrailingSlash = (value) => value.replace(/\/+$/, "");

const DEFAULT_API_URL = "http://127.0.0.1:9000";

export const API_URL = trimTrailingSlash(
  process.env.REACT_APP_API_URL || DEFAULT_API_URL
);
