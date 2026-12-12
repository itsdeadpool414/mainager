import { useEffect, useState } from 'react';
import { ActiveTab, Language, UserRole } from './types/pms';
import { usePmsStore } from './store/usePmsStore';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { AuthScreen } from './components/AuthScreen';
import { BusinessVertical, LandingPage } from './components/LandingPage';
import { RestaurantDashboard } from './components/RestaurantDashboard';
import { BilliardDashboard } from './components/BilliardDashboard';
import { GymDashboard } from './components/GymDashboard';
import { SidebarLayout } from './components/SidebarLayout';
import { RoomsBoardModule } from './components/RoomsBoardModule';
import { RoomsSetupModule } from './components/RoomsSetupModule';
import { BookingModule } from './components/BookingModule';
import { CheckInModule } from './components/CheckInModule';
import { RoomQrModule } from './components/RoomQrModule';
import { RoomServiceModule } from './components/RoomServiceModule';
import { HousekeepingModule } from './components/HousekeepingModule';
import { BillingModule } from './components/BillingModule';
import { OwnerControlModule } from './components/OwnerControlModule';
import { StaffModule } from './components/StaffModule';
import {
  AllPropertiesView,
  BranchesView,
  CashDrawerView,
  FeedbackView,
  GroupBookingsView,
  MenuView,
  OtaSyncView,
  PaymentsConfigView,
  SettingsView,
  SubscriptionView,
} from './components/ExtraDashboardViews';

export function App() {
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [demoBypass, setDemoBypass] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user.id);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id);
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const store = usePmsStore(userId);
  const [showLanding, setShowLanding] = useState(true);
  const [vertical, setVertical] = useState<BusinessVertical>('hotel');
  const [activeTab, setActiveTab] = useState<ActiveTab>('board');
  const [lang, setLang] = useState<Language>('en');
  const [role, setRole] = useState<UserRole>('owner');
  const [quickRoomId, setQuickRoomId] = useState<string | undefined>(undefined);
  const [selectedBookingId, setSelectedBookingId] = useState<string | undefined>(undefined);

  if (showLanding) {
    return (
      <LandingPage
        hotelProfile={store.state.hotelProfile}
        onEnterDashboard={(v) => {
          setVertical(v);
          setShowLanding(false);
        }}
      />
    );
  }

  if (vertical === 'restaurant') {
    return (
      <RestaurantDashboard
        onGoHome={() => setShowLanding(true)}
        onSwitchVertical={(v) => setVertical(v)}
      />
    );
  }

  if (vertical === 'billiard') {
    return (
      <BilliardDashboard
        onGoHome={() => setShowLanding(true)}
        onSwitchVertical={(v) => setVertical(v)}
      />
    );
  }

  if (vertical === 'gym') {
    return (
      <GymDashboard
        onGoHome={() => setShowLanding(true)}
        onSwitchVertical={(v) => setVertical(v)}
      />
    );
  }

  if (isSupabaseConfigured && !userId && !demoBypass) {
    return <AuthScreen onContinueDemo={() => setDemoBypass(true)} />;
  }

  const pendingServices = store.state.services.filter((s) => s.status !== 'done').length;
  const cleaningCount = store.state.rooms.filter((r) => r.status === 'cleaning').length;
  const pendingDiscounts = store.state.bookings.filter((b) => b.discountStatus === 'pending').length;

  return (
    <SidebarLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      lang={lang}
      onChangeLang={setLang}
      role={role}
      hotelProfile={store.state.hotelProfile}
      onResetDemo={store.resetDemo}
      onGoHome={() => setShowLanding(true)}
      onSignOut={() => {
        setDemoBypass(false);
        setUserId(undefined);
        if (!isSupabaseConfigured) {
          setShowLanding(true);
        }
      }}
      badges={{
        services: pendingServices,
        cleaning: cleaningCount,
        approvals: pendingDiscounts,
      }}
    >
      {(activeTab === 'board' || activeTab === 'rates') && (
        <RoomsBoardModule
          rooms={store.state.rooms}
          bookings={store.state.bookings}
          occupancyPct={store.occupancyPct}
          occupiedCount={store.occupiedCount}
          smartPricingEnabled={store.state.smartPricingEnabled}
          rateOverrides={store.state.rateOverrides}
          getEffectiveRate={store.getEffectiveRate}
          onToggleSmartPricing={store.toggleSmartPricing}
          onToggleRateOverride={store.toggleRateOverride}
          onAddRateOverride={store.addOrToggleRateOverride}
          onSetRoomStatus={store.setRoomStatus}
          onQuickCheckIn={(roomId) => {
            setQuickRoomId(roomId);
            setActiveTab('bookings');
          }}
          onOpenBilling={(bookingId) => {
            setSelectedBookingId(bookingId);
            setActiveTab('bills');
          }}
        />
      )}

      {activeTab === 'rooms' && (
        <RoomsSetupModule
          rooms={store.state.rooms}
          onAddRoomRange={store.addRoomRange}
          onDeleteRoom={store.deleteRoom}
        />
      )}

      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <CheckInModule
            rooms={store.state.rooms}
            guests={store.state.guests}
            bookings={store.state.bookings}
            initialRoomId={quickRoomId}
            onCreateBooking={store.createBooking}
            onCheckInConfirmed={store.checkInConfirmedBooking}
          />
          <BookingModule
            rooms={store.state.rooms}
            hotelProfile={store.state.hotelProfile}
            getEffectiveRate={store.getEffectiveRate}
            hasBookingClash={store.hasBookingClash}
            onCreateBooking={store.createBooking}
          />
        </div>
      )}

      {activeTab === 'bills' && (
        <BillingModule
          bookings={store.state.bookings}
          hotelProfile={store.state.hotelProfile}
          selectedBookingId={selectedBookingId}
          role={role}
          onRequestDiscount={store.requestDiscount}
          onSettleAndCheckout={store.settleAndCheckout}
        />
      )}

      {activeTab === 'service' && (
        <RoomServiceModule
          services={store.state.services}
          onUpdateStatus={store.updateServiceStatus}
        />
      )}

      {activeTab === 'qr_codes' && (
        <div className="space-y-6">
          <RoomQrModule
            rooms={store.state.rooms}
            bookings={store.state.bookings}
            onOrderService={store.addServiceRequest}
          />
          <BookingModule
            rooms={store.state.rooms}
            hotelProfile={store.state.hotelProfile}
            getEffectiveRate={store.getEffectiveRate}
            hasBookingClash={store.hasBookingClash}
            onCreateBooking={store.createBooking}
          />
        </div>
      )}

      {(activeTab === 'housekeeping' ||
        activeTab === 'maintenance' ||
        activeTab === 'lost_found' ||
        activeTab === 'stock') && (
        <HousekeepingModule
          rooms={store.state.rooms}
          maintenance={store.state.maintenance}
          stock={store.state.stock}
          lostFound={store.state.lostFound}
          onSetRoomStatus={store.setRoomStatus}
          onAdjustStock={store.adjustStock}
          onAddMaintenance={store.addMaintenanceTicket}
          onResolveMaintenance={store.resolveMaintenanceTicket}
          onAddLostFound={store.addLostFound}
          onToggleLostFound={store.toggleLostFoundClaimed}
        />
      )}

      {(activeTab === 'approvals' || activeTab === 'reports' || activeTab === 'register') && (
        <OwnerControlModule
          bookings={store.state.bookings}
          occupiedCount={store.occupiedCount}
          totalRooms={store.state.rooms.length}
          occupancyPct={store.occupancyPct}
          todayIncome={store.state.todayIncomeBase}
          monthIncome={store.state.monthIncomeBase}
          gstCollected={store.state.gstCollectedBase}
          dueAmount={store.state.dueBase}
          currentRole={role}
          onChangeRole={setRole}
          onResolveDiscount={store.resolveDiscount}
        />
      )}

      {(activeTab === 'staff' || activeTab === 'hr') && (
        <StaffModule
          staff={store.state.staff}
          onToggleAttendance={store.toggleStaffAttendance}
        />
      )}

      {activeTab === 'groups' && <GroupBookingsView />}
      {activeTab === 'cash' && <CashDrawerView />}
      {activeTab === 'overview' && (
        <AllPropertiesView
          occupiedCount={store.occupiedCount}
          totalRooms={store.state.rooms.length}
          occupancyPct={store.occupancyPct}
          todayIncome={store.state.todayIncomeBase}
          monthIncome={store.state.monthIncomeBase}
        />
      )}
      {activeTab === 'feedback' && <FeedbackView />}
      {activeTab === 'menu' && <MenuView />}
      {activeTab === 'channels' && <OtaSyncView />}
      {activeTab === 'payments' && (
        <PaymentsConfigView
          hotelProfile={store.state.hotelProfile}
          onUpdateProfile={store.updateHotelProfile}
        />
      )}
      {activeTab === 'branches' && <BranchesView />}
      {activeTab === 'settings' && (
        <SettingsView
          hotelProfile={store.state.hotelProfile}
          onUpdateProfile={store.updateHotelProfile}
        />
      )}
      {activeTab === 'subscribe' && <SubscriptionView />}
    </SidebarLayout>
  );
}

export default App;
