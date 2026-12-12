// Supabase Edge Function: Public In-Room QR Portal (No login required)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  if (req.method === 'GET') {
    const url = new URL(req.url);
    const propertyId = url.searchParams.get('propertyId');
    const roomNumber = url.searchParams.get('roomNumber');
    if (!propertyId || !roomNumber) {
      return new Response(JSON.stringify({ error: 'propertyId and roomNumber required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const [{ data: prop }, { data: room }, { data: menu }] = await Promise.all([
      supabase
        .from('properties')
        .select('name, city, phone, check_out_time')
        .eq('id', propertyId)
        .single(),
      supabase
        .from('rooms')
        .select('id, room_number, category, wifi_password, status')
        .eq('property_id', propertyId)
        .eq('room_number', roomNumber)
        .single(),
      supabase
        .from('menu_items')
        .select('id, category, name, price')
        .eq('property_id', propertyId)
        .eq('available', true),
    ]);

    return new Response(JSON.stringify({ property: prop, room, menu: menu || [] }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (req.method === 'POST') {
    const body = await req.json();
    const { propertyId, roomId, roomNumber, guestName, item, price, quantity } = body;

    const { data, error } = await supabase
      .from('service_requests')
      .insert({
        property_id: propertyId,
        room_id: roomId,
        room_number: roomNumber,
        guest_name: guestName || `Room ${roomNumber} Guest`,
        item,
        price: price || 0,
        quantity: quantity || 1,
        status: 'new',
      })
      .select('*')
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ request: data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response('Method not allowed', { status: 405, headers: corsHeaders });
});
