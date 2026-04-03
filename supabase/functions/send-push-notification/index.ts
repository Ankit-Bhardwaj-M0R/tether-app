import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface NotificationPayload {
  recipientUserId: string;
  type:
    | 'connection_joined'
    | 'item_checked'
    | 'item_added'
    | 'partner_opened'
    | 'streak_at_risk';
  payload?: Record<string, string>;
}

const NOTIFICATION_TEMPLATES: Record<NotificationPayload['type'], (p?: Record<string, string>) => { title: string; body: string }> = {
  connection_joined: () => ({ title: 'Tether', body: '🫂 They connected! Say hi.' }),
  item_checked: (p) => ({ title: 'Tether', body: `✅ ${p?.name ?? 'They'} just ticked off '${p?.itemText ?? 'an item'}'` }),
  item_added: (p) => ({ title: 'Tether', body: `📝 ${p?.name ?? 'They'} added something for you` }),
  partner_opened: (p) => ({ title: 'Tether', body: `💭 ${p?.name ?? 'They'} is thinking of you` }),
  streak_at_risk: () => ({ title: 'Tether', body: "🔥 Don't break your streak! Open the app today." }),
};

serve(async (req: Request) => {
  try {
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    const body: NotificationPayload = await req.json();
    const { recipientUserId, type, payload } = body;

    if (!recipientUserId || !type) {
      return new Response(JSON.stringify({ error: 'Missing recipientUserId or type' }), { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: user, error } = await supabase
      .from('users')
      .select('push_token')
      .eq('id', recipientUserId)
      .single();

    if (error || !user?.push_token) {
      return new Response(JSON.stringify({ skipped: 'no push token' }), { status: 200 });
    }

    const template = NOTIFICATION_TEMPLATES[type];
    if (!template) {
      return new Response(JSON.stringify({ error: 'Unknown notification type' }), { status: 400 });
    }

    const { title, body: notifBody } = template(payload);

    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        to: user.push_token,
        title,
        body: notifBody,
        data: { type, connectionId: payload?.connectionId },
        sound: 'default',
        priority: 'normal',
      }),
    });

    const result = await response.json();

    // Log notification
    await supabase.from('notification_log').insert({
      recipient_id: recipientUserId,
      type,
      sent_at: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ success: true, result }), { status: 200 });
  } catch (error) {
    console.error('send-push-notification error:', error);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500 });
  }
});
