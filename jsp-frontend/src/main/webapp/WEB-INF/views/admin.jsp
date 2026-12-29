<section id="screen-admin" data-screen-view="admin" hidden>
<div data-tab-scope class="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-850">
  <div id="admin-sidebar-overlay" class="fixed inset-0 bg-slate-900/40 z-40 md:hidden transition-opacity hidden" data-action="close-sidebar"></div>
  <aside id="admin-sidebar" class="fixed inset-y-0 left-0 bg-slate-950 text-white w-64 z-50 transform md:transform-none md:opacity-100 md:sticky md:top-0 md:h-screen md:flex flex-col border-r border-slate-800 transition-transform duration-200 shrink-0 -translate-x-full md:translate-x-0">
    <div class="p-6 border-b border-slate-800 flex items-center justify-between">
      <div class="flex flex-col gap-1">
        <div class="flex items-center gap-1.5 mt-1">
          <span class="text-[10px] uppercase tracking-wider text-indigo-400 font-semibold block">Admin Console</span>
        </div>
      </div>
      <button type="button" data-action="close-sidebar" class="p-1.5 hover:bg-slate-800 rounded-lg md:hidden text-slate-400 transition" aria-label="Close menu">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 6-12 12M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="p-5 border-b border-slate-800 bg-slate-900/30">
      <div class="text-left">
        <span class="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Logged In Administrator</span>
        <span id="admin-profile-name" class="block text-sm font-bold text-white truncate max-w-[200px] mt-0.5">Hotel Admin</span>
        <span id="admin-profile-email" class="block text-xs text-indigo-300 font-medium truncate mt-0.5">admin@uitm.edu.my</span>
      </div>
    </div>
    <nav class="flex-1 p-4 space-y-1.5 overflow-y-auto" aria-label="Admin sections">
      <button type="button" data-tab="dashboard" aria-current="page" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all bg-indigo-600 text-white shadow-md shadow-indigo-600/10">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg><span>Dashboard</span>
      </button>
      <button type="button" data-tab="bookings" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900/65">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span>Manage Bookings</span>
      </button>
      <button type="button" data-tab="payments" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900/65">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><span>View Payments</span>
      </button>
      <button type="button" data-tab="shifts" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900/65">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18"/></svg><span>Duty Scheduling</span>
      </button>
      <button type="button" data-tab="staff" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900/65">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M23 11h-6"/></svg><span>Enroll Staff</span>
      </button>
      <button type="button" data-tab="leaves" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900/65">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg><span>Manage Leaves</span>
      </button>
      <button type="button" data-tab="attendance" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900/65">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/></svg><span>Staff Attendance</span>
      </button>
    </nav>
    <div class="p-4 border-t border-slate-800 bg-slate-905/30">
      <button type="button" data-action="logout" class="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-900 hover:bg-rose-950/20 text-slate-350 hover:text-rose-400 rounded-xl text-xs font-bold transition cursor-pointer border border-slate-800 hover:border-rose-900">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span>Sign Out</span>
      </button>
    </div>
  </aside>

  <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
    <header class="bg-white border-b border-slate-200 py-4 px-6 flex justify-between items-center h-16 shrink-0 shadow-sm z-30">
      <div class="flex items-center gap-3">
        <button type="button" data-action="open-sidebar" class="p-2 hover:bg-slate-100 md:hidden rounded-lg text-slate-600 -ml-1 transition" aria-label="Open menu">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        <div class="hidden md:flex p-2 bg-indigo-50 rounded-xl text-indigo-600">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>
        </div>
        <div>
          <h2 id="admin-page-title" class="text-md font-sans font-bold tracking-tight text-slate-850 leading-tight">Dashboard</h2>
          <span class="text-[10px] font-sans font-medium text-slate-400 uppercase tracking-wider block">Hotel Admin Dashboard</span>
        </div>
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div id="admin-success" class="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-xl text-emerald-800 text-sm font-semibold hidden" role="status"></div>
      <div id="admin-error" class="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-xl text-red-800 text-sm font-semibold hidden" role="alert"></div>

      <section id="admin-dashboard" data-panel="dashboard" class="space-y-4">
        <p class="text-sm font-semibold text-slate-500">Click a card for more details</p>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <button type="button" data-action="open-admin-dashboard-tab" data-target-tab="bookings" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition">
            <span class="block text-xs uppercase tracking-wider text-slate-400 font-bold">Bookings</span>
            <span id="admin-metric-active-bookings" class="text-lg font-bold text-emerald-600 block mt-1">0 active reservations</span>
            <span id="admin-dashboard-total-bookings" class="text-base font-bold text-slate-700 block mt-1">0 Total Bookings</span>
          </button>
          <button type="button" data-action="open-admin-dashboard-tab" data-target-tab="payments" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition">
            <span class="block text-xs uppercase tracking-wider text-slate-400 font-bold">Payments</span>
            <span id="admin-dashboard-total-payments" class="text-lg font-bold text-slate-700 block mt-1">0 Payments Total</span>
          </button>
          <button type="button" data-action="open-admin-dashboard-tab" data-target-tab="shifts" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition">
            <span class="block text-xs uppercase tracking-wider text-slate-400 font-bold">Staff on Duty Today</span>
            <span id="admin-dashboard-on-duty-count" class="text-lg font-bold text-slate-700 block mt-1">0 Staff Scheduled</span>
            <span id="admin-dashboard-on-duty-list" class="mt-2 block space-y-1 text-sm font-semibold text-slate-800"></span>
          </button>
          <button type="button" data-action="open-admin-dashboard-tab" data-target-tab="attendance" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition">
            <span class="block text-xs uppercase tracking-wider text-slate-400 font-bold">Attendance</span>
            <span id="admin-dashboard-attendance-count" class="text-lg font-bold text-emerald-600 block mt-1">0 Clocked In</span>
            <span id="admin-dashboard-attendance-list" class="mt-2 block space-y-1 text-sm font-semibold text-slate-800"></span>
          </button>
          <button type="button" data-action="open-admin-dashboard-tab" data-target-tab="staff" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition">
            <span class="block text-xs uppercase tracking-wider text-slate-400 font-bold">Enrolled Staff</span>
            <span id="admin-metric-staff" class="text-lg font-bold text-slate-700 block mt-1">0 Contract Staff</span>
          </button>
          <button type="button" data-action="open-admin-dashboard-tab" data-target-tab="leaves" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition">
            <span class="block text-xs uppercase tracking-wider text-slate-400 font-bold">Leaves Waiting</span>
            <span id="admin-metric-leaves" class="text-lg font-bold text-rose-600 block mt-1">0 requests</span>
            <span id="admin-dashboard-leaves-list" class="mt-2 block space-y-1 text-sm font-semibold text-slate-800"></span>
          </button>
        </div>
      </section>

      <section id="admin-bookings" data-panel="bookings" class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hidden">
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h3 class="font-sans text-lg font-bold text-slate-800 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> Hotel UiTM Reservations List
          </h3>
          <div class="relative w-full sm:w-72">
            <input id="admin-booking-search" name="bookingSearch" type="search" data-search="bookings" placeholder="Search bookings..." class="w-full px-3.5 py-2 pl-9 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium text-slate-800 placeholder-slate-400 bg-white shadow-sm">
            <svg class="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          </div>
        </div>
        <div id="admin-bookings-empty" class="p-12 text-center text-slate-400 text-xs">No customer bookings submitted in the system database.</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <th class="py-3 px-4">Booking ID</th><th class="py-3 px-4">Customer Details</th><th class="py-3 px-4">Booking Type</th><th class="py-3 px-4 text-right">Booking Rate</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Actions</th>
            </tr></thead>
            <tbody id="admin-booking-list"></tbody>
          </table>
        </div>
      </section>

      <template id="admin-booking-edit-template">
        <tr class="bg-slate-50">
          <td colspan="6" class="py-3 px-4">
            <div class="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
              <div class="grid gap-3 md:grid-cols-2">
                <label class="text-xs font-semibold uppercase text-slate-500">New check-in date
                  <input type="date" name="bookDate" class="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm">
                </label>
                <label class="text-xs font-semibold uppercase text-slate-500">New check-out date
                  <input type="date" name="checkOutDate" class="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm">
                </label>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" data-action="save-booking-dates" class="px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700">Save changes</button>
                <button type="button" data-action="cancel-booking-edit" class="px-3 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-medium hover:bg-slate-200">Cancel edit</button>
              </div>
            </div>
          </td>
        </tr>
      </template>
      <template id="admin-booking-row-actions-template">
        <button type="button" data-action="edit-booking" class="px-2.5 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium hover:bg-slate-200 cursor-pointer">Edit</button>
        <button type="button" data-action="request-cancel-booking" title="Cancel booking" class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-xs font-medium cursor-pointer transition">Cancel</button>
      </template>
      <template id="admin-booking-cancel-template">
        <div class="inline-flex items-center gap-1 bg-rose-50 px-2 py-1 rounded border border-rose-100">
          <span class="text-[10px] text-rose-700 font-bold">Are you sure?</span>
          <button type="button" data-action="confirm-cancel-booking" class="px-1.5 py-0.5 bg-rose-600 text-white rounded text-[10px] font-bold hover:bg-rose-700">Yes</button>
          <button type="button" data-action="dismiss-cancel-booking" class="px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px] font-bold hover:bg-slate-300">No</button>
        </div>
      </template>

      <section id="admin-payments" data-panel="payments" class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-8 hidden">
        <div>
          <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 class="font-sans text-lg font-bold text-slate-800 flex items-center gap-2">
              <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg> Guest Invoice Payments List
            </h3>
            <div class="relative w-full sm:w-72">
              <input id="admin-payment-search" name="paymentSearch" type="search" data-search="payments" placeholder="Search payments &amp; invoices..." class="w-full px-3.5 py-2 pl-9 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium text-slate-800 placeholder-slate-400 bg-white shadow-sm">
              <svg class="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </div>
          </div>
          <div id="admin-payments-empty" class="p-12 text-center text-slate-400 text-xs">No payments submitted for active reservations.</div>
          <div class="space-y-4">
            <div class="text-[11px] text-slate-500 font-medium flex items-center gap-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span>Hint: Click on any transaction row to view detailed transaction info and approve/reject pending payments.</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
                  <th class="py-3 px-4">Payment ID</th><th class="py-3 px-4">Booking ID</th><th class="py-3 px-4">Customer Name</th><th class="py-3 px-4">Description</th><th class="py-3 px-4">Transaction Date</th><th class="py-3 px-4">Transaction Method</th><th class="py-3 px-4 text-center">Status</th>
                </tr></thead>
                <tbody id="admin-payment-list"></tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="admin-invoices" class="border-t border-slate-100 pt-8">
          <h3 class="font-sans text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg> Active Generated Billing Invoices
          </h3>
          <div id="admin-invoices-empty" class="p-12 text-center text-slate-400 text-xs">No billing invoices have been generated yet.</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
                <th class="py-3 px-4">Invoice ID</th><th class="py-3 px-4">Booking ID</th><th class="py-3 px-4">Transaction Date</th><th class="py-3 px-4">Description</th><th class="py-3 px-4">Payment Method</th>
              </tr></thead>
              <tbody id="admin-invoice-list"></tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="admin-shifts" data-panel="shifts" class="grid grid-cols-1 lg:grid-cols-3 gap-8 hidden">
        <div class="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm self-start">
          <h3 class="font-sans text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg> Assign Staff Shift
          </h3>
          <form id="admin-shift-form" data-action="assign-shift" class="space-y-4">
            <div>
              <label for="admin-shift-staff" class="block text-xs font-bold uppercase text-slate-500 mb-2">Select Contract Staff</label>
              <select id="admin-shift-staff" name="staffID" required class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"></select>
            </div>
            <div>
              <label for="admin-shift-date" class="block text-xs font-bold uppercase text-slate-500 mb-2">Target Date</label>
              <input id="admin-shift-date" name="date" type="date" required class="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="admin-shift-type" class="block text-xs font-bold uppercase text-slate-500 mb-2">Shift Type</label>
                <select id="admin-shift-type" name="shiftType" class="w-full px-2 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs">
                  <option value="Morning Shift">Morning</option><option value="Evening Shift">Evening</option><option value="Night Shift">Night</option>
                </select>
              </div>
              <div>
                <label for="admin-shift-time" class="block text-xs font-bold uppercase text-slate-500 mb-2">Shift Time Range</label>
                <input id="admin-shift-time" name="shiftTime" type="text" value="08:00 - 16:00" readonly class="w-full px-2 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs font-mono font-bold text-slate-600 cursor-not-allowed">
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label for="admin-shift-start" class="block text-xs font-bold uppercase text-slate-500 mb-2">Start Shift</label><input id="admin-shift-start" name="startShift" type="time" value="08:00" class="w-full px-2 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono font-bold"></div>
              <div><label for="admin-shift-end" class="block text-xs font-bold uppercase text-slate-500 mb-2">End Shift</label><input id="admin-shift-end" name="endShift" type="time" value="16:00" class="w-full px-2 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono font-bold"></div>
            </div>
            <button type="submit" class="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 cursor-pointer shadow transition">Assign Shift</button>
          </form>
        </div>
        <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 class="font-sans text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18"/></svg> Active Shifts
          </h3>
          <div id="admin-schedules-empty" class="p-12 text-center text-slate-400 text-xs">No shift schedules registered. Add one immediately on the form!</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
                <th class="py-2 px-4">Shift ID</th><th class="py-2 px-4">Date</th><th class="py-2 px-4">Staff Name</th><th class="py-2 px-4">Shift Type</th><th class="py-2 px-4">Working Hours</th><th class="py-2 px-4 text-right">Actions</th>
              </tr></thead>
              <tbody id="admin-schedules"></tbody>
            </table>
          </div>
        </div>
      </section>

      <template id="admin-schedule-edit-template">
        <button type="button" data-action="edit-schedule" title="Edit shift" class="p-1 text-slate-400 hover:text-indigo-600 transition cursor-pointer">Edit</button>
        <button type="button" data-action="delete-schedule" title="Delete shift" class="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer">Delete</button>
        <select name="shiftType" class="px-2 py-1 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white">
          <option value="Morning Shift">Morning Shift</option><option value="Evening Shift">Evening Shift</option><option value="Night Shift">Night Shift</option>
        </select>
        <button type="button" data-action="update-schedule" class="px-2 py-1 bg-emerald-600 text-white rounded text-xs font-semibold hover:bg-emerald-700 cursor-pointer">Save</button>
        <button type="button" data-action="cancel-schedule-edit" class="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium hover:bg-slate-200 cursor-pointer">Cancel</button>
      </template>

      <section id="admin-staff" data-panel="staff" class="grid grid-cols-1 lg:grid-cols-3 gap-8 hidden">
        <div class="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm self-start">
          <h3 id="admin-staff-form-title" class="font-sans text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg> Enroll New Staff
          </h3>
          <form id="admin-staff-form" data-action="create-staff" class="space-y-4">
            <input id="admin-editing-staff-id" type="hidden" name="staffID">
            <div>
              <label for="admin-staff-name" class="block text-xs font-bold uppercase text-slate-500 mb-2">Staff Full Name</label>
              <input id="admin-staff-name" name="staffName" type="text" required placeholder="e.g. Demo Staff" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm animate-none">
            </div>
            <div>
              <label for="admin-staff-position" class="block text-xs font-bold uppercase text-slate-500 mb-2">Position</label>
              <select id="admin-staff-position" name="staffPosition" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm animate-none">
                <option value="Front Desk Representative">Front Desk Representative</option><option value="Event Coordinator Officer">Event Coordinator Officer</option><option value="Executive Room Steward">Executive Room Steward</option><option value="Sous Chef Officer">Sous Chef Officer</option>
              </select>
            </div>
            <div id="admin-staff-login-fields">
              <div class="border-t border-slate-100 my-4 pt-4"></div>
              <div class="mb-4">
                <label for="admin-staff-username" class="block text-xs font-bold uppercase text-slate-500 mb-2">Username</label>
                <input id="admin-staff-username" name="userName" type="text" required placeholder="e.g. ahmad_front" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm animate-none">
              </div>
              <div>
                <label for="admin-staff-password" class="block text-xs font-bold uppercase text-slate-500 mb-2">Password</label>
                <input id="admin-staff-password" name="password" type="password" required placeholder="Assign secure passcode" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
              </div>
            </div>
            <div class="flex gap-2">
              <button id="admin-staff-submit" type="submit" data-action="create-staff" class="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer shadow">Enroll</button>
              <button id="admin-staff-update" type="button" data-action="update-staff" class="flex-1 py-2.5 bg-emerald-700 text-white rounded-xl text-xs font-semibold hover:bg-emerald-600 transition cursor-pointer hidden">Update Details</button>
              <button id="admin-staff-cancel-edit" type="button" data-action="cancel-staff-edit" class="px-3.5 py-2.5 bg-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-300 transition cursor-pointer hidden">Cancel</button>
            </div>
          </form>
        </div>
        <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 class="font-sans text-lg font-bold text-slate-800 flex items-center gap-2">
              <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M23 11h-6"/></svg> Active Contract Staff
            </h3>
            <div class="relative max-w-xs w-full">
              <input id="admin-staff-search" name="staffSearch" type="search" data-search="staff" placeholder="Search staff by name or position..." class="w-full px-3.5 py-2 pl-9 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium text-slate-800 placeholder-slate-400 bg-white shadow-sm">
              <svg class="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </div>
          </div>
          <div id="admin-staff-empty" class="p-12 text-center text-slate-400 text-xs">No contract staff members enrolled in the database.</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
                <th class="py-2.5 px-4">Staff ID</th><th class="py-2.5 px-4">Name</th><th class="py-2.5 px-4">Position</th><th class="py-2.5 px-4">Username</th><th class="py-2.5 px-4">Password</th><th class="py-2.5 px-4 text-right">Actions</th>
              </tr></thead>
              <tbody id="admin-staff-list"></tbody>
            </table>
          </div>
        </div>
      </section>

      <template id="admin-staff-row-actions-template">
        <button type="button" data-action="edit-staff" title="Edit credentials" class="p-1 text-slate-400 hover:text-indigo-600 transition inline-block cursor-pointer">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/></svg>
        </button>
        <button type="button" data-action="revoke-staff" data-confirm="Are you sure you want to revoke this staff member's contract enrollment? All associated logins will be disabled." title="Revoke enrollment" class="p-1 text-slate-400 hover:text-rose-600 transition inline-block cursor-pointer">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg>
        </button>
      </template>

      <section id="admin-leaves" data-panel="leaves" class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hidden">
        <h3 class="font-sans text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg> Contract Staff Leave Notifications
        </h3>
        <div id="admin-leaves-empty" class="p-12 text-center text-slate-400 text-xs">No leave applications filed as of today.</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
              <th class="py-3 px-4">Leave ID</th><th class="py-3 px-4">Staff Member</th><th class="py-3 px-4">Date</th><th class="py-3 px-4">Reason details</th><th class="py-3 px-4 text-center">Duration</th><th class="py-3 px-4">Attachment</th><th class="py-3 px-4">Status</th><th class="py-3 px-4 text-right">Actions</th>
            </tr></thead>
            <tbody id="admin-leave-list"></tbody>
          </table>
        </div>
      </section>

      <template id="admin-leave-actions-template">
        <button type="button" data-action="show-attachment" class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded text-[11px] transition cursor-pointer">View Document</button>
        <button type="button" data-action="approve-leave" class="px-2.5 py-1 bg-emerald-700 text-white rounded font-medium cursor-pointer">Approve</button>
        <button type="button" data-action="reject-leave" class="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded font-medium cursor-pointer">Reject</button>
      </template>
      <template id="admin-payment-row-template">
        <tr data-action="open-payment-detail" class="border-b border-slate-50 text-slate-600 hover:bg-slate-50 cursor-pointer transition duration-150" title="Click to view full details / manage payment status"></tr>
      </template>
      <template id="admin-attendance-row-actions-template">
        <button type="button" data-action="show-selfie" class="group relative flex items-center gap-2 cursor-pointer focus:outline-none">
          <span class="text-[11px] font-bold text-indigo-600 group-hover:underline">View</span>
        </button>
      </template>

      <section id="admin-attendance" data-panel="attendance" class="grid grid-cols-1 lg:grid-cols-3 gap-8 hidden">
        <div class="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm self-start">
          <h3 class="font-sans text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg> Manual attendance
          </h3>
          <p class="text-[11px] text-slate-400 mb-4 leading-relaxed">Use this to manually log leaves or shifts into the system records.</p>
          <form id="admin-manual-attendance-form" data-action="save-manual-attendance" class="space-y-4">
            <div><label for="admin-attendance-staff" class="block text-xs font-bold uppercase text-slate-500 mb-2">Select Staff member</label><select id="admin-attendance-staff" name="staffID" required class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"></select></div>
            <div><label for="admin-attendance-date" class="block text-xs font-bold uppercase text-slate-500 mb-2">Work Date</label><input id="admin-attendance-date" name="attendDate" type="date" required class="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 text-xs"></div>
            <div class="grid grid-cols-2 gap-3">
              <div><label for="admin-attendance-clock-in" class="block text-xs font-bold uppercase text-slate-500 mb-2">Clock In (Optional)</label><input id="admin-attendance-clock-in" name="checkInTime" type="text" placeholder="e.g. 08:00" class="w-full px-2 py-2 border border-slate-200 rounded-xl focus:outline-none text-xs text-center focus:ring-2 focus:ring-indigo-500"></div>
              <div><label for="admin-attendance-clock-out" class="block text-xs font-bold uppercase text-slate-500 mb-2">Clock Out (Optional)</label><input id="admin-attendance-clock-out" name="checkInOut" type="text" placeholder="e.g. 16:00" class="w-full px-2 py-2 border border-slate-200 rounded-xl focus:outline-none text-xs text-center focus:ring-2 focus:ring-indigo-500"></div>
            </div>
            <div>
              <label for="admin-attendance-status" class="block text-xs font-bold uppercase text-slate-500 mb-2">Status</label>
              <select id="admin-attendance-status" name="attendStatus" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs">
                <option value="present">Present (In-House Operating)</option><option value="absent">Absent (Excused or Illnesses)</option>
              </select>
            </div>
            <div id="admin-absent-reason-field" class="hidden">
              <label for="admin-absent-reason" class="block text-xs font-bold uppercase text-slate-500 mb-2">Excuse / Absent Reason</label>
              <input id="admin-absent-reason" name="absentReason" type="text" placeholder="e.g. Sick Leave / Overtime adjusted" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-xs">
            </div>
            <button type="submit" class="w-full py-2.5 bg-indigo-600 hover:bg-slate-805 text-white rounded-xl text-xs font-semibold cursor-pointer transition shadow">Save Manual attendance</button>
          </form>
        </div>
        <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 class="font-sans text-lg font-bold text-slate-800 flex items-center gap-2">
              <svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/></svg> Attendance Log
            </h3>
            <div class="relative max-w-xs w-full">
              <input id="admin-attendance-search" name="attendanceSearch" type="search" data-search="attendance" placeholder="Search by Staff ID, Name..." class="w-full px-3.5 py-2 pl-9 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium text-slate-800 placeholder-slate-400 bg-white shadow-sm">
              <svg class="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </div>
          </div>
          <div id="admin-attendance-empty" class="p-12 text-center text-slate-400 text-xs font-sans">No attendance log file. Ensure staff can clock-in!</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead><tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
                <th class="py-2 px-4">Attendance ID</th><th class="py-2 px-4">Staff ID</th><th class="py-2 px-4">Date</th><th class="py-2 px-4">Staff Name</th><th class="py-2 px-4">Clock-In</th><th class="py-2 px-4">Clock-Out</th><th class="py-2 px-4">Selfie Verification</th><th class="py-2 px-4">Status</th><th class="py-2 px-4 text-right">Actions</th><th class="py-2.5 px-4">Note</th>
              </tr></thead>
              <tbody id="admin-attendance-list"></tbody>
            </table>
          </div>
        </div>
      </section>

      <template id="admin-attendance-edit-template">
        <button type="button" data-action="edit-attendance" title="Edit status" class="p-1 text-slate-400 hover:text-indigo-600 transition inline-block cursor-pointer">Edit</button>
        <select name="attendStatus" class="px-2 py-1 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white">
          <option value="present">present</option><option value="absent">absent</option>
        </select>
        <button type="button" data-action="update-attendance" class="px-2 py-1 bg-emerald-600 text-white rounded text-xs font-semibold hover:bg-emerald-700 cursor-pointer">Save</button>
        <button type="button" data-action="cancel-attendance-edit" class="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium hover:bg-slate-200 cursor-pointer">Cancel</button>
      </template>
    </main>
  </div>

  <div id="admin-selfie-lightbox" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 hidden" role="dialog" aria-modal="true" aria-labelledby="admin-selfie-title">
    <div class="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-md w-full border border-slate-100 animate-in fade-in zoom-in duration-200">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h4 id="admin-selfie-title" class="font-sans font-bold text-slate-800 text-sm flex items-center gap-2"><svg class="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h-4l-2 3H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-4z"/><circle cx="12" cy="13" r="3"/></svg> Clock-in Verification Selfie</h4>
        <button type="button" data-action="close-selfie-lightbox" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer" aria-label="Close"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
      </div>
      <div class="p-6 flex flex-col items-center justify-center bg-slate-950">
        <div class="w-full aspect-video rounded-xl overflow-hidden border border-slate-800 shadow-inner"><img id="admin-selfie-image" src="" alt="Clock-in Selfie Proof" class="w-full h-full object-cover" referrerpolicy="no-referrer"></div>
      </div>
      <div class="p-4 border-t border-slate-100 flex justify-end bg-slate-50"><button type="button" data-action="close-selfie-lightbox" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition shadow cursor-pointer">Close Preview</button></div>
    </div>
  </div>

  <div id="admin-attachment-lightbox" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 hidden" role="dialog" aria-modal="true" aria-labelledby="admin-attachment-title">
    <div class="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-lg w-full border border-slate-100 animate-in fade-in zoom-in duration-200">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h4 id="admin-attachment-title" class="font-sans font-bold text-slate-800 text-sm flex items-center gap-2"><svg class="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21 11.5-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/></svg> Leave Application Attachment</h4>
        <button type="button" data-action="close-attachment-lightbox" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer" aria-label="Close"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
      </div>
      <div id="admin-attachment-preview" class="p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[300px]"></div>
      <div class="p-4 border-t border-slate-100 flex justify-end bg-slate-50"><button type="button" data-action="close-attachment-lightbox" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs transition cursor-pointer">Close Preview</button></div>
    </div>
  </div>

  <div id="admin-payment-detail-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 hidden" role="dialog" aria-modal="true" aria-labelledby="admin-payment-detail-title">
    <div class="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-md w-full border border-slate-100 animate-in fade-in zoom-in duration-200">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h4 id="admin-payment-detail-title" class="font-sans font-bold text-slate-800 text-sm flex items-center gap-2"><svg class="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg> Transaction Detail</h4>
        <button type="button" data-action="close-payment-detail" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer" aria-label="Close"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
      </div>
      <div id="admin-payment-detail-content" class="p-6 space-y-4">
        <div class="space-y-2.5 text-xs">
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Payment ID:</span><span id="admin-payment-detail-id" class="font-mono font-bold text-slate-800"></span></div>
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Booking ID:</span><span id="admin-payment-detail-booking" class="font-mono text-indigo-600 font-semibold"></span></div>
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Customer Name:</span><span id="admin-payment-detail-customer" class="font-semibold text-slate-800"></span></div>
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Description:</span><span id="admin-payment-detail-description" class="font-medium text-slate-800">N/A</span></div>
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Rate:</span><span id="admin-payment-detail-rate" class="font-bold text-slate-800"></span></div>
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Transaction Date:</span><span id="admin-payment-detail-date" class="font-semibold text-slate-700"></span></div>
          <div class="flex justify-between border-b border-slate-50 pb-1.5"><span class="text-slate-500 font-bold">Payment Method:</span><span id="admin-payment-detail-method" class="font-semibold text-slate-800"></span></div>
          <div id="admin-payment-detail-remarks-host" class="hidden"><span class="text-slate-500 font-bold">Remarks:</span><p id="admin-payment-detail-remarks" class="p-2 bg-slate-50 text-slate-700 text-[11px] leading-relaxed rounded-lg font-medium border border-slate-100"></p></div>
          <div class="flex justify-between items-center pt-3 border-t border-slate-100"><span class="text-slate-500 font-bold">Current Status:</span><span id="admin-payment-detail-status" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold"></span></div>
        </div>
      </div>
      <div class="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50 gap-3">
        <div id="admin-payment-detail-actions" class="flex items-center gap-2 w-full">
          <button type="button" data-action="approve-payment" class="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-xs cursor-pointer text-center">Approve</button>
          <button type="button" data-action="reject-payment" data-prompt="Enter payment rejection &amp; booking cancellation reason:" data-required-message="A cancellation reason is required to reject the payment." class="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-xs cursor-pointer text-center">Reject</button>
        </div>
        <button type="button" data-action="close-payment-detail" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs transition cursor-pointer shrink-0">Close</button>
      </div>
    </div>
  </div>
</div>

</section>
