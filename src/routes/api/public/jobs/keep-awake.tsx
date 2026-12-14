import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';
import { supabase } from '@/integrations/supabase/client';

export const Route = createFileRoute('/api/public/jobs/keep-awake')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const { count, error } = await supabase
          .from('daily_menu_items')
          .select('*', { count: 'exact', head: true });

        if (error) {
          return Response.json({ success: false, message: error.message }, { status: 500 });
        }

        return Response.json({ success: true, count });
      },
    },
  },
});
