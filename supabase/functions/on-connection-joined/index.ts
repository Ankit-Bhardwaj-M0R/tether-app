import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { initializeApp, cert, getApps } from 'https://esm.sh/firebase-admin@11/app';
import { getFirestore } from 'https://esm.sh/firebase-admin@11/firestore';

// Called by Supabase DB Webhook on connections UPDATE where status = 'active'

serve(async (req: Request) => {
  try {
    const payload = await req.json();
    const record = payload.record;

    if (record.status !== 'active') {
      return new Response(JSON.stringify({ skipped: true }), { status: 200 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Initialize Firebase Admin (once)
    if (getApps().length === 0) {
      initializeApp({
        credential: cert(JSON.parse(Deno.env.get('FIREBASE_SERVICE_ACCOUNT')!)),
      });
    }
    const firestore = getFirestore();

    const connectionId: string = record.id;
    const userAId: string = record.user_a_id;
    const userBId: string = record.user_b_id;

    // 1. Write connection members to Firestore for auth rules
    await firestore.doc(`connections/${connectionId}`).set({
      members: [userAId, userBId],
      createdAt: new Date(),
    });

    // 2. Get push token for user_a
    const { data: userA } = await supabase
      .from('users')
      .select('push_token')
      .eq('id', userAId)
      .single();

    // 3. Send push notification to user_a
    if (userA?.push_token) {
      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: userA.push_token,
          title: 'Tether',
          body: '🫂 They connected! Say hi.',
          data: { connectionId, type: 'connection_joined' },
        }),
      });
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('on-connection-joined error:', error);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500 });
  }
});
