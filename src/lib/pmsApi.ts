import { supabase } from './supabase';
import {
  Booking,
  GuestProfile,
  HotelProfile,
  LostFoundItem,
  MaintenanceTicket,
  RateOverride,
  Room,
  RoomStatus,
  ServiceRequest,
  ServiceStatus,
  StaffMember,
  StockItem,
} from '../types/pms';

export async function fetchOrCreateProperty(userId: string): Promise<{
  propertyId: string;
  profile: HotelProfile;
  smartPricingEnabled: boolean;
} | null> {
  if (!supabase) return null;

  const { data: existing } = await supabase
    .from('properties')
    .select('*')
    .eq('owner_id', userId)
    .limit(1)
    .maybeSingle();

  let prop = existing;
  if (!prop) {
    const { data: created } = await supabase
      .from('properties')
      .insert({ owner_id: userId, name: 'My Hotel', city: 'Metro City' })
      .select('*')
      .single();
    prop = created;
  }

  if (!prop) return null;

  return {
    propertyId: prop.id as string,
    smartPricingEnabled: Boolean(prop.smart_pricing_enabled ?? true),
    profile: {
      name: (prop.name as string) || 'My Hotel',
      city: (prop.city as string) || 'Metro City',
      gstin: (prop.gstin as string) || '',
      upiId: (prop.upi_id as string) || '',
      upiName: (prop.upi_name as string) || '',
      phone: (prop.phone as string) || '',
      logoDataUrl: (prop.logo_url as string) || '',
      checkInTime: (prop.check_in_time as string) || '12:00 PM',
      checkOutTime: (prop.check_out_time as string) || '11:00 AM',
    },
  };
}

export async function fetchAllPropertyEntities(propertyId: string) {
  if (!supabase) return null;

  const [
    roomsRes,
    guestsRes,
    bookingsRes,
    servicesRes,
    ratesRes,
    maintRes,
    stockRes,
    lfRes,
    staffRes,
  ] = await Promise.all([
    supabase.from('rooms').select('*').eq('property_id', propertyId).order('room_number'),
    supabase.from('guests').select('*').eq('property_id', propertyId),
    supabase.from('bookings').select('*').eq('property_id', propertyId).order('created_at', { ascending: false }),
    supabase.from('service_requests').select('*').eq('property_id', propertyId).order('created_at', { ascending: false }),
    supabase.from('rate_overrides').select('*').eq('property_id', propertyId),
    supabase.from('maintenance_tickets').select('*').eq('property_id', propertyId).order('created_at', { ascending: false }),
    supabase.from('stock_items').select('*').eq('property_id', propertyId),
    supabase.from('lost_found').select('*').eq('property_id', propertyId),
    supabase.from('staff_members').select('*').eq('property_id', propertyId),
  ]);

  const bookings: Booking[] = (bookingsRes.data || []).map((b) => ({
    id: b.id,
    roomId: b.room_id,
    roomNumber: b.room_number,
    roomCategory: b.room_category,
    guestName: b.guest_name,
    guestPhone: b.guest_phone,
    idType: b.id_type,
    idNumber: b.id_number,
    idPhotoUploaded: Boolean(b.id_photo_path),
    checkInDate: b.check_in_date,
    checkOutDate: b.check_out_date,
    nights: b.nights,
    source: b.source,
    status: b.status,
    advancePaid: b.advance_paid,
    discountRequested: b.discount_requested,
    discountApproved: b.discount_approved,
    discountStatus: b.discount_status,
    folio: b.folio || [],
    paymentMode: b.payment_mode,
    paidAmount: b.paid_amount,
  }));

  const rooms: Room[] = (roomsRes.data || []).map((r) => {
    const activeBk = bookings.find((b) => b.roomId === r.id && b.status === 'checked_in');
    return {
      id: r.id,
      number: r.room_number,
      floor: r.floor,
      category: r.category,
      baseRate: r.base_rate,
      status: r.status as RoomStatus,
      currentBookingId: activeBk?.id,
      wifiPassword: r.wifi_password || '',
      notes: r.notes || undefined,
    };
  });

  const guests: GuestProfile[] = (guestsRes.data || []).map((g) => ({
    phone: g.phone,
    name: g.name,
    idType: g.id_type,
    idNumber: g.id_number,
    city: g.city,
    visits: g.visits,
  }));

  const services: ServiceRequest[] = (servicesRes.data || []).map((s) => ({
    id: s.id,
    roomId: s.room_id,
    roomNumber: s.room_number,
    guestName: s.guest_name,
    item: s.item,
    price: s.price,
    quantity: s.quantity,
    status: s.status as ServiceStatus,
    createdAt: new Date(s.created_at).toLocaleTimeString(),
    billed: s.billed,
  }));

  const rateOverrides: RateOverride[] = (ratesRes.data || []).map((o) => ({
    id: o.id,
    label: o.label,
    dateRange: o.date_range,
    category: o.category,
    rate: o.rate,
    active: o.active,
  }));

  const maintenance: MaintenanceTicket[] = (maintRes.data || []).map((m) => ({
    id: m.id,
    roomNumber: m.room_number,
    issue: m.issue,
    priority: m.priority,
    cost: m.cost,
    status: m.status,
    createdAt: new Date(m.created_at).toLocaleTimeString(),
  }));

  const stock: StockItem[] = (stockRes.data || []).map((s) => ({
    id: s.id,
    name: s.name,
    unit: s.unit,
    quantity: s.quantity,
    minThreshold: s.min_threshold,
  }));

  const lostFound: LostFoundItem[] = (lfRes.data || []).map((l) => ({
    id: l.id,
    roomNumber: l.room_number,
    item: l.item,
    foundBy: l.found_by,
    date: l.found_date,
    claimed: l.claimed,
  }));

  const staff: StaffMember[] = (staffRes.data || []).map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    shift: m.shift,
    monthlySalary: m.monthly_salary,
    daysPresent: m.days_present,
    totalDays: m.total_days,
    advanceTaken: m.advance_taken,
    todayStatus: m.today_status,
  }));

  return {
    rooms,
    guests,
    bookings,
    services,
    rateOverrides,
    maintenance,
    stock,
    lostFound,
    staff,
  };
}

export async function uploadHotelLogo(propertyId: string, file: File): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() || 'png';
  const path = `${propertyId}/logo-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('hotel-logos').upload(path, file, { upsert: true });
  if (error) return null;
  const { data } = supabase.storage.from('hotel-logos').getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadGuestIdPhoto(
  propertyId: string,
  bookingId: string,
  file: File
): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${propertyId}/${bookingId}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('guest-ids').upload(path, file, { upsert: true });
  return error ? null : path;
}

export function subscribePropertyRealtime(propertyId: string, onChange: () => void) {
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`pms-${propertyId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'rooms', filter: `property_id=eq.${propertyId}` },
      onChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bookings', filter: `property_id=eq.${propertyId}` },
      onChange
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'service_requests',
        filter: `property_id=eq.${propertyId}`,
      },
      onChange
    )
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
}
