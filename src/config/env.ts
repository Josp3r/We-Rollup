const isDev = __DEV__;

export const ENV = {
  API_BASE_URL: isDev
    ? 'http://localhost:3000/api'
    : 'https://api.werollup.com/api',
  API_TIMEOUT: 30000,
  WS_URL: isDev ? 'ws://localhost:3000' : 'wss://api.werollup.com',
  ENABLE_MOCK_DATA: isDev,
  ENABLE_LOGGING: isDev,
};
