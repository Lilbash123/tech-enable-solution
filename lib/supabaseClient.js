import { createPagesBrowserClient } from '@supabase/auth-helpers-nextjs';

// Used in the browser (React components). Respects Row Level Security
// and the signed-in user's session automatically.
export const supabase = createPagesBrowserClient();
