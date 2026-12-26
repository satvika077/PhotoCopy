const { createClient } = require('@supabase/supabase-js');
const logger = require('../utils/logger');

let _client = null;

/**
 * Returns a Supabase admin client using the service_role key.
 * This key bypasses RLS — only use it on the server.
 * It is NEVER sent to the browser.
 */
function getSupabaseAdmin() {
  if (_client) return _client;

  const url     = process.env.SUPABASE_URL;
  const svcKey  = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !svcKey || svcKey === 'your_service_role_key_here') {
    logger.warn(
      'SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set in .env. ' +
      'Signed-URL generation will fail until these are configured. ' +
      '(Project Settings → API in the Supabase dashboard)'
    );
    return null;
  }

  _client = createClient(url, svcKey, {
    auth: { persistSession: false },
  });

  logger.info('Supabase admin client initialised');
  return _client;
}

module.exports = { getSupabaseAdmin };
