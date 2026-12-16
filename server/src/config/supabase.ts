import { createClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Supabase Admin client (service_role).
 *
 * This key bypasses row-level security and can provision, mutate, or delete
 * any identity in the project. It is server-only — it must never be imported
 * into client code, echoed in an API response, or logged.
 *
 * Session persistence is disabled: this client acts on behalf of the service,
 * never on behalf of a signed-in user.
 */
let client: ReturnType<typeof createClient> | null = null;

const getClient = () => {
    if (!client) {
        if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
            throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required to use the Supabase admin client.');
        }
        client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false,
            },
        });
    }
    return client;
};

// Built on first use so the app and tests can import modules that reference
// this client without Supabase credentials configured.
export const supabaseAdmin = new Proxy({} as ReturnType<typeof createClient>, {
    get: (_target, prop) => Reflect.get(getClient(), prop),
});
