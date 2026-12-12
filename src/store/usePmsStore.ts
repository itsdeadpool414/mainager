import { useCallback, useEffect, useState } from 'react';
import {
  Booking,
  GuestProfile,
  HotelProfile,
  LostFoundItem,
  MaintenanceTicket,
  RateOverride,
  Room,
  RoomCategory,
  RoomStatus,
  ServiceRequest,
  ServiceStatus,
  StaffMember,
  StockItem,
} from '../types/pms';
import {
  INITIAL_BOOKINGS,
  INITIAL_GUESTS,
  INITIAL_LOST_FOUND,
  INITIAL_MAINTENANCE,
  INITIAL_RATE_OVERRIDES,
  INITIAL_ROOMS,
  INITIAL_SERVICES,
  INITIAL_STAFF,
  INITIAL_STOCK,
} from './seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchAllPropertyEntities,
  fetchOrCreateProperty,
  subscribePropertyRealtime,
} from '../lib/pmsApi';

interface PmsState {
  hotelProfile: HotelProfile;
  rooms: Room[];
  guests: GuestProfile[];
  bookings: Booking[];
  services: ServiceRequest[];
  rateOverrides: RateOverride[];
  smartPricingEnabled: boolean;
  maintenance: MaintenanceTicket[];
  stock: StockItem[];
  lostFound: LostFoundItem[];
  staff: StaffMember[];
  todayIncomeBase: number;
  monthIncomeBase: number;
  gstCollectedBase: number;
  dueBase: number;
}

const STORAGE_KEY = 'aadant28_hotel_nexa_pms_v1';

function getInitialState(): PmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PmsState;
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    hotelProfile: {
      name: 'Hotel Nexa',
      city: 'Jaipur',
      gstin: '08AABCH1234F1Z5',
      upiId: 'hotelnexa@upi',
      upiName: 'Hotel Nexa Jaipur',
      phone: '9057703502',
      logoDataUrl: '',
      checkInTime: '12:00 PM',
      checkOutTime: '11:00 AM',
    },
    rooms: INITIAL_ROOMS,
    guests: INITIAL_GUESTS,
    bookings: INITIAL_BOOKINGS,
    services: INITIAL_SERVICES,
    rateOverrides: INITIAL_RATE_OVERRIDES,
    smartPricingEnabled: true,
    maintenance: INITIAL_MAINTENANCE,
    stock: INITIAL_STOCK,
    lostFound: INITIAL_LOST_FOUND,
    staff: INITIAL_STAFF,
    todayIncomeBase: 48600,
    monthIncomeBase: 942000,
    gstCollectedBase: 44860,
    dueBase: 6200,
  };
}

export function usePmsStore(userId?: string) {
  const [state, setState] = useState<PmsState>(getInitialState);
  const [propertyId, setPropertyId] = useState<string | null>(null);

  const refreshFromCloud = useCallback(async (pid: string) => {
    const entities = await fetchAllPropertyEntities(pid);
    if (!entities) return;
    setState((prev) => ({ ...prev, ...entities }));
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !userId) return;
    let unsub = () => {};
    let active = true;

    (async () => {
      const prop = await fetchOrCreateProperty(userId);
      if (!prop || !active) return;
      setPropertyId(prop.propertyId);
      setState((prev) => ({
        ...prev,
        hotelProfile: prop.profile,
        smartPricingEnabled: prop.smartPricingEnabled,
      }));
      await refreshFromCloud(prop.propertyId);
      unsub = subscribePropertyRealtime(prop.propertyId, () => {
        void refreshFromCloud(prop.propertyId);
      });
    })();

    return () => {
      active = false;
      unsub();
    };
  }, [userId, refreshFromCloud]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const occupiedCount = state.rooms.filter((r) => r.status === 'occupied').length;
  const occupancyPct = Math.round((occupiedCount / state.rooms.length) * 100);

  const getEffectiveRate = (category: RoomCategory, baseRate: number): number => {
    const activeOverride = state.rateOverrides.find((o) => o.active && o.category === category);
    let rate = activeOverride ? activeOverride.rate : baseRate;
    if (state.smartPricingEnabled && occupancyPct >= 70) {
      rate = Math.round((rate * 1.15) / 50) * 50;
    }
    return rate;
  };

  const hasBookingClash = (roomId: string, checkInDate: string, checkOutDate: string): boolean => {
    const room = state.rooms.find((r) => r.id === roomId);
    if (room && room.status === 'maintenance') return true;
    return state.bookings.some((b) => {
      if (b.roomId !== roomId || b.status === 'checked_out') return false;
      return checkInDate < b.checkOutDate && checkOutDate > b.checkInDate;
    });
  };

  const createBooking = (payload: {
    roomId: string;
    guestName: string;
    guestPhone: string;
    idType: GuestProfile['idType'];
    idNumber: string;
    idPhotoUploaded: boolean;
    checkInDate: string;
    checkOutDate: string;
    nights: number;
    advancePaid: number;
    source: Booking['source'];
    immediateCheckIn: boolean;
  }): { ok: boolean; error?: string; booking?: Booking } => {
    if (hasBookingClash(payload.roomId, payload.checkInDate, payload.checkOutDate)) {
      return {
        ok: false,
        error: 'Double-booking blocked: This room is already booked or under maintenance for these dates.',
      };
    }

    const room = state.rooms.find((r) => r.id === payload.roomId);
    if (!room) return { ok: false, error: 'Room not found.' };

    const nightlyRate = getEffectiveRate(room.category, room.baseRate);
    const bookingId = `bk-${Date.now()}`;
    const newBooking: Booking = {
      id: bookingId,
      roomId: room.id,
      roomNumber: room.number,
      roomCategory: room.category,
      guestName: payload.guestName.trim(),
      guestPhone: payload.guestPhone.trim(),
      idType: payload.idType,
      idNumber: payload.idNumber.trim() || 'PENDING-ID',
      idPhotoUploaded: payload.idPhotoUploaded,
      checkInDate: payload.checkInDate,
      checkOutDate: payload.checkOutDate,
      nights: payload.nights,
      source: payload.source,
      status: payload.immediateCheckIn ? 'checked_in' : 'confirmed',
      advancePaid: payload.advancePaid,
      discountRequested: 0,
      discountApproved: false,
      discountStatus: 'none',
      paidAmount: 0,
      folio: [
        {
          id: `f-${Date.now()}`,
          label: `${room.category} Room (${payload.nights} Night${payload.nights > 1 ? 's' : ''})`,
          category: 'room',
          amount: nightlyRate * payload.nights,
          createdAt: 'Today',
        },
      ],
    };

    setState((prev) => {
      const existingGuest = prev.guests.find((g) => g.phone === payload.guestPhone.trim());
      const updatedGuests = existingGuest
        ? prev.guests.map((g) =>
            g.phone === payload.guestPhone.trim() ? { ...g, visits: g.visits + 1 } : g
          )
        : [
            {
              phone: payload.guestPhone.trim(),
              name: payload.guestName.trim(),
              idType: payload.idType,
              idNumber: payload.idNumber.trim() || 'PENDING-ID',
              city: 'Jaipur',
              visits: 1,
            },
            ...prev.guests,
          ];

      return {
        ...prev,
        guests: updatedGuests,
        bookings: [newBooking, ...prev.bookings],
        rooms: prev.rooms.map((r) =>
          r.id === room.id
            ? {
                ...r,
                status: payload.immediateCheckIn ? 'occupied' : r.status,
                currentBookingId: payload.immediateCheckIn ? bookingId : r.currentBookingId,
              }
            : r
        ),
        todayIncomeBase: prev.todayIncomeBase + payload.advancePaid,
        monthIncomeBase: prev.monthIncomeBase + payload.advancePaid,
      };
    });

    if (propertyId && supabase) {
      void supabase.from('bookings').insert({
        property_id: propertyId,
        room_id: room.id,
        room_number: room.number,
        room_category: room.category,
        guest_name: newBooking.guestName,
        guest_phone: newBooking.guestPhone,
        id_type: newBooking.idType,
        id_number: newBooking.idNumber,
        check_in_date: newBooking.checkInDate,
        check_out_date: newBooking.checkOutDate,
        nights: newBooking.nights,
        source: newBooking.source,
        status: newBooking.status,
        advance_paid: newBooking.advancePaid,
        folio: newBooking.folio,
      });
      if (payload.immediateCheckIn) {
        void supabase.from('rooms').update({ status: 'occupied' }).eq('id', room.id);
      }
    }

    return { ok: true, booking: newBooking };
  };

  const checkInConfirmedBooking = (bookingId: string) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'checked_in' } : b
        ),
        rooms: prev.rooms.map((r) =>
          r.id === target.roomId ? { ...r, status: 'occupied', currentBookingId: bookingId } : r
        ),
      };
    });
  };

  const addServiceRequest = (roomId: string, item: string, price: number, quantity = 1) => {
    setState((prev) => {
      const room = prev.rooms.find((r) => r.id === roomId);
      if (!room) return prev;
      const activeBooking = prev.bookings.find((b) => b.id === room.currentBookingId);
      const req: ServiceRequest = {
        id: `srv-${Date.now()}`,
        roomId: room.id,
        roomNumber: room.number,
        guestName: activeBooking?.guestName || `Room ${room.number} Guest`,
        item,
        price,
        quantity,
        status: 'new',
        createdAt: 'Just now',
        billed: false,
      };
      return {
        ...prev,
        services: [req, ...prev.services],
      };
    });
  };

  const updateServiceStatus = (serviceId: string, nextStatus: ServiceStatus) => {
    setState((prev) => {
      const target = prev.services.find((s) => s.id === serviceId);
      if (!target) return prev;

      let updatedBookings = prev.bookings;
      let shouldMarkBilled = target.billed;

      if (nextStatus === 'done' && !target.billed) {
        shouldMarkBilled = true;
        const charge = target.price * target.quantity;
        if (charge > 0) {
          const room = prev.rooms.find((r) => r.id === target.roomId);
          const bookingId = room?.currentBookingId;
          if (bookingId) {
            updatedBookings = prev.bookings.map((b) =>
              b.id === bookingId
                ? {
                    ...b,
                    folio: [
                      ...b.folio,
                      {
                        id: `f-srv-${Date.now()}`,
                        label: `${target.item} × ${target.quantity}`,
                        category: 'service',
                        amount: charge,
                        createdAt: 'Today',
                      },
                    ],
                  }
                : b
            );
          }
        }
      }

      return {
        ...prev,
        services: prev.services.map((s) =>
          s.id === serviceId ? { ...s, status: nextStatus, billed: shouldMarkBilled } : s
        ),
        bookings: updatedBookings,
      };
    });
  };

  const setRoomStatus = (roomId: string, status: RoomStatus) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, status } : r)),
    }));
    if (propertyId && supabase) {
      void supabase.from('rooms').update({ status }).eq('id', roomId);
    }
  };

  const toggleSmartPricing = () => {
    setState((prev) => ({ ...prev, smartPricingEnabled: !prev.smartPricingEnabled }));
  };

  const addOrToggleRateOverride = (override: Omit<RateOverride, 'id'>) => {
    setState((prev) => ({
      ...prev,
      rateOverrides: [{ ...override, id: `ro-${Date.now()}` }, ...prev.rateOverrides],
    }));
  };

  const toggleRateOverride = (id: string) => {
    setState((prev) => ({
      ...prev,
      rateOverrides: prev.rateOverrides.map((o) => (o.id === id ? { ...o, active: !o.active } : o)),
    }));
  };

  const requestDiscount = (bookingId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, discountRequested: amount, discountApproved: false, discountStatus: 'pending' }
          : b
      ),
    }));
  };

  const resolveDiscount = (bookingId: string, approve: boolean) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              discountApproved: approve,
              discountStatus: approve ? 'approved' : 'rejected',
            }
          : b
      ),
    }));
  };

  const settleAndCheckout = (
    bookingId: string,
    paymentMode: 'UPI' | 'Cash' | 'Card',
    netPayable: number,
    gstAmount: number
  ) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'checked_out', paymentMode, paidAmount: netPayable }
            : b
        ),
        rooms: prev.rooms.map((r) =>
          r.id === target.roomId
            ? { ...r, status: 'cleaning', currentBookingId: undefined }
            : r
        ),
        todayIncomeBase: prev.todayIncomeBase + netPayable,
        monthIncomeBase: prev.monthIncomeBase + netPayable,
        gstCollectedBase: prev.gstCollectedBase + gstAmount,
      };
    });
  };

  const adjustStock = (stockId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      stock: prev.stock.map((s) =>
        s.id === stockId ? { ...s, quantity: Math.max(0, s.quantity + delta) } : s
      ),
    }));
  };

  const addMaintenanceTicket = (roomNumber: string, issue: string, priority: MaintenanceTicket['priority'], cost: number) => {
    setState((prev) => ({
      ...prev,
      maintenance: [
        {
          id: `mt-${Date.now()}`,
          roomNumber,
          issue,
          priority,
          cost,
          status: 'open',
          createdAt: 'Just now',
        },
        ...prev.maintenance,
      ],
      rooms: prev.rooms.map((r) =>
        r.number === roomNumber ? { ...r, status: 'maintenance', notes: issue } : r
      ),
    }));
  };

  const resolveMaintenanceTicket = (ticketId: string) => {
    setState((prev) => {
      const ticket = prev.maintenance.find((t) => t.id === ticketId);
      return {
        ...prev,
        maintenance: prev.maintenance.map((t) =>
          t.id === ticketId ? { ...t, status: 'resolved' } : t
        ),
        rooms: ticket
          ? prev.rooms.map((r) =>
              r.number === ticket.roomNumber && r.status === 'maintenance'
                ? { ...r, status: 'cleaning', notes: undefined }
                : r
            )
          : prev.rooms,
      };
    });
  };

  const addLostFound = (roomNumber: string, item: string, foundBy: string) => {
    setState((prev) => ({
      ...prev,
      lostFound: [
        {
          id: `lf-${Date.now()}`,
          roomNumber,
          item,
          foundBy,
          date: '12 Dec 2026',
          claimed: false,
        },
        ...prev.lostFound,
      ],
    }));
  };

  const toggleLostFoundClaimed = (id: string) => {
    setState((prev) => ({
      ...prev,
      lostFound: prev.lostFound.map((l) => (l.id === id ? { ...l, claimed: !l.claimed } : l)),
    }));
  };

  const toggleStaffAttendance = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => {
        if (m.id !== staffId) return m;
        const next = m.todayStatus === 'P' ? 'A' : 'P';
        return {
          ...m,
          todayStatus: next,
          daysPresent: next === 'P' ? Math.min(m.totalDays, m.daysPresent + 1) : Math.max(0, m.daysPresent - 1),
        };
      }),
    }));
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getInitialState());
  };

  const addRoomRange = (
    category: RoomCategory,
    baseRate: number,
    startNum: number,
    endNum: number,
    floor: number
  ) => {
    setState((prev) => {
      const existingNums = new Set(prev.rooms.map((r) => r.number));
      const newRooms: Room[] = [];
      for (let num = startNum; num <= endNum; num++) {
        const s = String(num);
        if (!existingNums.has(s)) {
          newRooms.push({
            id: `r${s}`,
            number: s,
            floor,
            category,
            baseRate,
            status: 'available',
            wifiPassword: `Nexa@${s}`,
          });
        }
      }
      return { ...prev, rooms: [...prev.rooms, ...newRooms] };
    });
  };

  const deleteRoom = (roomId: string) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
    }));
  };

  const updateHotelProfile = (patch: Partial<HotelProfile>) => {
    setState((prev) => ({
      ...prev,
      hotelProfile: { ...prev.hotelProfile, ...patch },
    }));
    if (propertyId && supabase) {
      void supabase
        .from('properties')
        .update({
          name: patch.name,
          city: patch.city,
          gstin: patch.gstin,
          upi_id: patch.upiId,
          upi_name: patch.upiName,
          phone: patch.phone,
          logo_url: patch.logoDataUrl,
          check_in_time: patch.checkInTime,
          check_out_time: patch.checkOutTime,
        })
        .eq('id', propertyId);
    }
  };

  return {
    state,
    occupiedCount,
    occupancyPct,
    getEffectiveRate,
    hasBookingClash,
    createBooking,
    checkInConfirmedBooking,
    addServiceRequest,
    updateServiceStatus,
    setRoomStatus,
    toggleSmartPricing,
    addOrToggleRateOverride,
    toggleRateOverride,
    requestDiscount,
    resolveDiscount,
    settleAndCheckout,
    adjustStock,
    addMaintenanceTicket,
    resolveMaintenanceTicket,
    addLostFound,
    toggleLostFoundClaimed,
    toggleStaffAttendance,
    addRoomRange,
    deleteRoom,
    updateHotelProfile,
    resetDemo,
  };
}
