// Fix: Add type declarations for the Deno global object.
// This provides types for the Deno runtime APIs to TypeScript,
// resolving errors in environments where Deno types are not automatically available.
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.44.4";

// CORS headers for preflight and actual requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Main function handler
serve(async (req) => {
  // 1. Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 2. Initialize Supabase Admin Client
    // This uses the service_role key to bypass RLS policies.
    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 3. Get action and payload from the request body
    const { action, payload } = await req.json();

    // 4. Handle different actions
    switch (action) {
      case 'create_reminder': {
        // This action allows a nurse to create a reminder for a patient.
        // It's an admin action because it needs to insert into the reminders table
        // on behalf of another user (the patient).
        
        const { user_id, created_by, title, body, due_at, severity } = payload;
        if (!user_id || !created_by || !title || !due_at) {
          return new Response(JSON.stringify({ ok: false, error: 'Missing required fields for creating a reminder.' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Insert the reminder into the database
        const { error } = await supabaseAdminClient.from('reminders').insert({
          user_id,
          created_by,
          title,
          body,
          due_at,
          severity: severity || 'routine', // Default to routine
        });

        if (error) {
          throw new Error(`Supabase insert error: ${error.message}`);
        }

        // Return success response
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // 5. Handle unknown actions
      default:
        return new Response(JSON.stringify({ ok: false, error: 'Unknown action' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
  } catch (err) {
    // Handle generic errors (e.g., JSON parsing, unexpected issues)
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});