// Supabase Edge Function: Public Direct QR Booking (0% Commission, clash-checked)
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

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  const body = await req.json();
  const {
    propertyId,
    roomId,
    roomNumber,
    roomCategory,
    guestName,
    guestPhone,
    checkInDate,
    checkOutDate,
    nights,
    advancePaid,
    ratePerNight,
  } = body;

  // Double-booking clash check
  const { data: conflicts } = await supabase
    .from('bookings')
    .select('id')
    .eq('room_id', roomId)
    .neq('status', 'checked_out')
    .neq('status', 'cancelled')
    .lt('check_in_date', checkOutDate)
    .gt('check_out_date', checkInDate);

  if (conflicts && conflicts.length > 0) {
    return new Response(
      JSON.stringify({ error: 'Room is already booked for these dates.' }),
      { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const { data: booking, error } = await supabase
    .from('bookings')
    .insert({
      property_id: propertyId,
      room_id: roomId,
      room_number: roomNumber,
      room_category: roomCategory,
      guest_name: guestName,
      guest_phone: guestPhone,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      nights: nights || 1,
      source: 'qr_link',
      status: 'confirmed',
      advance_paid: advancePaid || 0,
      folio: [
        {
          id: crypto.randomUUID(),
          label: `${roomCategory} Room (${nights || 1} Night)`,
          category: 'room',
          amount: (ratePerNight || 2400) * (nights || 1),
          createdAt: 'QR Booking',
        },
      ],
    })
    .select('*')
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ booking }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
