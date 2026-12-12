export type RoomCategory = 'Standard' | 'Deluxe' | 'Suite';
export type RoomStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance';
export type UserRole = 'owner' | 'reception' | 'housekeeping' | 'room_service';
export type Language = 'en' | 'hi';

export interface Room {
  id: string;
  number: string;
  floor: number;
  category: RoomCategory;
  baseRate: number;
  status: RoomStatus;
  currentBookingId?: string;
  wifiPassword: string;
  notes?: string;
}

export interface GuestProfile {
  phone: string;
  name: string;
  idType: 'Aadhaar' | 'Passport' | 'Driving Licence' | 'Voter ID';
  idNumber: string;
  city: string;
  visits: number;
}

export interface FolioItem {
  id: string;
  label: string;
  category: 'room' | 'service' | 'extra';
  amount: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  roomId: string;
  roomNumber: string;
  roomCategory: RoomCategory;
  guestName: string;
  guestPhone: string;
  idType: GuestProfile['idType'];
  idNumber: string;
  idPhotoUploaded: boolean;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  source: 'qr_link' | 'walk_in' | 'pre_checkin';
  status: 'confirmed' | 'checked_in' | 'checked_out';
  advancePaid: number;
  discountRequested: number;
  discountApproved: boolean;
  discountStatus: 'none' | 'pending' | 'approved' | 'rejected';
  folio: FolioItem[];
  paymentMode?: 'UPI' | 'Cash' | 'Card';
  paidAmount: number;
}

export type ServiceStatus = 'new' | 'on_the_way' | 'done';

export interface ServiceRequest {
  id: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  item: string;
  price: number;
  quantity: number;
  status: ServiceStatus;
  createdAt: string;
  billed: boolean;
}

export interface RateOverride {
  id: string;
  label: string;
  dateRange: string;
  category: RoomCategory;
  rate: number;
  active: boolean;
}

export interface MaintenanceTicket {
  id: string;
  roomNumber: string;
  issue: string;
  priority: 'High' | 'Medium' | 'Low';
  cost: number;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface StockItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  minThreshold: number;
}

export interface LostFoundItem {
  id: string;
  roomNumber: string;
  item: string;
  foundBy: string;
  date: string;
  claimed: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Reception' | 'Housekeeping' | 'Room Service' | 'Manager';
  shift: 'Morning' | 'Evening' | 'Night';
  monthlySalary: number;
  daysPresent: number;
  totalDays: number;
  advanceTaken: number;
  todayStatus: 'P' | 'A';
}

export interface HotelProfile {
  name: string;
  city: string;
  gstin: string;
  upiId: string;
  upiName: string;
  phone: string;
  logoDataUrl: string;
  checkInTime: string;
  checkOutTime: string;
}

export type ActiveTab =
  | 'board'
  | 'bookings'
  | 'bills'
  | 'service'
  | 'groups'
  | 'approvals'
  | 'cash'
  | 'housekeeping'
  | 'maintenance'
  | 'lost_found'
  | 'stock'
  | 'overview'
  | 'reports'
  | 'register'
  | 'feedback'
  | 'rooms'
  | 'rates'
  | 'menu'
  | 'channels'
  | 'qr_codes'
  | 'staff'
  | 'hr'
  | 'payments'
  | 'branches'
  | 'settings'
  | 'subscribe';
