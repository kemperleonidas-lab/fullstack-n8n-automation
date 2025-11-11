import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🔔 Webhook received:', req.method, req.url);

    // Validate webhook secret
    const providedSecret = req.headers.get('x-webhook-secret');
    const expectedSecret = Deno.env.get('WEBHOOK_SHARED_SECRET');

    if (!providedSecret || providedSecret !== expectedSecret) {
      console.error('❌ Invalid or missing webhook secret');
      return new Response(
        JSON.stringify({ error: 'Unauthorized: Invalid webhook secret' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Webhook secret validated');

    // Parse and validate body
    const body = await req.json();
    console.log('📦 Received payload:', JSON.stringify(body, null, 2));

    const { user_id, lead_email, lead_name, lead_surname, lead_company, lead_domain, lead_message } = body;

    // Validate required fields
    if (!user_id || !lead_email) {
      console.error('❌ Missing required fields:', { user_id, lead_email });
      return new Response(
        JSON.stringify({ 
          error: 'Bad Request: user_id and lead_email are required',
          received: { user_id, lead_email }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(lead_email)) {
      console.error('❌ Invalid email format:', lead_email);
      return new Response(
        JSON.stringify({ error: 'Bad Request: Invalid email format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Payload validated');

    // Create Supabase client with service role (available in edge functions)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Insert into analyzed_leads
    const insertData = {
      user_id,
      lead_email,
      ...(lead_name && { lead_name }),
      ...(lead_surname && { lead_surname }),
      ...(lead_company && { lead_company }),
      ...(lead_domain && { lead_domain }),
      ...(lead_message && { lead_message }),
    };

    console.log('💾 Inserting lead:', insertData);

    const { data, error } = await supabase
      .from('analyzed_leads')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('❌ Database insert error:', error);
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          details: error.message 
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Lead inserted successfully:', data.id);

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Lead inserted successfully',
        lead_id: data.id 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
