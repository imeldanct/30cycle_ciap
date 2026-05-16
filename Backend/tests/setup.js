process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_at_least_32_chars_long_xx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_at_least_32_chars_long_xx';
process.env.TOKEN_ENCRYPTION_KEY =
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
process.env.DISABLE_CRON = '1';
