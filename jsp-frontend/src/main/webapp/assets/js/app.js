(() => {
  const app = document.getElementById('book2me-app');
  if (!app) return;

  const contextPath = app.dataset.contextPath || '';
  const screenViews = [...app.querySelectorAll('[data-screen-view]')];
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const readStored = (key) => {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); }
    catch (error) {
      localStorage.removeItem(key);
      return null;
    }
  };
  let user = readStored('hotel_uitm_user');
  let profile = readStored('hotel_uitm_profile');
  let suggestedRole = null;
  let activeScreen = 'landing';
  let staffClockTimer = null;
  let staffSchedules = [];
  let staffAttendance = [];
  let staffLeaves = [];
  let adminData = { bookings: [], payments: [], invoices: [], schedules: [], staff: [], leaves: [], attendance: [] };
  let selectedPayment = null;
  let editingBookingId = null;
  let cancellingBookingId = null;
  let editingScheduleId = null;
  let editingAttendanceId = null;
  let editingStaffId = null;
  let customerAssets = { rooms: [], halls: [] };
  let customerBookings = [];
  let customerPayments = [];
  let customerInvoices = [];
  let customerFeedbacks = [];
  let customerAvailable = [];
  let customerAvailabilitySearched = false;
  let customerSelectedItem = null;
  let customerSelectedBooking = null;
  let customerSelectedPayment = null;
  let customerHoldSeconds = 300;
  let customerHoldTimer = null;
  let customerHoldActive = false;
  const staffCalendarMonths = { schedule: new Date(), attendance: new Date() };
  const navigate = (screen) => {
    if (!['landing', 'auth', 'customer', 'staff', 'admin'].includes(screen)) screen = 'landing';
    const previousScreen = activeScreen;
    if (screen === 'auth' && user && profile
        && ['customer', 'staff', 'admin'].includes(user.userRole)) {
      screen = user.userRole;
    }
    if (['customer', 'staff', 'admin'].includes(screen)
        && (!user || !profile || user.userRole !== screen)) {
      screen = user && profile ? user.userRole : 'auth';
    }
    activeScreen = screen;
    app.dataset.screen = screen;
    screenViews.forEach((view) => {
      const visible = view.dataset.screenView === screen;
      view.hidden = !visible;
      view.classList.toggle('hidden', !visible);
    });

    if (screen === 'auth') {
      if (previousScreen !== 'auth') {
        document.getElementById('login-form')?.reset();
        document.getElementById('register-form')?.reset();
        const prefillName = localStorage.getItem('book2me-prefill-username');
        const loginName = document.querySelector('#login-form [name="userName"]');
        if (prefillName && loginName) {
          loginName.value = prefillName;
          localStorage.removeItem('book2me-prefill-username');
        }
      }
      setAuthMode('login');
      if (suggestedRole) applyRoleSuggestion(suggestedRole);
    } else if (screen === 'landing') {
      suggestedRole = null;
      loadPublicFeedback();
    } else if (screen === 'customer' && profile?.custID) {
      document.querySelectorAll('[data-profile-name]').forEach((node) => { node.textContent = profile.custName || ''; });
      document.querySelectorAll('[data-profile-id]').forEach((node) => { node.textContent = profile.custID || ''; });
      updateCustomerBookingType();
      setFeedbackRating(5);
      setCustomerProfileView('main');
      initializeCustomerPortal();
    } else if (screen === 'staff' && profile?.staffID) {
      document.querySelectorAll('[data-profile-name]').forEach((node) => { node.textContent = profile.staffName || ''; });
      document.querySelectorAll('[data-profile-id]').forEach((node) => { node.textContent = profile.staffID || ''; });
      updateStaffClock();
      if (!staffClockTimer) staffClockTimer = window.setInterval(updateStaffClock, 1000);
      initializeStaffPortal();
    } else if (screen === 'admin' && profile) {
      document.querySelectorAll('[data-profile-name]').forEach((node) => { node.textContent = profile.adminName || 'Hotel Admin'; });
      document.querySelector('#screen-admin [data-tab="dashboard"]')?.click();
      initializeAdminPortal();
    }
    if (screen !== 'staff' && staffClockTimer) {
      window.clearInterval(staffClockTimer);
      staffClockTimer = null;
    }
  };
  const showMessage = (target, text, kind) => {
    if (!target) return;
    target.textContent = text;
    target.hidden = false;
    target.classList.remove('hidden', 'bg-red-50', 'text-red-700', 'bg-emerald-50', 'text-emerald-800');
    target.classList.add(kind === 'error' ? 'bg-red-50' : 'bg-emerald-50');
    target.classList.add(kind === 'error' ? 'text-red-700' : 'text-emerald-800');
  };
  const getNotice = (form, kind = 'error') => {
    if (app.dataset.screen === 'staff') {
      return document.getElementById(kind === 'success' ? 'staff-success' : 'staff-error');
    }
    if (app.dataset.screen === 'admin') {
      return document.getElementById(kind === 'success' ? 'admin-success' : 'admin-error');
    }
    if (app.dataset.screen === 'customer') {
      return document.getElementById(kind === 'success' ? 'customer-success' : 'customer-error');
    }
    if (app.dataset.screen === 'auth') {
      return document.getElementById(kind === 'success' ? 'auth-success' : 'auth-error');
    }
    if (form.dataset.action === 'create-ticket' && kind === 'error') {
      return document.getElementById('ticket-error');
    }
    return form.querySelector('[data-notice]') || document.querySelector('[data-global-notice]');
  };

  const apiUrl = (url) => url.startsWith('/api/') ? `${contextPath}${url}` : url;
  async function request(url, options = {}) {
    const response = await fetch(apiUrl(url), options);
    const type = response.headers.get('content-type') || '';
    const data = type.includes('application/json') ? await response.json() : await response.blob();
    if (!response.ok) {
      const message = data && data.error ? data.error : `Request failed (${response.status})`;
      throw new Error(message);
    }
    return data;
  }

  function formObject(form) {
    const result = {};
    for (const [key, value] of new FormData(form).entries()) {
      if (value instanceof File) continue;
      result[key] = value;
    }
    return result;
  }

  function updateStoredProfile(updated) {
    localStorage.setItem('hotel_uitm_profile', JSON.stringify(updated));
  }

  async function submitJsonForm(form) {
    const action = form.dataset.action;
    if (action === 'update-profile' && form.dataset.profileEditing !== 'true') return;
    const notice = getNotice(form, 'error');
    const values = formObject(form);
    if (action === 'apply-leave' && profile?.staffID) values.staffID = profile.staffID;
    if (action === 'update-profile' && profile?.custID) {
      values.custID = profile.custID;
    }
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    try {
      if (action === 'apply-leave') {
        if (!values.leaveReason?.trim() || !values.leaveStartDate || !values.leaveEndDate || !values.leaveType) {
          throw new Error('Incomplete Information');
        }
        const duration = Math.floor((new Date(`${values.leaveEndDate}T00:00:00`) - new Date(`${values.leaveStartDate}T00:00:00`)) / 86400000) + 1;
        if (duration <= 0) throw new Error('End date must be greater than or equal to start date.');
        values.leaveDuration = duration;
      }
      if (action === 'login') {
        const result = await request('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userName: values.userName, userPassword: values.userPassword })
        });
        user = result.user;
        profile = result.profile;
        localStorage.setItem('hotel_uitm_user', JSON.stringify(result.user));
        localStorage.setItem('hotel_uitm_profile', JSON.stringify(result.profile));
        resetInactivity();
        showMessage(getNotice(form, 'success'), 'Login successful! Welcome back.', 'success');
        window.setTimeout(() => navigate(result.user.userRole), 800);
        return;
      }

      if (action === 'register') {
        values.userName = values.custEmail;
        const result = await request('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values)
        });
        showMessage(getNotice(form, 'success'), result.message || 'Registration successful! You may now login.', 'success');
        window.setTimeout(() => {
          setAuthMode('login');
          const loginName = document.getElementById('login-username');
          if (loginName) loginName.value = values.custEmail;
          const success = document.getElementById('auth-success');
          if (success) { success.textContent = ''; success.hidden = true; }
        }, 1500);
        return;
      }

      if (action === 'create-ticket') {
        values.custID = 'GUEST';
        const result = await request('/api/tickets/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values)
        });
        const success = document.getElementById('ticket-success');
        const successMessage = document.getElementById('ticket-success-message');
        const errorMessage = document.getElementById('ticket-error');
        if (errorMessage) { errorMessage.textContent = ''; errorMessage.hidden = true; }
        if (successMessage) successMessage.textContent = result.message || 'Support request raised!';
        if (success) success.hidden = false;
        const ticketId = form.querySelector('[data-ticket-id]');
        if (ticketId && result.ticket) ticketId.textContent = result.ticket.ticketID;
        const ticketCode = document.getElementById('ticket-code');
        const ticketCodeContainer = document.getElementById('ticket-code-container');
        if (ticketCode && result.ticket?.ticketID) ticketCode.textContent = result.ticket.ticketID;
        if (ticketCodeContainer) ticketCodeContainer.hidden = !result.ticket?.ticketID;
        form.reset();
        return;
      }

      const endpoints = {
        'apply-leave': '/api/leave/apply',
        'update-profile': `/api/customer/${encodeURIComponent(profile?.custID || '')}`,
        'create-booking': '/api/bookings/create',
        'submit-payment': '/api/payments/create',
        'submit-feedback': '/api/feedback/submit',
        'assign-shift': '/api/schedule/create',
        'create-staff': '/api/staff/create',
        'save-manual-attendance': '/api/attendance/manual'
      };
      if (action === 'assign-shift') values.shiftTime = `${values.startShift} - ${values.endShift}`;
      const endpoint = form.dataset.endpoint || endpoints[action];
      if (!endpoint) return;
      const methods = { 'update-profile': 'PATCH' };
      const method = (form.dataset.method || methods[action] || 'POST').toUpperCase();
      const result = await request(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'GET' || method === 'HEAD' ? undefined : JSON.stringify(values)
      });
      showMessage(getNotice(form, 'success'), result.message || 'Saved successfully.', 'success');
      if (action === 'update-profile' && result.customer) {
        profile = result.customer;
        updateStoredProfile(result.customer);
        setCustomerProfileEditMode(false);
        renderCustomerProfile();
      }
      if (action === 'submit-payment' && app.dataset.screen === 'customer') {
        window.clearInterval(customerHoldTimer);
        customerHoldActive = false;
        customerSelectedBooking = null;
        document.getElementById('payment-modal').hidden = true;
        setCustomerNotice('Payment completed successfully! Your booking status has been updated to Confirmed.');
        await initializeCustomerPortal();
      }
      if (action === 'submit-feedback' && app.dataset.screen === 'customer') {
        form.reset();
        const rating = form.querySelector('[name="feedbackRating"]');
        if (rating) rating.value = '5';
        setFeedbackRating(5);
        await initializeCustomerPortal();
        setCustomerNotice('✓ Feedback submitted! Thank you for supporting Hotel UiTM hospitality.');
      }
      if (action === 'apply-leave') {
        form.reset();
        const attachmentData = form.querySelector('[name="attachment"]');
        if (attachmentData) attachmentData.value = '';
        initializeStaffPortal();
      }
      if (['assign-shift', 'create-staff', 'save-manual-attendance'].includes(action)) {
        form.reset();
        await initializeAdminPortal();
      }
      if (form.dataset.refresh) window.location.reload();
      document.dispatchEvent(new CustomEvent('book2me:updated', { detail: { action, result } }));
    } catch (error) {
      if (action === 'create-ticket') {
        const success = document.getElementById('ticket-success');
        if (success) success.hidden = true;
      }
      let message = error.message || 'Request failed. Please try again.';
      if (action === 'login') message = message.toLowerCase().includes('incomplete') ? 'E2: Incomplete Information' : 'E3: Invalid Credentials';
      if (action === 'register') {
        message = message.toLowerCase().includes('registered') ? 'E1: Email Already Registered'
          : message.toLowerCase().includes('incomplete') ? 'E2: Incomplete Information' : message;
        if (message.includes('registered')) {
          const registered = document.getElementById('register-email-registered-error');
          if (registered) registered.hidden = false;
        }
      }
      if (action === 'login' && message === 'E3: Invalid Credentials') {
        const credentials = document.getElementById('login-credentials-error');
        if (credentials) credentials.hidden = false;
      }
      showMessage(notice, message, 'error');
    } finally {
      if (button) button.disabled = false;
    }
  }

  function renderAvailability(target, type, results) {
    if (!target) return;
    if (!Array.isArray(results) || results.length === 0) {
      target.innerHTML = '<div class="p-8 text-center text-slate-400 text-xs">No available assets found.</div>';
      return;
    }
    if (type === 'room') {
      const roomCatalog = [
        { name: 'Super Real Twins', display: 'Super Real Twin', total: 27, rate: 80, desc: '27 twin rooms located on Levels 1 and 2.' },
        { name: 'Super Real King', display: 'Super Real King', total: 9, rate: 110, desc: 'Nine Super Real King rooms.' },
        { name: 'Suite', display: 'Suite', total: 2, rate: 200, desc: 'Two suites available.' },
        { name: 'Family Room', display: 'Family Room', total: 2, rate: 250, desc: 'Two family rooms, usually at the ends of the corridors.' }
      ];
      const bookedByCategory = new Map();
      results.forEach((room) => {
        const name = customerRoomCategory(room.type) || room.type;
        if (!room.isAvailable) bookedByCategory.set(name, (bookedByCategory.get(name) || 0) + 1);
      });
      target.innerHTML = `<div class="col-span-full text-xs font-bold text-slate-600">40 rooms across four room types</div>`
        + roomCatalog.map((room) => {
        const available = Math.max(0, room.total - (bookedByCategory.get(room.name) || 0));
        const image = customerItemImage({ type: room.name }, 'room');
        return `<div class="rounded-2xl border overflow-hidden transition ${available > 0 ? 'bg-slate-50 hover:bg-slate-100/55 border-slate-200' : 'bg-red-50/40 border-red-100 opacity-80'}">
          <img src="${image}" alt="${escapeHtml(room.display)}" class="w-full h-36 object-cover">
          <div class="p-5">
          <span class="block text-xs font-black text-slate-900">${escapeHtml(room.display)}</span>
          <p class="text-[11px] text-slate-450 mt-1">${room.desc}</p>
          <div class="flex items-baseline gap-1 mt-3"><span class="text-sm font-black text-slate-900">RM ${room.rate}</span><span class="text-[10px] text-slate-400 font-bold">/ night</span></div>
          <div class="mt-3 flex items-center justify-between border-t border-slate-200/55 pt-2 mb-1">
            <span class="text-[10px] ${available > 0 ? 'font-black text-emerald-650' : 'font-bold text-red-500'}">${available} of ${room.total} available</span>
            ${available > 0 ? '<button type="button" data-screen="auth" data-role="customer" class="px-2.5 py-1 bg-slate-900 hover:bg-slate-950 text-white text-[10px] font-bold rounded-lg transition">Book Stay</button>' : ''}
          </div>
          </div>
        </div>`;
      }).join('');
      return;
    }
    const hallCatalog = [
      { name: 'Dewan Sri Impian', capacity: 300, rate: 500, aliases: ['dewan sri impian', 'dewan seri budiman (grand ballroom)'] },
      { name: 'Dewan Puspa Sari', capacity: 40, rate: 180, aliases: ['dewan puspa sari', 'dewan puspasari', 'dewan tulip event hall'] },
      { name: 'Dewan Cempaka Sari', capacity: 40, rate: 180, aliases: ['dewan cempaka sari', 'bilik seminar mawar'] },
      { name: 'Meranti Grill', capacity: 30, rate: 200, aliases: ['meranti grill'] }
    ];
    target.innerHTML = hallCatalog.map((venue) => {
      const hall = results.find((result) => venue.aliases.includes(String(result.name || '').trim().toLowerCase()));
      const isAvailable = Boolean(hall && hall.isAvailable);
      const availability = hall ? (isAvailable ? 'Available' : 'Booked for this date') : 'Availability not confirmed';
      return `<div class="p-5 rounded-2xl border transition ${isAvailable ? 'bg-slate-50 hover:bg-slate-100/55 border-slate-200' : 'bg-red-50/40 border-red-100 opacity-80'}">
        <span class="text-xl mb-1 block">🏛️</span><span class="block text-xs font-black text-slate-900">${escapeHtml(venue.name)}</span>
        <p class="text-[11px] text-slate-455 mt-1">Accommodates up to ${venue.capacity} people.</p>
        <div class="flex items-baseline gap-1 mt-3"><span class="text-sm font-black text-slate-900">RM ${venue.rate}</span><span class="text-[10px] text-slate-405 font-bold">/ event</span></div>
        <div class="mt-3 flex items-center justify-between border-t border-slate-200/55 pt-2 mb-1">
          <span class="text-[10px] ${isAvailable ? 'font-black text-emerald-650' : 'font-bold text-red-500 font-mono'}">${availability}</span>
          ${isAvailable ? '<button type="button" data-screen="auth" data-role="customer" class="px-2.5 py-1 bg-slate-900 hover:bg-slate-950 text-white text-[10px] font-bold rounded-lg transition">Reserve</button>' : ''}
        </div>
      </div>`;
    }).join('');
  }

  async function checkAvailability(form) {
    const values = formObject(form);
    const type = values.type || 'room';
    const date = values.date || values.availDate;
    const checkOutDate = values.checkOutDate;
    const target = document.querySelector(form.dataset.results || '#availability-results-list');
    const notice = getNotice(form);
    if (!date || Number.isNaN(new Date(date).getTime())) {
      showMessage(notice, type === 'room'
        ? 'E2: Invalid Date Entry - Please enter valid dates'
        : 'E2: Invalid Date Entry - Please enter a valid event date', 'error');
      document.getElementById('availability-results').hidden = true;
      return;
    }
    if (type === 'room' && (!checkOutDate || checkOutDate <= date)) {
      showMessage(notice, 'E2: Invalid Date Entry - Check-out date must be after check-in date', 'error');
      document.getElementById('availability-results').hidden = true;
      return;
    }
    const query = new URLSearchParams({ type, date: date || '' });
    if (type === 'room' && checkOutDate) query.set('checkOutDate', checkOutDate);
    try {
      const result = await request(`/api/bookings/check-availability?${query}`);
      renderAvailability(target, type, result.available || []);
      const container = document.getElementById('availability-results');
      if (container) container.hidden = false;
      const heading = document.getElementById('availability-results-heading');
      if (heading) heading.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>${type === 'room'
        ? `Vacancies: <span class="text-slate-900 underline font-mono font-black">${escapeHtml(date || '')}</span> to <span class="text-slate-900 underline font-mono font-black">${escapeHtml(checkOutDate || '')}</span>`
        : `Vacancies on: <span class="text-slate-900 underline font-mono font-black">${escapeHtml(date || '')}</span>`}`;
      if (notice) { notice.hidden = true; notice.classList.add('hidden'); }
    } catch (error) {
      showMessage(notice, error.message || 'Unable to scan availability for this day.', 'error');
    }
  }

  function drawCalendar(target, input, visibleMonth) {
    const current = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const year = current.getFullYear();
    const month = current.getMonth();
    const start = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    const monthName = current.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const min = input.min ? new Date(`${input.min}T00:00:00`) : null;
    let cells = '';
    for (let i = 0; i < start; i++) cells += '<span class="py-1"></span>';
    for (let day = 1; day <= count; day++) {
      const value = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const disabled = min && new Date(`${value}T00:00:00`) < min;
      const selected = input.value === value;
      cells += `<button type="button" data-pick-date="${value}" ${disabled ? 'disabled' : ''} class="py-1 text-xs font-semibold rounded-lg ${selected ? 'bg-indigo-600 text-white' : disabled ? 'text-slate-300' : 'text-slate-700 hover:bg-indigo-50'}">${day}</button>`;
    }
    target.innerHTML = `<div class="absolute z-50 mt-1 left-0 bg-white border border-slate-200 rounded-xl shadow-xl p-3.5 w-64">
      <div class="flex items-center justify-between mb-2">
        <button type="button" data-month-shift="-1" class="p-1 text-slate-500">‹</button>
        <span class="text-xs font-bold text-slate-700">${monthName}</span>
        <button type="button" data-month-shift="1" class="p-1 text-slate-500">›</button>
      </div>
      <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="grid grid-cols-7 gap-1">${cells}</div>
    </div>`;
  }

  function initializeDatePickers() {
    document.querySelectorAll('[data-date-picker], [data-widget="date-picker"]').forEach((host) => {
      if (host.dataset.pickerReady) return;
      host.dataset.pickerReady = '1';
      const input = host.matches('input') ? host : host.querySelector('[data-date-value]');
      const popover = host.querySelector('[data-date-popover], [data-date-calendar]');
      if (!input || !popover) return;
      const today = new Date();
      const todayValue = today.toISOString().slice(0, 10);
      if (host.id === 'staff-leave-start-picker' || host.id === 'staff-leave-end-picker'
          || host.id === 'availability-date-picker') {
        input.value = todayValue;
      } else if (host.id === 'availability-checkout-picker') {
        today.setDate(today.getDate() + 1);
        input.value = today.toISOString().slice(0, 10);
      }
      const label = host.querySelector('[data-date-label], [data-date-display]');
      if (label && input.value) label.textContent = displayDate(input.value);
      host.dataset.calendarMonth = input.value || new Date().toISOString().slice(0, 7) + '-01';
      renderCustomDatePicker(host);
    });
  }

  function renderCustomDatePicker(host) {
    const input = host.querySelector('[data-date-value]');
    const monthLabel = host.querySelector('[data-date-month]');
    const daysHost = host.querySelector('[data-date-days]');
    const monthDate = new Date(`${host.dataset.calendarMonth}T00:00:00`);
    if (!input || !monthLabel || !daysHost || Number.isNaN(monthDate.getTime())) return;
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    monthLabel.textContent = monthDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const weekdays = host.querySelector('[data-date-weekdays]');
    if (weekdays) weekdays.innerHTML = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => `<div>${day}</div>`).join('');
    const firstWeekday = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    const minToken = host.dataset.min;
    let minValue = '';
    if (minToken === 'today') minValue = new Date().toISOString().slice(0, 10);
    if (minToken === 'date-plus-one') {
      const start = document.querySelector('#availability-date');
      const minDate = start?.value ? new Date(`${start.value}T00:00:00`) : new Date();
      minDate.setDate(minDate.getDate() + 1);
      minValue = minDate.toISOString().slice(0, 10);
    }
    let markup = '';
    for (let i = 0; i < firstWeekday; i++) markup += '<span class="py-1"></span>';
    for (let day = 1; day <= count; day++) {
      const value = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const selected = input.value === value;
      const disabled = minValue && value < minValue;
      markup += `<button type="button" data-action="select-date" data-date-value="${value}" ${disabled ? 'disabled' : ''} class="py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${selected ? 'bg-indigo-600 text-white font-bold' : disabled ? 'text-slate-300 pointer-events-none' : 'text-slate-700 hover:bg-slate-150 hover:bg-indigo-50 hover:text-indigo-600'}">${day}</button>`;
    }
    if (host.querySelector('[data-date-weekdays]')) {
      for (let i = 0; i < firstWeekday; i++) markup = `<div></div>${markup}`;
    }
    daysHost.innerHTML = markup;
  }

  function initializeCamera() {
    let stream;
    let capturedSelfie = '';
    document.addEventListener('click', async (event) => {
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (action === 'start-camera' || action === 'activate-camera') {
        const host = event.target.closest('[data-camera-host]') || document.querySelector('[data-camera-host], [data-host="camera.module"]');
        const video = host?.querySelector('video');
        const notice = host?.querySelector('[data-camera-error], [data-host="camera.error"]');
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } });
          if (video) {
            video.srcObject = stream;
            video.classList.remove('hidden');
          }
          if (notice) notice.textContent = '';
          host?.querySelector('[data-host="camera.inactive"]')?.classList.add('hidden');
          host?.querySelector('[data-host="camera.live"]')?.classList.remove('hidden');
          host?.querySelector('[data-camera-control="start"]')?.classList.add('hidden');
          host?.querySelector('[data-camera-control="capture"]')?.classList.remove('hidden');
        } catch (error) {
          if (notice) notice.textContent = 'Could not access camera device. Please check hardware permissions.';
        }
      } else if (action === 'capture-selfie') {
        const host = event.target.closest('[data-camera-host]') || document.querySelector('[data-camera-host], [data-host="camera.module"]');
        const video = host?.querySelector('video');
        if (!video || !stream) return;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
        capturedSelfie = canvas.toDataURL('image/jpeg', 0.85);
        const image = host.querySelector('[data-selfie-preview] img, [data-host="camera.selfie"]');
        if (image) { image.src = capturedSelfie; image.classList.remove('hidden'); }
        host.querySelector('[data-host="camera.preview"]')?.classList.remove('hidden');
        host.querySelector('[data-host="camera.live"]')?.classList.add('hidden');
        host.querySelector('[data-host="camera.inactive"]')?.classList.add('hidden');
        host.querySelector('[data-camera-control="capture"]')?.classList.add('hidden');
        host.querySelector('[data-camera-control="retake"]')?.classList.remove('hidden');
        host.querySelector('[data-action="activate-camera"]')?.classList.add('hidden');
        host.querySelectorAll('[name="selfie"]').forEach((hidden) => { hidden.value = capturedSelfie; });
        const clockIn = document.getElementById('staff-clock-in');
        if (clockIn) clockIn.disabled = false;
        stream.getTracks().forEach((track) => track.stop());
        stream = undefined;
      } else if (action === 'retake-selfie') {
        capturedSelfie = '';
        const host = event.target.closest('[data-camera-host]') || document.querySelector('[data-camera-host], [data-host="camera.module"]');
        host?.querySelector('[data-host="camera.preview"]')?.classList.add('hidden');
        host?.querySelector('[data-host="camera.selfie"]')?.classList.add('hidden');
        host?.querySelector('[data-action="activate-camera"]')?.classList.remove('hidden');
        host?.querySelector('[data-camera-control="retake"]')?.classList.add('hidden');
        host?.querySelectorAll('[name="selfie"]').forEach((hidden) => { hidden.value = ''; });
        const clockIn = document.getElementById('staff-clock-in');
        if (clockIn) clockIn.disabled = true;
      } else if (action === 'clock-in' || action === 'clock-out') {
        const staffId = profile?.staffID;
        const currentTime = new Date();
        const time = currentTime.toTimeString().slice(0, 5);
        const payload = {
          staffID: staffId,
          action: action === 'clock-in' ? 'in' : 'out',
          currentDate: currentTime.toISOString().slice(0, 10),
          time,
          latitude: 3.0694,
          longitude: 101.5037,
          selfie: capturedSelfie
        };
        try {
          const result = await request('/api/attendance/clock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          showMessage(document.getElementById('staff-success'), result.message || 'Attendance recorded.', 'success');
          capturedSelfie = '';
          await initializeStaffPortal();
        } catch (error) {
          showMessage(document.getElementById('staff-error'), error.message, 'error');
        }
      }
    });
    window.addEventListener('beforeunload', () => stream?.getTracks().forEach((track) => track.stop()));
  }

  const displayDate = (value) => {
    if (!value) return '';
    const datePart = String(value).split('T')[0];
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
    return match ? `${match[3]}/${match[2]}/${match[1]}` : String(value);
  };

  function setHostText(name, value) {
    document.querySelectorAll(`[data-host="${name}"]`).forEach((node) => {
      if (node instanceof HTMLInputElement) node.value = value ?? '';
      else node.textContent = value ?? '';
    });
  }

  function renderStaffCalendar(kind) {
    const month = staffCalendarMonths[kind];
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const monthName = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const schedules = staffSchedules.filter((entry) => {
      const date = new Date(`${entry.date}T00:00:00`);
      return date.getFullYear() === year && date.getMonth() === monthIndex;
    });
    const attendance = staffAttendance.filter((entry) => {
      const date = new Date(`${entry.attendDate}T00:00:00`);
      return date.getFullYear() === year && date.getMonth() === monthIndex;
    });
    const scheduledDays = new Set(schedules.map((entry) => entry.date)).size;
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const attendanceByDate = new Map(attendance.map((entry) => [entry.attendDate, entry]));
    const scheduleByDate = new Map();
    schedules.forEach((entry) => {
      const rows = scheduleByDate.get(entry.date) || [];
      rows.push(entry);
      scheduleByDate.set(entry.date, rows);
    });
    const offset = new Date(year, monthIndex, 1).getDay();
    const today = new Date().toISOString().slice(0, 10);
    let markup = '';
    for (let i = 0; i < offset; i++) markup += '<div class="h-24 rounded-2xl bg-slate-50"></div>';
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = dateKey === today;
      if (kind === 'schedule') {
        const shifts = scheduleByDate.get(dateKey) || [];
        const status = shifts.length ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-500';
        markup += `<div class="min-h-[5.5rem] rounded-2xl border p-3 text-left transition ${status} ${isToday ? 'ring-2 ring-indigo-300' : ''}">
          <div class="flex items-center justify-between mb-2 text-[10px] uppercase tracking-[0.18em] font-bold"><span>${day}</span>${shifts.length ? `<span class="px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-semibold text-slate-600">${shifts.length} shift${shifts.length > 1 ? 's' : ''}</span>` : ''}</div>
          <div class="text-[11px] leading-snug">${shifts.length ? shifts.map((shift) => `<div class="mb-2 rounded-2xl bg-white/90 px-2 py-1 border border-slate-200 shadow-sm"><div class="font-semibold text-slate-800 text-[11px]">${escapeHtml(shift.shiftType)}</div><div class="text-[10px] text-slate-500 mt-1">${escapeHtml(shift.shiftTime)} / ${escapeHtml(shift.totalHours || '08:00')} hrs</div></div>`).join('') : '<div class="text-[10px] text-slate-500">No shift scheduled</div>'}</div>
        </div>`;
      } else {
        const entry = attendanceByDate.get(dateKey);
        const status = entry ? entry.attendStatus === 'present'
          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
          : 'bg-rose-50 border-rose-200 text-rose-700'
          : 'bg-slate-50 border-slate-200 text-slate-500';
        markup += `<div class="min-h-[5.5rem] rounded-2xl border p-3 text-left transition ${status} ${isToday ? 'ring-2 ring-indigo-300' : ''}">
          <div class="flex items-center justify-between mb-2 text-[10px] uppercase tracking-[0.18em] font-bold"><span>${day}</span>${entry ? `<span class="px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-semibold text-slate-600">${escapeHtml(entry.attendStatus)}</span>` : ''}</div>
          <div class="text-[10px] leading-snug text-slate-500 h-12 overflow-hidden">${entry ? `${entry.checkInTime ? `In: ${escapeHtml(entry.checkInTime)}` : 'No in time'}<br>${entry.checkInOut ? `Out: ${escapeHtml(entry.checkInOut)}` : entry.attendStatus === 'absent' ? 'Absent' : 'Pending'}` : 'No clock record'}</div>
        </div>`;
      }
    }
    if (kind === 'schedule') {
      const host = document.getElementById('staff-schedules');
      if (host) host.innerHTML = markup;
      setHostText('calendar.schedule.month', monthName);
      setHostText('schedule.stats.scheduledDays', scheduledDays);
      setHostText('schedule.stats.totalShifts', schedules.length);
      setHostText('schedule.stats.openDays', daysInMonth - scheduledDays);
    } else {
      const host = document.getElementById('staff-attendance');
      if (host) host.innerHTML = markup;
      setHostText('calendar.attendance.month', monthName);
      setHostText('attendance.stats.present', attendance.filter((entry) => entry.attendStatus === 'present').length);
      setHostText('attendance.stats.absent', attendance.filter((entry) => entry.attendStatus === 'absent').length);
      setHostText('attendance.stats.missing', daysInMonth - attendance.length);
    }
  }

  async function initializeStaffPortal() {
    if (app.dataset.screen !== 'staff' || !profile?.staffID) return;
    setHostText('profile.staffName', profile.staffName);
    setHostText('profile.staffPosition', profile.staffPosition);
    setHostText('profile.staffID', profile.staffID);
    try {
      [staffSchedules, staffLeaves, staffAttendance] = await Promise.all([
        request(`/api/schedule/staff/${encodeURIComponent(profile.staffID)}`),
        request(`/api/leave/staff/${encodeURIComponent(profile.staffID)}`),
        request(`/api/attendance/staff/${encodeURIComponent(profile.staffID)}`)
      ]);
    } catch (error) {
      showMessage(document.getElementById('staff-error'), error.message || 'Unable to load staff records.', 'error');
      return;
    }

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const todayRecord = staffAttendance.find((entry) => entry.attendDate === today && entry.attendStatus === 'present');
    const selfie = document.getElementById('staff-selfie-module');
    const clockIn = document.getElementById('staff-clock-in');
    const clockOut = document.getElementById('staff-clock-out');
    const completed = document.getElementById('staff-clock-complete');
    const status = document.getElementById('staff-clock-status');
    if (todayRecord) {
      selfie?.classList.add('hidden');
      clockIn?.classList.add('hidden');
      if (todayRecord.checkInOut) {
        clockOut?.classList.add('hidden');
        completed?.classList.remove('hidden');
        if (status) status.innerHTML = '<div class="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-bold text-xs">● Shifts completed for today</div>';
      } else {
        clockOut?.classList.remove('hidden');
        completed?.classList.add('hidden');
        if (status) status.innerHTML = `<div class="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-xs animate-pulse">● Currently clocked-in since ${escapeHtml(todayRecord.checkInTime)}</div>`;
      }
    } else {
      selfie?.classList.remove('hidden');
      clockIn?.classList.remove('hidden');
      clockOut?.classList.add('hidden');
      completed?.classList.add('hidden');
      if (status) status.innerHTML = '<div class="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 rounded-full font-bold text-xs">● Offline (Clock-in Required)</div>';
      if (clockIn) clockIn.disabled = !document.getElementById('staff-selfie-image')?.src;
    }

    const rows = document.getElementById('staff-leave-history-rows');
    const leaveHost = document.getElementById('staff-leaves');
    const empty = document.getElementById('staff-leave-empty');
    if (rows && leaveHost && empty) {
      empty.classList.toggle('hidden', staffLeaves.length > 0);
      leaveHost.classList.toggle('hidden', staffLeaves.length === 0);
      rows.innerHTML = staffLeaves.map((leave) => `<tr class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
        <td class="py-3.5 px-4 font-sans text-xs text-slate-500 font-semibold">${escapeHtml(leave.leaveID)}</td>
        <td class="py-3.5 px-4 text-xs font-bold text-slate-700">${escapeHtml(leave.leaveStart && leave.leaveEnd ? `${displayDate(leave.leaveStart)} to ${displayDate(leave.leaveEnd)}` : displayDate(leave.leaveDate))}</td>
        <td class="py-3.5 px-4 text-xs font-bold text-slate-700">${escapeHtml(leave.leaveType)}</td>
        <td class="py-3.5 px-4 text-center text-xs font-semibold text-slate-800">${escapeHtml(leave.leaveDuration)} Day(s)</td>
        <td class="py-3.5 px-4 text-xs"><span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${leave.leaveStatus === 'approved' ? 'bg-emerald-50 text-emerald-700' : leave.leaveStatus === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-100 text-amber-700'}">${escapeHtml(leave.leaveStatus)}</span></td>
        <td class="py-3.5 px-4 text-xs italic text-slate-400 truncate max-w-sm">${escapeHtml(leave.leaveReason)}</td></tr>`).join('');
    }
    renderStaffCalendar('schedule');
    renderStaffCalendar('attendance');
    updateStaffClock();
  }

  function updateStaffClock() {
    const now = new Date();
    setHostText('clock.time.long', now.toLocaleTimeString());
    setHostText('clock.date.short', now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }));
    setHostText('clock.date.long', now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }

  function setAdminMessage(text, kind = 'success') {
    showMessage(document.getElementById(kind === 'error' ? 'admin-error' : 'admin-success'), text, kind);
    const other = document.getElementById(kind === 'error' ? 'admin-success' : 'admin-error');
    if (other) { other.textContent = ''; other.classList.add('hidden'); }
  }

  function adminStatus(status) {
    const styles = {
      verified: 'bg-emerald-50 text-emerald-700',
      approved: 'bg-emerald-50 text-emerald-700',
      present: 'bg-emerald-50 text-emerald-700',
      pending: 'bg-amber-100 text-amber-700',
      pending_payment: 'bg-amber-100 text-amber-700',
      rejected: 'bg-rose-50 text-rose-700',
      refunded: 'bg-sky-50 text-sky-700',
      forfeited: 'bg-rose-50 text-rose-700',
      cancelled: 'bg-slate-100 text-slate-600',
      absent: 'bg-rose-50 text-rose-700'
    };
    const normalized = String(status || 'pending');
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${styles[normalized] || 'bg-slate-100 text-slate-600'}">${escapeHtml(normalized.replaceAll('_', ' '))}</span>`;
  }

  function bookingStatusBadge(status) {
    const labels = {
      pending_payment: 'Pending Payment',
      verified: 'Confirmed',
      paid: 'Confirmed',
      confirmed: 'Confirmed',
      completed: 'Completed',
      cancelled: 'Cancelled',
      cancelled_refunded: 'Cancelled - Refunded',
      cancelled_no_refund: 'Cancelled - No Refund',
      cancelled_unpaid: 'Cancelled - Unpaid',
      cancelled_customer: 'Cancelled by Customer',
      cancelled_admin: 'Cancelled by Admin',
      cancelled_legacy: 'Cancelled - Reason Unknown',
      timed_out: 'Payment Timed Out'
    };
    const styles = {
      pending_payment: 'bg-amber-50 text-amber-700',
      verified: 'bg-emerald-50 text-emerald-700',
      paid: 'bg-emerald-50 text-emerald-700',
      confirmed: 'bg-emerald-50 text-emerald-700',
      completed: 'bg-slate-100 text-slate-600',
      cancelled: 'bg-slate-100 text-slate-600',
      cancelled_refunded: 'bg-sky-50 text-sky-700',
      cancelled_no_refund: 'bg-rose-50 text-rose-700',
      cancelled_unpaid: 'bg-slate-100 text-slate-600',
      cancelled_customer: 'bg-rose-50 text-rose-700',
      cancelled_admin: 'bg-rose-50 text-rose-700',
      cancelled_legacy: 'bg-slate-100 text-slate-600',
      timed_out: 'bg-amber-50 text-amber-700'
    };
    const normalized = String(status || 'unknown');
    const label = labels[normalized] || normalized.replaceAll('_', ' ');
    return `<span class="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-extrabold ${styles[normalized] || 'bg-slate-100 text-slate-600'}">${escapeHtml(label)}</span>`;
  }

  const adminCell = (value, className = '') => `<td class="py-3 px-4 ${className}">${escapeHtml(value)}</td>`;

  function adminBookingIsReadOnly(booking) {
    const status = booking.displayStatus || booking.bookStatus;
    const endDate = booking.checkOutDate || booking.bookDate;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return booking.bookStatus === 'cancelled'
      || ['cancelled', 'completed', 'timed_out'].includes(status)
      || (Boolean(endDate) && endDate < today);
  }

  function renderAdminTables() {
    const {
      bookings, payments, invoices, schedules, staff, leaves, attendance
    } = adminData;
    const renderRows = (id, emptyId, rows) => {
      const body = document.getElementById(id);
      const empty = document.getElementById(emptyId);
      if (body) body.innerHTML = rows;
      if (empty) empty.classList.toggle('hidden', rows.length > 0);
    };

    const activeBookings = bookings.filter((booking) => {
      const status = String(booking.displayStatus || booking.bookStatus || '').toLowerCase();
      const bookingStatus = String(booking.bookStatus || '').toLowerCase();
      return !bookingStatus.startsWith('cancelled')
        && !status.startsWith('cancelled')
        && !['completed', 'timed_out'].includes(status);
    });
    document.getElementById('admin-metric-active-bookings').textContent =
      `${activeBookings.length} active reservations`;
    document.getElementById('admin-metric-staff').textContent = `${staff.length} Contract Staff`;
    document.getElementById('admin-metric-leaves').textContent =
      `${leaves.filter((leave) => leave.leaveStatus === 'pending').length} requests`;
    const now = new Date();
    const todayParts = {};
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now).forEach((part) => { todayParts[part.type] = part.value; });
    const today = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;
    const setDashboardList = (id, names, emptyText) => {
      const list = document.getElementById(id);
      if (list) {
        list.innerHTML = names.length
          ? names.map((name) => `<span class="block">${escapeHtml(name)}</span>`).join('')
          : `<span class="block text-slate-400 font-medium">${escapeHtml(emptyText)}</span>`;
      }
    };
    document.getElementById('admin-dashboard-total-bookings').textContent = `${bookings.length} Total Bookings`;
    document.getElementById('admin-dashboard-total-payments').textContent = `${payments.length} Payments Total`;
    const uniqueStaff = (records) => [...new Map(records.map((record, index) => [
      record.staffID || record.staffName || `record-${index}`,
      record
    ])).values()];
    const todaySchedules = uniqueStaff(schedules.filter((schedule) => schedule.date === today));
    document.getElementById('admin-dashboard-on-duty-count').textContent = `${todaySchedules.length} Staff Scheduled`;
    setDashboardList('admin-dashboard-on-duty-list', todaySchedules.map((schedule) => schedule.staffName), 'No staff scheduled today');
    const todayAttendance = uniqueStaff(attendance.filter((record) =>
      record.attendDate === today
      && record.attendStatus === 'present'
      && String(record.checkInTime || '').trim()
      && !String(record.checkInOut || '').trim()));
    document.getElementById('admin-dashboard-attendance-count').textContent = `${todayAttendance.length} Clocked In`;
    setDashboardList('admin-dashboard-attendance-list', todayAttendance.map((record) => record.staffName), 'No attendance recorded today');
    setDashboardList('admin-dashboard-leaves-list',
      leaves.filter((leave) => leave.leaveStatus === 'pending').map((leave) => leave.staffName),
      'No pending leave requests');

    renderRows('admin-booking-list', 'admin-bookings-empty', bookings.map((booking) => {
      const id = escapeHtml(booking.bookID);
      const actions = adminBookingIsReadOnly(booking)
        ? '<span class="text-xs text-slate-400">-</span>'
        : `<span data-booking-actions="${id}" class="inline-flex items-center gap-2"><button type="button" data-action="edit-booking" data-booking-id="${id}" class="px-2.5 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium hover:bg-slate-200 cursor-pointer">Edit</button><button type="button" data-action="request-cancel-booking" data-booking-id="${id}" title="Cancel booking" class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-xs font-medium cursor-pointer transition">Cancel</button></span>`;
      return `<tr class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50" data-searchable data-booking-row="${id}">
        ${adminCell(booking.bookID, 'font-mono text-xs font-bold text-indigo-600')}
        <td class="py-3 px-4"><div class="font-bold text-slate-800">${escapeHtml(booking.customerName)}</div><div class="text-[10px] text-slate-400">${escapeHtml(booking.customerEmail)}</div><div class="text-[10px] text-slate-400">${escapeHtml(booking.customerPhone)}</div></td>
        <td class="py-3 px-4"><div class="text-xs font-bold text-slate-800">${escapeHtml(booking.bookType)}</div><div class="text-[10px] text-slate-400">${escapeHtml(booking.itemName)} (${escapeHtml(booking.itemId)})</div><div class="text-[10px] text-slate-400">${escapeHtml(displayDate(booking.bookDate))}${booking.checkOutDate ? ` - ${escapeHtml(displayDate(booking.checkOutDate))}` : ''}</div></td>
        ${adminCell(`RM ${Number(booking.rate || 0).toFixed(2)}`, 'text-right font-mono text-xs font-bold')}
        <td class="py-3 px-4 text-center">${bookingStatusBadge(booking.displayStatus || booking.bookStatus)}</td>
        <td class="py-3 px-4 text-right">${actions}</td>
      </tr>`;
    }).join(''));

    renderRows('admin-payment-list', 'admin-payments-empty', payments.map((payment) => `<tr data-action="open-payment-detail" data-payment-id="${escapeHtml(payment.paymentID)}" data-searchable class="border-b border-slate-50 text-slate-600 hover:bg-slate-50 cursor-pointer transition duration-150" title="Click to view full details / manage payment status">
      ${adminCell(payment.paymentID, 'font-mono text-xs font-bold text-indigo-600')}
      ${adminCell(payment.bookID, 'font-mono text-xs')}
      ${adminCell(payment.custName, 'text-xs font-semibold')}
      ${adminCell(payment.itemName || payment.description || 'N/A', 'text-xs')}
      ${adminCell(displayDate(payment.paymentDate), 'text-xs')}
      ${adminCell(payment.paymentMethod, 'text-xs')}
      <td class="py-3 px-4 text-center">${adminStatus(payment.paymentStatus)}</td>
    </tr>`).join(''));

    renderRows('admin-invoice-list', 'admin-invoices-empty', invoices.map((invoice) => `<tr class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
      ${adminCell(invoice.invoiceID, 'font-mono text-xs font-bold text-indigo-600')}
      ${adminCell(invoice.bookID, 'font-mono text-xs')}
      ${adminCell(displayDate(invoice.invoiceDate), 'text-xs')}
      ${adminCell(invoice.description, 'text-xs')}
      ${adminCell(invoice.paymentMethod, 'text-xs')}
    </tr>`).join(''));

    renderRows('admin-schedules', 'admin-schedules-empty', schedules.map((schedule) => `<tr data-schedule-row="${escapeHtml(schedule.scheduleID)}" data-searchable class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
      ${adminCell(schedule.scheduleID, 'font-mono text-xs text-indigo-600 font-bold')}
      ${adminCell(displayDate(schedule.date), 'text-xs')}
      ${adminCell(schedule.staffName, 'text-xs font-semibold text-slate-800')}
      <td class="py-3 px-4 text-xs" data-schedule-type="${escapeHtml(schedule.scheduleID)}"><span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">${escapeHtml(schedule.shiftType)}</span></td>
      ${adminCell(`${schedule.shiftTime} / ${schedule.totalHours || '08:00'} hrs`, 'text-xs font-mono')}
      <td class="py-2 px-4 text-right"><span data-schedule-actions="${escapeHtml(schedule.scheduleID)}" class="inline-flex items-center gap-2"><button type="button" data-action="edit-schedule" data-schedule-id="${escapeHtml(schedule.scheduleID)}" class="p-1 text-slate-400 hover:text-indigo-600 transition cursor-pointer">Edit</button><button type="button" data-action="delete-schedule" data-schedule-id="${escapeHtml(schedule.scheduleID)}" class="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer">Delete</button></span></td>
    </tr>`).join(''));

    renderRows('admin-staff-list', 'admin-staff-empty', staff.map((member) => `<tr data-searchable data-staff-row="${escapeHtml(member.staffID)}" class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
      ${adminCell(member.staffID, 'font-mono text-xs text-indigo-600 font-bold')}
      ${adminCell(member.staffName, 'text-xs font-semibold text-slate-800')}
      ${adminCell(member.staffPosition, 'text-xs')}
      ${adminCell(member.userName, 'text-xs font-mono')}
      ${adminCell(member.password, 'text-xs font-mono')}
      <td class="py-2 px-4 text-right"><span data-staff-actions="${escapeHtml(member.staffID)}" class="inline-flex items-center gap-2"><button type="button" data-action="edit-staff" data-staff-id="${escapeHtml(member.staffID)}" class="p-1 text-slate-400 hover:text-indigo-600 transition cursor-pointer" title="Edit credentials">Edit</button><button type="button" data-action="revoke-staff" data-staff-id="${escapeHtml(member.staffID)}" data-confirm="Are you sure you want to revoke this staff member's contract enrollment? All associated logins will be disabled." class="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer" title="Revoke enrollment">Revoke</button></span></td>
    </tr>`).join(''));

    renderRows('admin-leave-list', 'admin-leaves-empty', leaves.map((leave) => `<tr data-searchable data-leave-id="${escapeHtml(leave.leaveID)}" class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
      ${adminCell(leave.leaveID, 'font-mono text-xs text-indigo-600 font-bold')}
      ${adminCell(leave.staffName, 'text-xs font-semibold text-slate-800')}
      ${adminCell(leave.leaveStart && leave.leaveEnd ? `${displayDate(leave.leaveStart)} - ${displayDate(leave.leaveEnd)}` : displayDate(leave.leaveDate), 'text-xs')}
      ${adminCell(leave.leaveReason, 'text-xs italic text-slate-500')}
      ${adminCell(`${leave.leaveDuration} Day(s)`, 'text-xs text-center')}
      <td class="py-3 px-4">${leave.attachment ? `<button type="button" data-action="show-attachment" data-leave-id="${escapeHtml(leave.leaveID)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded text-[11px] transition cursor-pointer">View Document</button>` : '<span class="text-xs text-slate-400">None</span>'}</td>
      <td class="py-3 px-4">${adminStatus(leave.leaveStatus)}</td>
      <td class="py-3 px-4 text-right">${leave.leaveStatus === 'pending' ? `<span class="inline-flex gap-2"><button type="button" data-action="approve-leave" data-leave-id="${escapeHtml(leave.leaveID)}" class="px-2.5 py-1 bg-emerald-700 text-white rounded font-medium cursor-pointer text-[11px]">Approve</button><button type="button" data-action="reject-leave" data-leave-id="${escapeHtml(leave.leaveID)}" class="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded font-medium cursor-pointer text-[11px]">Reject</button></span>` : ''}</td>
    </tr>`).join(''));

    renderRows('admin-attendance-list', 'admin-attendance-empty', attendance.map((record) => `<tr data-searchable data-attendance-row="${escapeHtml(record.attendanceID)}" class="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
      ${adminCell(record.attendanceID, 'font-mono text-xs text-indigo-600 font-bold')}
      ${adminCell(record.staffID, 'font-mono text-xs')}
      ${adminCell(displayDate(record.attendDate), 'text-xs')}
      ${adminCell(record.staffName, 'text-xs font-semibold text-slate-800')}
      ${adminCell(record.checkInTime || '-', 'text-xs font-mono')}
      ${adminCell(record.checkInOut || '-', 'text-xs font-mono')}
      <td class="py-2 px-4">${record.selfie ? `<button type="button" data-action="show-selfie" data-attendance-id="${escapeHtml(record.attendanceID)}" class="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer">View</button>` : '<span class="text-xs text-slate-400">N/A</span>'}</td>
      <td class="py-2 px-4" data-attendance-status="${escapeHtml(record.attendanceID)}">${adminStatus(record.attendStatus)}</td>
      <td class="py-2 px-4 text-right"><span data-attendance-actions="${escapeHtml(record.attendanceID)}" class="inline-flex gap-2"><button type="button" data-action="edit-attendance" data-attendance-id="${escapeHtml(record.attendanceID)}" class="p-1 text-slate-400 hover:text-indigo-600 transition cursor-pointer">Edit</button></span></td>
      ${adminCell(record.absentReason || '-', 'text-xs text-slate-500')}
    </tr>`).join(''));

    document.querySelectorAll('#admin-shift-staff, #admin-attendance-staff').forEach((select) => {
      const selected = select.value;
      select.innerHTML = '<option value="">Select staff</option>' + staff.map((member) =>
        `<option value="${escapeHtml(member.staffID)}">${escapeHtml(member.staffName)} (${escapeHtml(member.staffPosition)})</option>`).join('');
      if (selected) select.value = selected;
    });
  }

  async function initializeAdminPortal() {
    if (app.dataset.screen !== 'admin') return;
    const name = profile?.adminName || 'Hotel Admin';
    const email = profile?.adminEmail || 'admin@uitm.edu.my';
    const nameHost = document.getElementById('admin-profile-name');
    const emailHost = document.getElementById('admin-profile-email');
    if (nameHost) nameHost.textContent = name;
    if (emailHost) emailHost.textContent = email;
    try {
      const [bookings, payments, invoices, schedules, staff, leaves, attendance] = await Promise.all([
        request('/api/bookings/all'),
        request('/api/payments/all'),
        request('/api/invoices/all'),
        request('/api/schedule/all'),
        request('/api/staff/all'),
        request('/api/leave/all'),
        request('/api/attendance/all')
      ]);
      adminData = { bookings, payments, invoices, schedules, staff, leaves, attendance };
      renderAdminTables();
    } catch (error) {
      setAdminMessage(error.message || 'Unable to load administrative records.', 'error');
    }
  }

  async function adminMutation(url, method, values, successText) {
    try {
      const result = await request(url, {
        method,
        headers: values ? { 'Content-Type': 'application/json' } : undefined,
        body: values ? JSON.stringify(values) : undefined
      });
      setAdminMessage(result.message || successText, 'success');
      await initializeAdminPortal();
    } catch (error) {
      setAdminMessage(error.message || 'The requested change could not be saved.', 'error');
    }
  }

  function showAdminPayment(paymentId) {
    selectedPayment = adminData.payments.find((payment) => String(payment.paymentID) === String(paymentId));
    if (!selectedPayment) return;
    const values = {
      'admin-payment-detail-id': selectedPayment.paymentID,
      'admin-payment-detail-booking': selectedPayment.bookID,
      'admin-payment-detail-customer': selectedPayment.custName,
      'admin-payment-detail-description': selectedPayment.itemName || selectedPayment.description || 'N/A',
      'admin-payment-detail-rate': `RM ${Number(selectedPayment.rate || 0).toFixed(2)}`,
      'admin-payment-detail-date': displayDate(selectedPayment.paymentDate),
      'admin-payment-detail-method': selectedPayment.paymentMethod,
      'admin-payment-detail-remarks': selectedPayment.remarks || ''
    };
    Object.entries(values).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value ?? '';
    });
    const remarks = document.getElementById('admin-payment-detail-remarks-host');
    remarks?.classList.toggle('hidden', !selectedPayment.remarks);
    const status = document.getElementById('admin-payment-detail-status');
    if (status) {
      status.textContent = String(selectedPayment.paymentStatus || 'pending');
      status.className = `inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${selectedPayment.paymentStatus === 'verified' ? 'bg-emerald-50 text-emerald-700' : selectedPayment.paymentStatus === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-100 text-amber-700'}`;
    }
    document.getElementById('admin-payment-detail-actions')?.classList.toggle('hidden', selectedPayment.paymentStatus !== 'pending');
    document.getElementById('admin-payment-detail-modal')?.classList.remove('hidden');
  }

  async function handleAdminAction(action, button) {
    if (app.dataset.screen !== 'admin') return false;
    if (action === 'open-admin-dashboard-tab') {
      const targetTab = [...document.querySelectorAll('#screen-admin nav [data-tab]')]
        .find((tab) => tab.dataset.tab === button.dataset.targetTab);
      if (!targetTab) return false;
      targetTab.click();
      return true;
    }
    const bookingId = button.dataset.bookingId || button.closest('[data-booking-row]')?.dataset.bookingRow;
    const scheduleId = button.dataset.scheduleId || button.closest('[data-schedule-row]')?.dataset.scheduleRow;
    const staffId = button.dataset.staffId || button.closest('[data-staff-row]')?.dataset.staffRow;
    const leaveId = button.dataset.leaveId || button.closest('[data-leave-id]')?.dataset.leaveId;
    const attendanceId = button.dataset.attendanceId || button.closest('[data-attendance-row]')?.dataset.attendanceRow;
    const targetBookingId = button.closest('[data-booking-edit]')?.dataset.bookingEdit || bookingId;
    const targetBooking = adminData.bookings.find((item) => String(item.bookID) === String(targetBookingId));
    if (['request-cancel-booking', 'confirm-cancel-booking', 'edit-booking', 'save-booking-dates'].includes(action)
        && targetBooking && adminBookingIsReadOnly(targetBooking)) {
      renderAdminTables();
      return true;
    }

    if (action === 'close-selfie-lightbox') {
      document.getElementById('admin-selfie-lightbox')?.classList.add('hidden');
    } else if (action === 'close-attachment-lightbox') {
      document.getElementById('admin-attachment-lightbox')?.classList.add('hidden');
    } else if (action === 'close-payment-detail') {
      document.getElementById('admin-payment-detail-modal')?.classList.add('hidden');
    } else if (action === 'open-payment-detail') {
      showAdminPayment(button.dataset.paymentId || button.closest('[data-payment-id]')?.dataset.paymentId);
    } else if (action === 'approve-payment' || action === 'reject-payment') {
      if (!selectedPayment) return true;
      let reason = '';
      if (action === 'reject-payment') {
        reason = window.prompt(button.dataset.prompt || 'Enter payment rejection & booking cancellation reason:')?.trim() || '';
        if (!reason) {
          if (reason === '') setAdminMessage(button.dataset.requiredMessage || 'A cancellation reason is required to reject the payment.', 'error');
          return true;
        }
      }
      await adminMutation(`/api/payments/${encodeURIComponent(selectedPayment.paymentID)}/verify`, 'PATCH',
        { status: action === 'approve-payment' ? 'verified' : 'rejected', reason },
        action === 'approve-payment' ? 'Payment verified successfully.' : 'Payment rejected successfully.');
      document.getElementById('admin-payment-detail-modal')?.classList.add('hidden');
    } else if (action === 'request-cancel-booking') {
      const actions = document.querySelector(`[data-booking-actions="${CSS.escape(bookingId || '')}"]`);
      const template = document.getElementById('admin-booking-cancel-template');
      if (actions && template) {
        actions.innerHTML = template.innerHTML;
        actions.querySelectorAll('[data-action]').forEach((item) => { item.dataset.bookingId = bookingId; });
      }
    } else if (action === 'confirm-cancel-booking') {
      await adminMutation(`/api/bookings/${encodeURIComponent(bookingId || '')}/status`, 'PATCH', { status: 'cancelled' }, 'Booking cancelled successfully.');
    } else if (action === 'dismiss-cancel-booking') {
      renderAdminTables();
    } else if (action === 'edit-booking') {
      if (document.querySelector('[data-booking-edit]')) document.querySelector('[data-booking-edit]').remove();
      const booking = adminData.bookings.find((item) => String(item.bookID) === String(bookingId));
      const row = document.querySelector(`[data-booking-row="${CSS.escape(bookingId || '')}"]`);
      const template = document.getElementById('admin-booking-edit-template');
      if (booking && row && template) {
        const editRow = template.content.firstElementChild.cloneNode(true);
        editRow.dataset.bookingEdit = booking.bookID;
        editRow.querySelector('[name="bookDate"]').value = String(booking.bookDate || '').slice(0, 10);
        editRow.querySelector('[name="checkOutDate"]').value = String(booking.checkOutDate || booking.bookDate || '').slice(0, 10);
        row.after(editRow);
      }
    } else if (action === 'cancel-booking-edit') {
      button.closest('[data-booking-edit]')?.remove();
    } else if (action === 'save-booking-dates') {
      const editRow = button.closest('[data-booking-edit]');
      const booking = adminData.bookings.find((item) => String(item.bookID) === String(editRow?.dataset.bookingEdit));
      const bookDate = editRow?.querySelector('[name="bookDate"]')?.value || '';
      const checkOutDate = booking?.bookType === 'room' ? editRow?.querySelector('[name="checkOutDate"]')?.value || '' : bookDate;
      await adminMutation(`/api/bookings/${encodeURIComponent(editRow?.dataset.bookingEdit || '')}/date`, 'PATCH', { bookDate, checkOutDate }, 'Booking dates updated successfully.');
    } else if (action === 'approve-leave' || action === 'reject-leave') {
      await adminMutation(`/api/leave/${encodeURIComponent(leaveId || '')}/approve`, 'PATCH',
        { status: action === 'approve-leave' ? 'approved' : 'rejected' },
        action === 'approve-leave' ? 'Leave application approved.' : 'Leave application rejected.');
    } else if (action === 'show-attachment') {
      const leave = adminData.leaves.find((item) => String(item.leaveID) === String(leaveId));
      const preview = document.getElementById('admin-attachment-preview');
      if (leave?.attachment && preview) {
        const isPdf = /^data:application\/pdf;base64,/i.test(leave.attachment);
        const isImage = /^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(leave.attachment);
        if (!isPdf && !isImage) {
          setAdminMessage('The attachment format is not supported.', 'error');
          return true;
        }
        const attachment = document.createElement(isPdf ? 'iframe' : 'img');
        attachment.className = isPdf
          ? 'w-full min-h-[420px] rounded-xl'
          : 'max-h-[70vh] max-w-full rounded-xl object-contain';
        attachment.title = 'Leave attachment';
        if (!isPdf) attachment.alt = 'Leave attachment';
        attachment.src = leave.attachment;
        preview.replaceChildren(attachment);
        document.getElementById('admin-attachment-lightbox')?.classList.remove('hidden');
      }
    } else if (action === 'show-selfie') {
      const record = adminData.attendance.find((item) => String(item.attendanceID) === String(attendanceId));
      const image = document.getElementById('admin-selfie-image');
      if (record?.selfie && image) {
        image.src = record.selfie;
        document.getElementById('admin-selfie-lightbox')?.classList.remove('hidden');
      }
    } else if (action === 'edit-staff') {
      const member = adminData.staff.find((item) => String(item.staffID) === String(staffId));
      if (!member) return true;
      editingStaffId = member.staffID;
      document.getElementById('admin-editing-staff-id').value = member.staffID;
      document.getElementById('admin-staff-name').value = member.staffName || '';
      document.getElementById('admin-staff-position').value = member.staffPosition || '';
      document.getElementById('admin-staff-login-fields')?.classList.add('hidden');
      document.getElementById('admin-staff-submit')?.classList.add('hidden');
      document.getElementById('admin-staff-update')?.classList.remove('hidden');
      document.getElementById('admin-staff-cancel-edit')?.classList.remove('hidden');
      const title = document.getElementById('admin-staff-form-title');
      if (title) title.innerHTML = 'Update Staff Details';
    } else if (action === 'update-staff') {
      if (!editingStaffId) return true;
      const staffName = document.getElementById('admin-staff-name').value.trim();
      const staffPosition = document.getElementById('admin-staff-position').value;
      await adminMutation(`/api/staff/${encodeURIComponent(editingStaffId)}`, 'PUT', { staffName, staffPosition }, 'Staff credentials adjusted successfully.');
      resetStaffEdit();
    } else if (action === 'cancel-staff-edit') {
      resetStaffEdit();
    } else if (action === 'revoke-staff') {
      const message = button.dataset.confirm || 'Are you sure you want to revoke this staff member?';
      if (window.confirm(message)) await adminMutation(`/api/staff/${encodeURIComponent(staffId || '')}`, 'DELETE', null, 'Contract enrollment revoked successfully.');
    } else if (action === 'edit-schedule') {
      const schedule = adminData.schedules.find((item) => String(item.scheduleID) === String(scheduleId));
      if (!schedule) return true;
      editingScheduleId = schedule.scheduleID;
      const typeCell = document.querySelector(`[data-schedule-type="${CSS.escape(scheduleId || '')}"]`);
      const actions = document.querySelector(`[data-schedule-actions="${CSS.escape(scheduleId || '')}"]`);
      if (typeCell) typeCell.innerHTML = `<select data-edit-shift-type class="px-2 py-1 border border-slate-200 rounded-lg text-xs font-semibold bg-white"><option>Morning Shift</option><option>Evening Shift</option><option>Night Shift</option></select>`;
      const typeSelect = typeCell?.querySelector('[data-edit-shift-type]');
      if (typeSelect) typeSelect.value = schedule.shiftType;
      if (actions) actions.innerHTML = `<button type="button" data-action="update-schedule" data-schedule-id="${escapeHtml(scheduleId)}" class="px-2 py-1 bg-emerald-600 text-white rounded text-xs font-semibold">Save</button><button type="button" data-action="cancel-schedule-edit" data-schedule-id="${escapeHtml(scheduleId)}" class="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">Cancel</button>`;
    } else if (action === 'update-schedule') {
      const schedule = adminData.schedules.find((item) => String(item.scheduleID) === String(scheduleId || editingScheduleId));
      const shiftType = document.querySelector(`[data-schedule-type="${CSS.escape(scheduleId || editingScheduleId || '')}"] [data-edit-shift-type]`)?.value;
      if (!schedule || !shiftType) return true;
      const shifts = {
        'Morning Shift': ['08:00', '16:00'],
        'Evening Shift': ['16:00', '00:00'],
        'Night Shift': ['00:00', '08:00']
      };
      const [startShift, endShift] = shifts[shiftType];
      await adminMutation(`/api/schedule/${encodeURIComponent(schedule.scheduleID)}`, 'PATCH',
        { shiftType, startShift, endShift, shiftTime: `${startShift} - ${endShift}`, totalHours: '08:00' }, 'Shift type updated successfully!');
      editingScheduleId = null;
    } else if (action === 'cancel-schedule-edit') {
      editingScheduleId = null;
      renderAdminTables();
    } else if (action === 'delete-schedule') {
      if (window.confirm('Are you sure you want to delete this shift schedule?')) {
        await adminMutation(`/api/schedule/${encodeURIComponent(scheduleId || '')}`, 'DELETE', null, 'Shift schedule deleted from list.');
      }
    } else if (action === 'edit-attendance') {
      const record = adminData.attendance.find((item) => String(item.attendanceID) === String(attendanceId));
      const statusCell = document.querySelector(`[data-attendance-status="${CSS.escape(attendanceId || '')}"]`);
      const actions = document.querySelector(`[data-attendance-actions="${CSS.escape(attendanceId || '')}"]`);
      if (!record || !statusCell || !actions) return true;
      editingAttendanceId = record.attendanceID;
      statusCell.innerHTML = '<select data-edit-attendance-status class="px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white"><option value="present">present</option><option value="absent">absent</option></select>';
      statusCell.querySelector('select').value = record.attendStatus;
      actions.innerHTML = `<button type="button" data-action="update-attendance" data-attendance-id="${escapeHtml(attendanceId)}" class="px-2 py-1 bg-emerald-600 text-white rounded text-xs">Save</button><button type="button" data-action="cancel-attendance-edit" data-attendance-id="${escapeHtml(attendanceId)}" class="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">Cancel</button>`;
    } else if (action === 'update-attendance') {
      const status = document.querySelector(`[data-attendance-status="${CSS.escape(attendanceId || editingAttendanceId || '')}"] [data-edit-attendance-status]`)?.value;
      if (status) await adminMutation(`/api/attendance/${encodeURIComponent(attendanceId || editingAttendanceId)}/status`, 'PATCH', { attendStatus: status }, `Attendance status updated to: ${status}`);
      editingAttendanceId = null;
    } else if (action === 'cancel-attendance-edit') {
      editingAttendanceId = null;
      renderAdminTables();
    } else {
      return false;
    }
    return true;
  }

  function resetStaffEdit() {
    editingStaffId = null;
    const form = document.getElementById('admin-staff-form');
    form?.reset();
    const id = document.getElementById('admin-editing-staff-id');
    if (id) id.value = '';
    document.getElementById('admin-staff-login-fields')?.classList.remove('hidden');
    document.getElementById('admin-staff-submit')?.classList.remove('hidden');
    document.getElementById('admin-staff-update')?.classList.add('hidden');
    document.getElementById('admin-staff-cancel-edit')?.classList.add('hidden');
    const title = document.getElementById('admin-staff-form-title');
    if (title) title.innerHTML = 'Enroll New Staff';
  }

  function customerStatus(status) {
    return bookingStatusBadge(status);
  }

  function customerHistoryBookingStatus(booking) {
    return customerStatus(booking.displayStatus || booking.bookStatus);
  }

  function customerPaymentStatus(status) {
    const labels = {
      verified: 'Successful',
      rejected: 'Unsuccessful',
      timeout: 'Timeout',
      cancelled: 'Cancelled',
      refunded: 'Refunded',
      forfeited: 'No Refund'
    };
    const styles = {
      verified: 'bg-emerald-50 text-emerald-700',
      rejected: 'bg-rose-50 text-rose-700',
      timeout: 'bg-amber-50 text-amber-700',
      cancelled: 'bg-slate-100 text-slate-600',
      refunded: 'bg-sky-50 text-sky-700',
      forfeited: 'bg-rose-50 text-rose-700'
    };
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${styles[status] || 'bg-amber-50 text-amber-700'}">${labels[status] || 'Pending'}</span>`;
  }

  function getHallCapacity(name) {
    const capacities = {
      'dewan sri impian': 300,
      'dewan seri budiman (grand ballroom)': 300,
      'dewan puspa sari': 40,
      'dewan puspasari': 40,
      'dewan tulip event hall': 40,
      'dewan cempaka sari': 40,
      'bilik seminar mawar': 40,
      'meranti grill': 30
    };
    const capacity = capacities[String(name || '').trim().toLowerCase()];
    if (capacity) return `${capacity} pax`;
    return '';
  }

  function setFeedbackRating(value) {
    const form = document.getElementById('feedback-form');
    const input = form?.querySelector('[name="feedbackRating"]');
    if (input) input.value = String(value);
    form?.querySelectorAll('[data-action="set-feedback-rating"]').forEach((button) => {
      const active = Number(button.dataset.rating) <= value;
      button.textContent = active ? '★' : '☆';
      button.classList.toggle('text-amber-400', active);
      button.classList.toggle('text-slate-300', !active);
      button.setAttribute('aria-pressed', active && Number(button.dataset.rating) === value ? 'true' : 'false');
    });
  }

  function updateCustomerBookingType() {
    const select = document.getElementById('booking-type');
    if (!select) return;
    const kind = select.selectedOptions[0]?.dataset.bookingType || 'room';
    const typeInput = document.getElementById('availability-type');
    const bookType = document.getElementById('bookType');
    if (typeInput) typeInput.value = kind;
    if (bookType) bookType.value = kind;
    document.querySelectorAll('[data-room-only]').forEach((element) => {
      element.hidden = kind !== 'room';
      element.classList.toggle('hidden', kind !== 'room');
    });
    document.querySelectorAll('[data-hall-only]').forEach((element) => {
      element.hidden = kind !== 'hall';
      element.classList.toggle('hidden', kind !== 'hall');
    });
    return kind;
  }

  function resetCustomerAvailability() {
    customerAvailable = [];
    customerAvailabilitySearched = false;
    renderCustomerAvailable();
    const error = document.getElementById('customer-error');
    if (error) { error.textContent = ''; error.hidden = true; error.classList.add('hidden'); }
  }

  function customerIsPast(booking) {
    const end = booking.checkOutDate || booking.bookDate;
    return Boolean(end) && end < new Date().toISOString().slice(0, 10);
  }

  function customerCanCancel(booking) {
    if (booking.bookStatus === 'cancelled' || !booking.bookDate) return false;
    const checkIn = new Date(`${booking.bookDate}T${booking.checkInTime || '00:00'}`);
    return !Number.isNaN(checkIn.getTime()) && checkIn > new Date();
  }

  function setCustomerNotice(text, kind = 'success') {
    showMessage(document.getElementById(kind === 'error' ? 'customer-error' : 'customer-success'), text, kind);
    const other = document.getElementById(kind === 'error' ? 'customer-success' : 'customer-error');
    if (other) { other.textContent = ''; other.hidden = true; other.classList.add('hidden'); }
  }

  function customerTemplate(id) {
    return document.getElementById(id)?.content?.firstElementChild?.cloneNode(true) || null;
  }

  function fillCustomerFields(root, values) {
    Object.entries(values).forEach(([name, value]) => {
      const field = root.querySelector(`[data-field="${name}"]`);
      if (field) field.textContent = value ?? '';
    });
  }

  function bookingDates(booking) {
    const start = displayDate(booking.bookDate);
    const end = booking.checkOutDate && booking.checkOutDate !== booking.bookDate
      ? ` to ${displayDate(booking.checkOutDate)}` : '';
    return `${start}${end}`;
  }

  function customerRoomCategory(type) {
    const categories = {
      'super real twins': 'Super Real Twins',
      'deluxe twin room': 'Super Real Twins',
      'super real king': 'Super Real King',
      'deluxe queen room': 'Super Real King',
      'standard single room': 'Super Real King',
      suite: 'Suite',
      'superior suite': 'Suite',
      'family suite room': 'Suite',
      'family room': 'Family Room',
      'family executive room': 'Family Room'
    };
    return categories[String(type || '').trim().toLowerCase()] || '';
  }

  function customerItemRate(item, type) {
    if (type === 'room') {
      const category = customerRoomCategory(item.type);
      return category === 'Super Real Twins' ? 80 : category === 'Super Real King' ? 110
        : category === 'Suite' ? 200 : 250;
    }
    const hallRates = {
      'dewan sri impian': 500,
      'dewan puspa sari': 180,
      'dewan puspasari': 180,
      'dewan cempaka sari': 180,
      'meranti grill': 200
    };
    return hallRates[String(item.name || '').trim().toLowerCase()] || 180;
  }

  function customerItemDescription(item, type) {
    if (type !== 'room') return `Elite hospitality environment equipped with modern utility setups. Capacity: ${getHallCapacity(item.name)}.`;
    const category = customerRoomCategory(item.type);
    if (category === 'Super Real Twins') return 'Premium dual twin bedding perfectly tailored for optimal comfort. Located on Levels 1 and 2.';
    if (category === 'Super Real King') return 'Elite layout featuring a premium king-sized bed, ambient lighting, and elegant workspaces.';
    if (category === 'Suite') return 'Top-tier executive layout with separating living area, luxury toiletries, and complimentary bar.';
    return 'Spacious setup for families and group travelers with customized bedding arrangements.';
  }

  function customerItemImage(item, type) {
    if (type === 'room') {
      const roomImages = {
        'Super Real Twins': 'superrealtwin.jpg',
        'Super Real King': 'superrealking.jpeg',
        Suite: 'suite.jpg',
        'Family Room': 'familyroom.JPEG'
      };
      const name = customerRoomCategory(item.type) || item.type;
      const image = roomImages[name];
      return image ? `${contextPath}/assets/roomhalls/${image}` : `${contextPath}/assets/images/Logo.png`;
    }
    const hallImages = {
      'dewan cempaka sari': 'CempakaSari.jpeg',
      'dewan puspa sari': 'CempakaSari.jpeg',
      'dewan puspasari': 'CempakaSari.jpeg',
      'dewan sri impian': 'SriImpian.jpeg',
      'meranti grill': 'MerantiGrill.jpeg',
      'dewan seri budiman (grand ballroom)': 'SriImpian.jpeg',
      'dewan tulip event hall': 'CempakaSari.jpeg',
      'bilik seminar mawar': 'CempakaSari.jpeg'
    };
    const name = String(item.name || '').trim().toLowerCase();
    const image = hallImages[name];
    return image ? `${contextPath}/assets/roomhalls/${image}` : `${contextPath}/assets/images/Logo.png`;
  }

  function renderCustomerAvailable() {
    const list = document.getElementById('available-items-list');
    const empty = document.getElementById('booking-empty-state');
    const bookingType = document.getElementById('availability-type')?.value || 'room';
    const selectedType = document.getElementById('booking-type')?.value || '';
    const items = customerAvailable.filter((item) => bookingType === 'hall' || customerRoomCategory(item.type) === selectedType);
    if (!list || !empty) return;
    const hasAvailableItems = items.some((item) => item.isAvailable);
    const showList = customerAvailabilitySearched ? hasAvailableItems : true;
    const showEmpty = customerAvailabilitySearched ? !hasAvailableItems : items.length === 0;
    list.hidden = !showList;
    list.classList.toggle('hidden', !showList);
    empty.hidden = !showEmpty;
    empty.classList.toggle('hidden', !showEmpty);
    const emptyTitle = document.getElementById('booking-empty-title');
    const emptyHelp = document.getElementById('booking-empty-help');
    if (emptyTitle) emptyTitle.textContent = customerAvailabilitySearched
      ? 'No matching rooms are available for these search details.'
      : 'Choose your booking details, then click Search.';
    if (emptyHelp) emptyHelp.textContent = customerAvailabilitySearched
      ? 'Try different dates or choose another booking type.'
      : 'Availability will appear here after you search.';
    list.innerHTML = '';
    items.forEach((item) => {
      const card = customerTemplate('available-item-template');
      if (!card) return;
      const type = bookingType;
      const id = type === 'room' ? item.roomID : item.hallID;
      const name = type === 'room' ? customerRoomCategory(item.type) || item.type : item.name;
      const rate = customerItemRate(item, type);
      const duration = type === 'room'
        ? Math.max(1, Math.ceil((new Date(`${document.getElementById('checkOutDate')?.value}T00:00:00`) - new Date(`${document.getElementById('bookDate')?.value}T00:00:00`)) / 86400000))
        : 1;
      const description = customerItemDescription(item, type);
      const image = card.querySelector('[data-field="image"]');
      if (image) { image.src = customerItemImage(item, type); image.alt = name; }
      fillCustomerFields(card, {
        title: type === 'room' ? `${name} (Room ${id})` : name,
        'item-id': `ID: ${id}`,
        description,
        rate: `RM ${rate}`,
        'rate-unit': type === 'room' ? '/ night' : '/ event',
        'total-rate': type === 'room' ? `Total (${duration} Nights): RM ${rate * duration}` : `Total Rate: RM ${rate}`
      });
      card.dataset.itemId = id;
      card.dataset.itemType = type;
      const bookButton = card.querySelector('[data-action="confirm-booking"]');
      if (bookButton) {
        bookButton.dataset.itemId = id;
        bookButton.dataset.itemType = type;
        bookButton.disabled = !item.isAvailable;
        bookButton.classList.toggle('opacity-50', !item.isAvailable);
      }
      const availabilityError = card.querySelector('[data-field="availability-error"]');
      if (availabilityError) {
        availabilityError.textContent = `🔴 E1: Selected ${type === 'room' ? 'Room' : 'Hall'} is not available for the chosen date and time.`;
        availabilityError.hidden = Boolean(item.isAvailable);
      }
      list.appendChild(card);
    });
  }

  function renderCustomerBookings() {
    const activeList = document.getElementById('active-bookings-list');
    const activeEmpty = document.getElementById('active-bookings-empty');
    const active = customerBookings.filter((booking) => booking.bookStatus !== 'cancelled' && !customerIsPast(booking));
    if (activeList && activeEmpty) {
      activeList.innerHTML = '';
      activeEmpty.hidden = active.length > 0;
      active.forEach((booking) => {
        const card = customerTemplate('active-booking-template');
        if (!card) return;
        card.dataset.bookingId = booking.bookID;
        fillCustomerFields(card, {
          bookID: `[${booking.bookID}]`,
          itemName: booking.itemName,
          dates: bookingDates(booking),
          rate: `RM ${booking.rate}`
        });
        const status = card.querySelector('[data-field="status"]');
        if (status) status.outerHTML = customerStatus(booking.displayStatus || booking.bookStatus).replace('<span ', '<span data-field="status" ');
        const hold = card.querySelector('[data-field="hold-timer"]');
        if (customerHoldActive && customerSelectedBooking?.bookID === booking.bookID && hold) {
          hold.hidden = false;
          hold.textContent = `${Math.floor(customerHoldSeconds / 60)}m ${customerHoldSeconds % 60}s`;
        }
        card.querySelectorAll('[data-action="view-booking"], [data-action="open-payment"]').forEach((button) => {
          button.dataset.bookingId = booking.bookID;
        });
        if (booking.bookStatus !== 'pending_payment') card.querySelector('[data-action="open-payment"]')?.remove();
        activeList.appendChild(card);
      });
    }

    const pastList = document.getElementById('past-bookings-list');
    const pastEmpty = document.getElementById('past-bookings-empty');
    const past = customerBookings.filter((booking) => booking.bookStatus === 'cancelled' || customerIsPast(booking));
    if (pastList && pastEmpty) {
      pastList.innerHTML = '';
      pastEmpty.hidden = past.length > 0;
      past.forEach((booking) => {
        const card = customerTemplate('past-booking-template');
        if (!card) return;
        card.dataset.bookingId = booking.bookID;
        fillCustomerFields(card, {
          bookID: `[${booking.bookID}]`,
          itemName: booking.itemName,
          dates: bookingDates(booking),
          rate: `RM ${booking.rate}`
        });
        const status = card.querySelector('[data-field="status"]');
        if (status) {
          status.outerHTML = customerHistoryBookingStatus(booking).replace('<span ', '<span data-field="status" ');
        }
        const view = card.querySelector('[data-action="view-booking"]');
        if (view) view.dataset.bookingId = booking.bookID;
        pastList.appendChild(card);
      });
    }
    const profileBookings = document.getElementById('profile-booking-history-list');
    if (profileBookings) {
      profileBookings.innerHTML = `<table class="w-full text-left text-xs"><thead><tr class="border-b border-slate-200 text-slate-400 uppercase tracking-widest font-bold"><th class="py-3 px-4">Booking ID</th><th class="py-3 px-4">Item Name</th><th class="py-3 px-4">Reservation Dates</th><th class="py-3 px-4">Rate</th><th class="py-3 px-4">Status</th></tr></thead><tbody>${customerBookings.map((booking) => `<tr class="border-b border-slate-50 text-slate-600"><td class="py-3 px-4 font-mono font-bold text-indigo-600">${escapeHtml(booking.bookID)}</td><td class="py-3 px-4 font-semibold text-slate-800">${escapeHtml(booking.itemName)}</td><td class="py-3 px-4">${escapeHtml(bookingDates(booking))}</td><td class="py-3 px-4 font-bold">RM ${escapeHtml(booking.rate)}</td><td class="py-3 px-4">${customerHistoryBookingStatus(booking)}</td></tr>`).join('')}</tbody></table>`;
    }
  }

  function renderCustomerPayments() {
    const historyList = document.getElementById('payment-history-list');
    const historyEmpty = document.getElementById('payment-history-empty');
    if (historyEmpty) historyEmpty.hidden = customerPayments.length > 0;
    if (historyList) {
      historyList.innerHTML = `<table class="w-full text-left text-xs"><thead><tr class="border-b border-slate-200 text-slate-400 uppercase tracking-widest font-bold"><th class="py-2.5 px-4">Pay ID</th><th class="py-2.5 px-4">Booking ID</th><th class="py-2.5 px-4">Description</th><th class="py-2.5 px-4">Submitted</th><th class="py-2.5 px-4">Method</th><th class="py-2.5 px-4 text-center">Status</th></tr></thead><tbody>${customerPayments.map((payment) => `<tr data-action="open-payment-detail" data-payment-id="${escapeHtml(payment.paymentID)}" data-payment-filterable class="border-b border-slate-50 text-slate-600 hover:bg-slate-50 cursor-pointer"><td class="py-3 px-4 font-mono font-bold text-slate-700">${escapeHtml(payment.paymentID)}</td><td class="py-3 px-4 font-mono text-indigo-600 font-semibold">${escapeHtml(payment.bookID)}</td><td class="py-3 px-4 font-medium text-slate-800">${escapeHtml(payment.itemName || payment.paymentDesc || 'N/A')}</td><td class="py-3 px-4">${escapeHtml(displayDate(payment.paymentDate))}</td><td class="py-3 px-4 font-semibold">${escapeHtml(payment.paymentMethod)}</td><td class="py-3 px-4 text-center">${customerPaymentStatus(payment.paymentStatus)}</td></tr>`).join('')}</tbody></table>`;
    }
    const noMatch = document.getElementById('payment-history-no-match');
    if (noMatch) noMatch.hidden = true;
    const content = document.getElementById('payment-history-content');
    if (content) content.hidden = customerPayments.length === 0;
  }

  function renderCustomerInvoices() {
    const list = document.getElementById('invoice-list');
    const empty = document.getElementById('invoice-empty');
    if (empty) empty.hidden = customerInvoices.length > 0;
    if (list) {
      list.innerHTML = customerInvoices.length ? `<table class="w-full text-left text-xs"><thead><tr class="border-b border-slate-200 text-slate-400 uppercase tracking-widest font-bold"><th class="py-2.5 px-4">Invoice ID</th><th class="py-2.5 px-4">Book ID</th><th class="py-2.5 px-4">Transaction Date</th><th class="py-2.5 px-4">Action</th></tr></thead><tbody>${customerInvoices.map((invoice) => {
        const id = invoice.invoiceID || invoice.invoiveID;
        return `<tr class="border-b border-slate-50 text-slate-600"><td class="py-2.5 px-4 font-mono font-bold text-indigo-600">${escapeHtml(id)}</td><td class="py-2.5 px-4 font-mono">${escapeHtml(invoice.bookID)}</td><td class="py-2.5 px-4">${escapeHtml(displayDate(invoice.invoiceDate))}</td><td class="py-2.5 px-4"><button type="button" data-action="download-invoice" data-invoice-id="${escapeHtml(id)}" class="text-indigo-600 hover:text-indigo-800 font-bold text-xs">DL</button></td></tr>`;
      }).join('')}</tbody></table>` : '';
    }
  }

  function renderCustomerFeedback() {
    const reviewsList = document.getElementById('feedback-list');
    const empty = document.getElementById('feedback-empty');
    const reviewedIds = new Set(customerFeedbacks.map((feedback) => String(feedback.bookID || '').toUpperCase()));
    const eligible = customerBookings.filter((booking) => booking.bookStatus !== 'cancelled'
      && customerIsPast(booking) && !reviewedIds.has(String(booking.bookID).toUpperCase()));
    const feedbackForm = document.getElementById('feedback-form');
    const ineligible = document.getElementById('feedback-ineligible');
    if (feedbackForm) feedbackForm.hidden = eligible.length === 0;
    if (ineligible) ineligible.hidden = eligible.length > 0;
    const select = document.getElementById('feedback-booking');
    if (select) {
      select.innerHTML = '<option value="">-- Select Reservation --</option>' + eligible.map((booking) =>
        `<option value="${escapeHtml(booking.bookID)}">[${escapeHtml(booking.bookID)}] ${escapeHtml(booking.itemName)} on ${escapeHtml(displayDate(booking.bookDate))}</option>`).join('');
    }
    if (empty) empty.hidden = customerFeedbacks.length > 0;
    if (reviewsList) {
      reviewsList.innerHTML = '';
      customerFeedbacks.forEach((feedback) => {
        const article = customerTemplate('feedback-template');
        if (!article) return;
        fillCustomerFields(article, {
          custName: feedback.guestName || feedback.custName,
          bookID: feedback.bookID,
          feedbackDate: displayDate(feedback.feedbackDate),
          feedbackReview: feedback.feedbackReview
        });
        reviewsList.appendChild(article);
      });
    }
  }

  function setCustomerProfileEditMode(editing) {
    const form = document.getElementById('profile-form');
    if (!form) return;
    form.dataset.profileEditing = String(editing);
    ['custName', 'custEmail', 'custPhone'].forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      input.readOnly = !editing;
      input.setAttribute('aria-readonly', String(!editing));
      input.classList.toggle('bg-slate-50', !editing);
      input.style.cursor = editing ? 'text' : 'default';
      input.classList.toggle('bg-white', editing);
      
    });
    document.getElementById('edit-profile-button').hidden = editing;
    document.getElementById('save-profile-button').hidden = !editing;
    document.getElementById('cancel-profile-button').hidden = !editing;
  }

  function renderCustomerProfile() {
    const values = {
      custName: profile?.custName || '',
      custEmail: profile?.custEmail || '',
      custPhone: profile?.custPhone || '',
      custID: profile?.custID || ''
    };
    document.querySelectorAll('[data-bind]').forEach((node) => {
      const value = values[node.dataset.bind] || '';
      if (node instanceof HTMLInputElement) node.value = value;
      else node.textContent = value;
    });
    const name = document.getElementById('customer-name');
    if (name) name.textContent = values.custName;
    ['custName', 'custEmail', 'custPhone'].forEach((key) => {
      const input = document.getElementById(key);
      if (input) input.value = values[key];
    });
    const customerId = document.getElementById('profile-customer-id');
    if (customerId) customerId.textContent = values.custID;
    const total = document.getElementById('profile-total-bookings');
    if (total) total.textContent = `${customerBookings.length} reservations`;
    const spend = customerPayments.filter((payment) => payment.paymentStatus === 'verified')
      .reduce((sum, payment) => sum + Number(payment.rate || 0), 0);
    const totalSpend = document.getElementById('profile-total-spend');
    if (totalSpend) totalSpend.textContent = `RM ${spend}`;
  }

  async function initializeCustomerPortal() {
    if (app.dataset.screen !== 'customer' || !profile?.custID) return;
    updateCustomerBookingType();
    resetCustomerAvailability();
    renderCustomerProfile();
    const today = new Date();
    const bookDate = document.getElementById('bookDate');
    const checkOutDate = document.getElementById('checkOutDate');
    if (bookDate && !bookDate.value) bookDate.value = today.toISOString().slice(0, 10);
    if (checkOutDate && !checkOutDate.value) {
      today.setDate(today.getDate() + 1);
      checkOutDate.value = today.toISOString().slice(0, 10);
    }
    const custId = encodeURIComponent(profile.custID);
    try {
      const [assets, bookings, payments, invoices, feedbacks] = await Promise.all([
        request('/api/assets/all'),
        request(`/api/bookings/customer/${custId}`),
        request(`/api/payments/customer/${custId}`),
        request(`/api/invoices/customer/${custId}`),
        request('/api/feedback/all')
      ]);
      customerAssets = assets;
      customerBookings = bookings;
      customerPayments = payments;
      customerInvoices = invoices;
      customerFeedbacks = feedbacks;
      renderCustomerProfile();
      renderCustomerBookings();
      renderCustomerPayments();
      renderCustomerInvoices();
      renderCustomerFeedback();
    } catch (error) {
      setCustomerNotice(error.message || 'Unable to load your customer records.', 'error');
    }
  }

  async function checkCustomerAvailability() {
    customerAvailabilitySearched = true;
    const typeInput = document.getElementById('availability-type');
    const bookingSelect = document.getElementById('booking-type');
    const start = document.getElementById('bookDate')?.value || '';
    const end = document.getElementById('checkOutDate')?.value || '';
    const kind = bookingSelect?.selectedOptions[0]?.dataset.bookingType || typeInput?.value || 'room';
    if (typeInput) typeInput.value = kind;
    const bookType = document.getElementById('bookType');
    if (bookType) bookType.value = kind;
    if (kind === 'room' && (!start || !end || end <= start)) {
      setCustomerNotice('E2: Invalid Date Entry - Check-out date must be after check-in date', 'error');
      customerAvailable = [];
      renderCustomerAvailable();
      return;
    }
    if (!start) {
      setCustomerNotice(kind === 'room' ? 'E2: Invalid Date Entry - Please enter valid dates' : 'E2: Invalid Date Entry - Please enter a valid event date', 'error');
      customerAvailable = [];
      renderCustomerAvailable();
      return;
    }
    const query = new URLSearchParams({ type: kind, date: start });
    if (kind === 'room') query.set('checkOutDate', end);
    const button = document.getElementById('search-availability-button');
    const checking = document.getElementById('checking-availability');
    const list = document.getElementById('available-items-list');
    const empty = document.getElementById('booking-empty-state');
    if (button) { button.disabled = true; button.textContent = 'Searching...'; }
    if (checking) { checking.hidden = false; checking.classList.remove('hidden'); }
    if (list) { list.hidden = true; list.classList.add('hidden'); }
    if (empty) { empty.hidden = true; empty.classList.add('hidden'); }
    try {
      const result = await request(`/api/bookings/check-availability?${query}`);
      customerAvailable = result.available || [];
      renderCustomerAvailable();
      const matching = customerAvailable.filter((item) => kind === 'hall' || customerRoomCategory(item.type) === bookingSelect?.value);
      if (!matching.some((item) => item.isAvailable)) {
        setCustomerNotice(kind === 'room' ? 'E1: No Rooms Available - No matching rooms for your selected dates' : 'E1: Selected Hall is not available for the chosen date and time', 'error');
      } else {
        const error = document.getElementById('customer-error');
        if (error) { error.textContent = ''; error.hidden = true; error.classList.add('hidden'); }
      }
    } catch (error) {
      setCustomerNotice(error.message || 'Communication with the server failed', 'error');
      customerAvailable = [];
      renderCustomerAvailable();
    } finally {
      if (checking) { checking.hidden = true; checking.classList.add('hidden'); }
      if (button) { button.disabled = false; button.textContent = 'Search'; }
    }
  }

  function openCustomerConfirm(itemId, itemType) {
    const item = customerAvailable.find((entry) => String(itemType === 'room' ? entry.roomID : entry.hallID) === String(itemId));
    if (!item) return;
    if (!item.isAvailable) {
      setCustomerNotice('E1: Selected Room is not available for the chosen date and time.', 'error');
      return;
    }
    customerSelectedItem = { ...item, bookingType: itemType };
    const name = itemType === 'room' ? `${item.type} (Room ${item.roomID})` : item.name;
    document.getElementById('confirm-item-name').textContent = name;
    document.getElementById('confirm-dates').textContent = itemType === 'room'
      ? `${displayDate(document.getElementById('bookDate').value)} to ${displayDate(document.getElementById('checkOutDate').value)}`
      : `${displayDate(document.getElementById('bookDate').value)} (1 Day)`;
    const guests = document.querySelector('#confirm-guests strong');
    const hallCapacity = document.querySelector('#confirm-hall-capacity strong');
    const eventDetails = document.querySelector('#confirm-event-details strong');
    const guestRow = document.getElementById('confirm-guests');
    const capacityRow = document.getElementById('confirm-hall-capacity');
    const eventRow = document.getElementById('confirm-event-details');
    if (itemType === 'room') {
      if (guests) guests.textContent = document.getElementById('numGuests').value;
      if (guestRow) guestRow.hidden = false;
      if (capacityRow) capacityRow.hidden = true;
      if (eventRow) eventRow.hidden = true;
    } else {
      if (hallCapacity) hallCapacity.textContent = getHallCapacity(item.name);
      if (eventDetails) eventDetails.textContent = document.getElementById('eventType').value;
      if (guestRow) guestRow.hidden = true;
      if (capacityRow) capacityRow.hidden = false;
      if (eventRow) eventRow.hidden = false;
    }
    document.getElementById('confirm-booking-modal').hidden = false;
  }

  async function createCustomerBooking() {
    const item = customerSelectedItem;
    if (!item) return;
    const room = item.bookingType === 'room';
    const bookDate = document.getElementById('bookDate').value;
    const checkOutDate = document.getElementById('checkOutDate').value;
    if (!bookDate || (room && !checkOutDate)) {
      setCustomerNotice('E2: Booking Details Incomplete - Please fill in all required fields', 'error');
      return;
    }
    if (!room && (!document.getElementById('checkInTime').value
        || !document.getElementById('checkOutTime').value
        || !document.getElementById('eventType').value)) {
      setCustomerNotice('E2: Booking Details Incomplete - Please specify hall details (check-in time, check-out time, and event type)', 'error');
      return;
    }
    const duration = room ? Math.max(1, Math.ceil((new Date(`${checkOutDate}T00:00:00`) - new Date(`${bookDate}T00:00:00`)) / 86400000)) : 1;
    const rate = customerItemRate(item, item.bookingType) * duration;
    const itemName = room ? `${item.type} (Room ${item.roomID})` : item.name;
    try {
      const result = await request('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          custID: profile.custID,
          bookDate,
          checkOutDate: room ? checkOutDate : bookDate,
          checkInTime: room ? '14:00' : document.getElementById('checkInTime').value,
          checkOutTime: room ? '12:00' : document.getElementById('checkOutTime').value,
          bookType: item.bookingType,
          itemId: room ? item.roomID : item.hallID,
          rate,
          itemName
        })
      });
      customerSelectedBooking = result.booking;
      customerHoldActive = true;
      customerHoldSeconds = 300;
      document.getElementById('confirm-booking-modal').hidden = true;
      setCustomerNotice('Booking created successfully! Complete payment within 5 minutes to hold this asset.', 'success');
      await initializeCustomerPortal();
      document.getElementById('nav-status').click();
      startCustomerHoldTimer();
    } catch (error) {
      setCustomerNotice(error.message || 'Failed to place booking', 'error');
    }
  }

  function startCustomerHoldTimer() {
    window.clearInterval(customerHoldTimer);
    customerHoldTimer = window.setInterval(async () => {
      customerHoldSeconds -= 1;
      renderCustomerBookings();
      const counter = document.getElementById('hold-time-left');
      if (counter) counter.textContent = `${Math.floor(customerHoldSeconds / 60)}m ${customerHoldSeconds % 60}s`;
      if (customerHoldSeconds <= 0) {
        window.clearInterval(customerHoldTimer);
        customerHoldActive = false;
        if (customerSelectedBooking) {
          try {
            await request(`/api/bookings/${encodeURIComponent(customerSelectedBooking.bookID)}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'cancelled', cancellationReason: 'timeout' })
            });
            await initializeCustomerPortal();
          } catch (error) {
            setCustomerNotice(error.message || 'Could not cancel expired reservation.', 'error');
          }
        }
        customerSelectedBooking = null;
        document.getElementById('payment-modal').hidden = true;
        setCustomerNotice('Session Timeout - Your 5 minutes reservation hold has expired and the booking has been cancelled.', 'error');
      }
    }, 1000);
  }

  function openCustomerPayment(bookingId) {
    const booking = customerBookings.find((item) => String(item.bookID) === String(bookingId));
    if (!booking) return;
    customerSelectedBooking = booking;
    document.getElementById('payment-item-name').textContent = booking.itemName;
    document.getElementById('payment-booking-id').textContent = booking.bookID;
    document.getElementById('payment-bookID').value = booking.bookID;
    document.getElementById('payment-amount').textContent = `RM ${booking.rate}`;
    document.getElementById('payment-modal').hidden = false;
    document.getElementById('payment-hold-counter').hidden = !customerHoldActive;
    const counter = document.getElementById('hold-time-left');
    if (counter && customerHoldActive) counter.textContent = `${Math.floor(customerHoldSeconds / 60)}m ${customerHoldSeconds % 60}s`;
  }

  function showCustomerBookingDetail(bookingId) {
    const booking = customerBookings.find((item) => String(item.bookID) === String(bookingId));
    if (!booking) return;
    const fields = {
      'detail-booking-id': booking.bookID,
      'detail-item-id': booking.itemId,
      'detail-item-name': booking.itemName,
      'detail-booking-dates': bookingDates(booking),
      'detail-booking-rate': `RM ${booking.rate}`
    };
    Object.entries(fields).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value ?? '';
    });
    const status = document.getElementById('detail-booking-status');
    if (status) status.innerHTML = customerStatus(booking.displayStatus || booking.bookStatus);
    const operation = document.querySelector('#booking-detail-modal [data-action="proceed-payment"]');
    const cancel = document.querySelector('#booking-detail-modal [data-action="cancel-customer-booking"]');
    const noOperations = document.querySelector('#booking-detail-modal [data-field="no-operations"]');
    const canPay = booking.bookStatus === 'pending_payment';
    const canCancel = customerCanCancel(booking);
    if (operation) { operation.dataset.bookingId = booking.bookID; operation.hidden = !canPay; }
    if (cancel) { cancel.dataset.bookingId = booking.bookID; cancel.hidden = !canCancel; }
    if (noOperations) noOperations.hidden = canPay || canCancel;
    document.getElementById('booking-detail-modal').hidden = false;
  }

  function showCustomerPaymentDetail(paymentId) {
    const payment = customerPayments.find((item) => String(item.paymentID) === String(paymentId));
    if (!payment) return;
    customerSelectedPayment = payment;
    const fields = {
      'detail-payment-id': payment.paymentID,
      'detail-payment-book-id': payment.bookID,
      'detail-payment-item': payment.itemName,
      'detail-payment-rate': `RM ${payment.rate}`,
      'detail-payment-method': payment.paymentMethod,
      'detail-payment-date': displayDate(payment.paymentDate),
      'detail-payment-description': payment.paymentDesc || payment.description || payment.itemName || ''
    };
    Object.entries(fields).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value ?? '';
    });
    const status = document.getElementById('detail-payment-status');
    if (status) {
      status.innerHTML = customerPaymentStatus(payment.paymentStatus);
      status.className = '';
    }
    const refundDetails = document.getElementById('detail-payment-refund');
    const refundInfo = document.getElementById('detail-payment-refund-info');
    if (refundDetails && refundInfo) {
      const hasCancellation = ['refunded', 'forfeited'].includes(payment.paymentStatus);
      refundDetails.hidden = !hasCancellation;
      refundInfo.textContent = payment.paymentStatus === 'refunded'
        ? `RM ${Number(payment.refundAmount || 0).toFixed(2)} recorded on ${displayDate(payment.refundDate)}`
        : `RM 0.00; cancelled on ${displayDate(payment.cancellationDate)}`;
    }
    const description = document.getElementById('detail-payment-description');
    if (description) {
      description.textContent = payment.paymentDesc || '';
      description.parentElement.hidden = !payment.paymentDesc;
    }
    const invoiceButton = document.querySelector('#payment-detail-modal [data-action="download-invoice"]');
    const invoice = customerInvoices.find((entry) => entry.bookID === payment.bookID);
    if (invoiceButton) invoiceButton.dataset.invoiceId = invoice?.invoiceID || invoice?.invoiveID || '';
    document.getElementById('payment-detail-modal').hidden = false;
  }

  async function downloadCustomerInvoice(invoiceId) {
    try {
      const response = await fetch(apiUrl(`/api/invoices/${encodeURIComponent(invoiceId)}/download`));
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'E3: Unable to download invoice');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${invoiceId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      const message = error.message || 'E3: Unable to download invoice';
      setCustomerNotice(message, 'error');
      window.alert(message);
    }
  }

  function setCustomerProfileView(view) {
    document.querySelectorAll('[data-profile-view]').forEach((panel) => {
      panel.hidden = panel.dataset.profileView !== view;
    });
  }

  async function cancelCustomerBooking(bookingId, button) {
    const booking = customerBookings.find((item) => String(item.bookID) === String(bookingId));
    if (!bookingId || !booking || !profile?.custID) {
      setCustomerNotice('Unable to identify this booking or customer account. Reload your bookings and try again.', 'error');
      return;
    }
    const confirmed = window.confirm(
      'Cancel this booking? Cancellations at least 24 hours before check-in are eligible for a full refund. Cancellations within 24 hours are non-refundable.'
    );
    if (!confirmed) return;
    if (button) {
      button.disabled = true;
      button.textContent = 'Cancelling...';
    }
    try {
      const result = await request(`/api/bookings/${encodeURIComponent(bookingId)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ custID: profile.custID })
      });
      document.getElementById('booking-detail-modal').hidden = true;
      await initializeCustomerPortal();
      if (!result.paymentCaptured) {
        setCustomerNotice('Booking cancelled. No payment was captured, so no refund was due.');
      } else if (result.refundRecorded) {
        setCustomerNotice(`Booking cancelled. A full refund of RM ${Number(result.refundAmount).toFixed(2)} has been recorded.`);
      } else {
        setCustomerNotice('Booking cancelled. No refund is due because cancellation was within 24 hours of check-in.');
      }
    } catch (error) {
      document.getElementById('booking-detail-modal').hidden = true;
      setCustomerNotice(error.message || 'Unable to cancel this booking.', 'error');
    } finally {
      if (button?.isConnected) {
        button.disabled = false;
        button.textContent = 'Cancel Booking';
      }
    }
  }

  document.getElementById('booking-detail-modal')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="cancel-customer-booking"]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    cancelCustomerBooking(button.dataset.bookingId, button);
  });

  function handleCustomerAction(action, element) {
    if (!action || !element) return false;
    if (action === 'confirm-booking') {
      openCustomerConfirm(element.dataset.itemId, element.dataset.itemType);
    } else if (action === 'create-booking') {
      createCustomerBooking();
    } else if (action === 'close-confirmation') {
      document.getElementById('confirm-booking-modal').hidden = true;
      customerSelectedItem = null;
    } else if (action === 'view-booking') {
      showCustomerBookingDetail(element.dataset.bookingId);
    } else if (action === 'open-payment') {
      openCustomerPayment(element.dataset.bookingId);
    } else if (action === 'proceed-payment') {
      document.getElementById('booking-detail-modal').hidden = true;
      openCustomerPayment(element.dataset.bookingId);
    } else if (action === 'close-booking-detail') {
      document.getElementById('booking-detail-modal').hidden = true;
    } else if (action === 'close-payment') {
      document.getElementById('payment-modal').hidden = true;
    } else if (action === 'open-payment-detail') {
      showCustomerPaymentDetail(element.dataset.paymentId);
    } else if (action === 'close-payment-detail') {
      document.getElementById('payment-detail-modal').hidden = true;
    } else if (action === 'download-invoice') {
        const invoice = customerInvoices.find((entry) => entry.bookID === customerSelectedPayment?.bookID);
        const invoiceId = element.dataset.invoiceId || invoice?.invoiceID || invoice?.invoiveID;
      if (invoiceId) downloadCustomerInvoice(invoiceId);
    } else if (action === 'profile-subview') {
      if (element.dataset.subview !== 'main') {
        setCustomerProfileEditMode(false);
        renderCustomerProfile();
      }
      setCustomerProfileView(element.dataset.subview || 'main');
    } else if (action === 'edit-profile') {
      setCustomerProfileEditMode(true);
    } else if (action === 'cancel-profile-edit') {
      setCustomerProfileEditMode(false);
      renderCustomerProfile();
    } else if (action === 'set-feedback-rating') {
      setFeedbackRating(Number(element.dataset.rating) || 5);
    } else if (action === 'reload-history') {
      initializeCustomerPortal();
    } else {
      return false;
    }
    return true;
  }

  async function loadPublicFeedback() {
    const loading = document.getElementById('reviews-loading');
    const empty = document.getElementById('reviews-empty-state');
    const list = document.getElementById('reviews-list');
    const count = document.getElementById('reviews-count');
    if (!list) return;
    if (loading) loading.hidden = false;
    if (empty) empty.hidden = true;
    try {
      const feedbacks = await request('/api/feedback/all');
      if (count) count.textContent = feedbacks.length;
      list.innerHTML = feedbacks.map((feedback) => {
        const name = feedback.custName || feedback.guestName || 'Anonymous Traveler';
        return `<div class="bg-slate-50 hover:bg-slate-100/40 p-5 rounded-2xl border border-slate-200 transition flex flex-col justify-between">
          <div class="space-y-2.5"><div class="flex gap-0.5 text-amber-550" aria-label="5 out of 5 stars">★★★★★</div>
            <p class="text-xs text-slate-700 leading-relaxed font-sans italic">"${escapeHtml(feedback.feedbackReview)}"</p></div>
          <div class="mt-4 pt-3 border-t border-slate-200/50 flex items-center gap-2"><div class="w-7 h-7 rounded-full bg-slate-200 text-slate-800 font-black text-[10px] flex justify-center items-center">${escapeHtml(name.substring(0, 2).toUpperCase())}</div>
            <div><span class="block text-xs font-bold text-slate-900 leading-tight">${escapeHtml(name)}</span>
              <span class="block text-[8px] text-slate-400 font-mono">${escapeHtml(feedback.feedbackDate || 'Recent')} · ${feedback.custID === 'GUEST' ? 'Verified Guest' : 'Member'}</span></div></div>
        </div>`;
      }).join('');
      if (empty) empty.hidden = feedbacks.length > 0;
    } catch (error) {
      if (count) count.textContent = '0';
      list.innerHTML = '';
      if (empty) { empty.hidden = false; empty.textContent = error.message || 'Unable to load guest comments.'; }
    } finally {
      if (loading) loading.hidden = true;
    }
  }

  function setAuthMode(mode) {
    const registering = mode === 'register';
    const login = document.getElementById('login-form');
    const register = document.getElementById('register-form');
    if (login) login.hidden = registering;
    if (register) register.hidden = !registering;
    document.querySelectorAll('[data-auth-title], [data-auth-toggle]').forEach((node) => {
      const key = node.dataset.authTitle || node.dataset.authToggle;
      node.hidden = key !== mode;
    });
    ['auth-error', 'auth-success', 'login-username-error', 'login-password-error',
      'login-credentials-error', 'register-name-error', 'register-phone-error',
      'register-email-error', 'register-email-registered-error', 'register-password-error'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) { node.hidden = true; node.textContent = ''; }
    });
    document.querySelectorAll('#login-form input, #register-form input').forEach((input) => {
      input.classList.remove('border-red-500', 'focus:ring-red-500', 'bg-red-50/50');
    });
  }

  function applyRoleSuggestion(role) {
    const credentials = {
      admin: ['admin', 'demo-only-password'],
      staff: ['staff1', 'demo-only-password'],
      customer: ['customer1', 'demo-only-password']
    }[role];
    if (!credentials) return;
    const login = document.getElementById('login-form');
    const userName = login?.querySelector('[name="userName"]');
    const password = login?.querySelector('[name="userPassword"]');
    if (userName && password) {
      userName.value = credentials[0];
      password.value = credentials[1];
      showMessage(document.getElementById('auth-success'), `Filled credentials for: ${role}`, 'success');
    }
  }

  function validateAuthForm(form) {
    const registering = form.dataset.action === 'register';
    const fields = registering
      ? ['register-name', 'register-phone', 'register-email', 'register-password']
      : ['login-username', 'login-password'];
    const missing = fields.filter((id) => !document.getElementById(id)?.value.trim());
    fields.forEach((id) => {
      const input = document.getElementById(id);
      const error = document.getElementById(`${id}-error`);
      const invalid = missing.includes(id);
      if (input) {
        input.classList.toggle('border-red-500', invalid);
        input.classList.toggle('focus:ring-red-500', invalid);
        input.classList.toggle('bg-red-50/50', invalid);
      }
      if (error) error.hidden = !invalid;
    });
    if (missing.length) {
      showMessage(document.getElementById('auth-error'), 'E2: Incomplete Information', 'error');
      return false;
    }
    const notice = document.getElementById('auth-error');
    if (notice) { notice.textContent = ''; notice.hidden = true; }
    return true;
  }

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (app.dataset.screen === 'auth' && ['login', 'register'].includes(form.dataset.action)
        && !validateAuthForm(form)) {
      event.preventDefault();
      return;
    }
    if (app.dataset.screen === 'customer' && form.dataset.action === 'search-availability') {
      event.preventDefault();
      checkCustomerAvailability();
      return;
    }
    if (form.dataset.action === 'check-availability') {
      event.preventDefault();
      checkAvailability(form);
      return;
    }
    if (form.dataset.action || form.dataset.endpoint) {
      event.preventDefault();
      submitJsonForm(form);
    }
  });

  document.addEventListener('click', async (event) => {
    const screenLink = event.target.closest('[data-screen]');
    if (screenLink && screenLink !== app) {
      event.preventDefault();
      suggestedRole = screenLink.dataset.role || null;
      navigate(screenLink.dataset.screen);
      return;
    }

    const tab = event.target.closest('[data-tab]');
    if (tab) {
      const scope = tab.closest('[data-tab-scope]') || document;
      const value = tab.dataset.tab;
      scope.querySelectorAll('[data-tab]').forEach((item) => {
        item.classList.toggle('active', item === tab);
        item.setAttribute('aria-selected', item === tab ? 'true' : 'false');
        if (item.closest('nav')) {
          if (item === tab) item.setAttribute('aria-current', 'page');
          else item.removeAttribute('aria-current');
        }
      });
      scope.querySelectorAll('[data-tab-panel], [data-panel], [data-view]').forEach((panel) => {
        const panelValue = panel.dataset.tabPanel || panel.dataset.panel || panel.dataset.view;
        panel.classList.toggle('hidden', panelValue !== value);
        panel.hidden = panelValue !== value;
      });
      if (app.dataset.screen === 'staff') {
        ['staff-success', 'staff-error'].forEach((id) => {
          const notice = document.getElementById(id);
          if (notice) { notice.textContent = ''; notice.classList.add('hidden'); }
        });
        document.getElementById('staff-sidebar')?.classList.add('-translate-x-full');
        document.getElementById('staff-sidebar-overlay')?.classList.add('hidden');
      }
      if (app.dataset.screen === 'customer') {
        setCustomerProfileEditMode(false);
        renderCustomerProfile();
        if (value === 'profile') setCustomerProfileView('main');
      }
      if (app.dataset.screen === 'admin') {
        const title = tab.dataset.tabTitle || tab.textContent.trim();
        const titleHost = document.getElementById('admin-page-title');
        if (titleHost) titleHost.textContent = title;
      }
      tab.closest('nav')?.querySelectorAll('[data-tab]').forEach((item) => {
        if (app.dataset.screen === 'customer') {
          item.classList.toggle('text-slate-900', item === tab);
          item.classList.toggle('border-b-2', item === tab);
          item.classList.toggle('border-indigo-600', item === tab);
          item.classList.toggle('text-slate-500', item !== tab);
          item.classList.toggle('font-bold', item === tab);
        } else {
          item.classList.toggle('bg-indigo-600', item === tab);
          item.classList.toggle('text-white', item === tab);
          item.classList.toggle('font-bold', item === tab);
          item.classList.toggle('text-slate-400', item !== tab);
        }
      });
      return;
    }

    const actionElement = event.target.closest('[data-action]');
    const action = actionElement?.dataset.action;
    if (app.dataset.screen === 'customer' && handleCustomerAction(action, actionElement)) return;
    if (actionElement && app.dataset.screen === 'admin' && await handleAdminAction(action, actionElement)) return;
    if (action === 'availability-type') {
      const type = actionElement.dataset.type;
      document.getElementById('availability-type').value = type;
      document.querySelectorAll('[data-action="availability-type"]').forEach((button) => {
        const selected = button.dataset.type === type;
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('bg-slate-900', selected);
        button.classList.toggle('text-white', selected);
        button.classList.toggle('shadow-xs', selected);
        button.classList.toggle('text-slate-600', !selected);
        button.classList.toggle('hover:text-slate-900', !selected);
      });
      document.getElementById('availability-checkout-field').hidden = type !== 'room';
      document.querySelectorAll('[data-date-label], [data-service-focus]').forEach((node) => {
        node.hidden = node.dataset.dateLabel !== type && node.dataset.serviceFocus !== type;
      });
      document.getElementById('availability-results').hidden = true;
      document.getElementById('availability-error').hidden = true;
      return;
    } else if (action === 'close-availability-results') {
      document.getElementById('availability-results').hidden = true;
      return;
    } else if (action === 'toggle-auth' || action === 'show-register' || action === 'show-login') {
      const mode = action === 'show-register' ? 'register' : action === 'show-login' ? 'login'
        : document.getElementById('register-form').hidden ? 'register' : 'login';
      setAuthMode(mode);
      return;
    } else if (action === 'logout') {
      window.clearTimeout(inactivityTimer);
      localStorage.removeItem('hotel_uitm_user');
      localStorage.removeItem('hotel_uitm_profile');
      user = null;
      profile = null;
      navigate('landing');
    } else if (action === 'acknowledge-session-expired') {
      document.querySelector('[data-session-expired]')?.classList.add('hidden');
      navigate('landing');
    } else if (action === 'close-modal') {
      event.target.closest('[data-modal]')?.classList.add('hidden');
    } else if (action === 'open-modal') {
      const selector = event.target.closest('[data-modal-target]')?.dataset.modalTarget;
      if (selector) document.querySelector(selector)?.classList.remove('hidden');
    } else if (action === 'toggle-sidebar') {
      document.querySelector('[data-sidebar]')?.classList.toggle('-translate-x-full');
    } else if (action === 'open-sidebar') {
      document.getElementById('staff-sidebar')?.classList.remove('-translate-x-full');
      document.getElementById('staff-sidebar-overlay')?.classList.remove('hidden');
      document.getElementById('admin-sidebar')?.classList.remove('-translate-x-full');
      document.getElementById('admin-sidebar-overlay')?.classList.remove('hidden');
    } else if (action === 'close-sidebar') {
      document.getElementById('staff-sidebar')?.classList.add('-translate-x-full');
      document.getElementById('staff-sidebar-overlay')?.classList.add('hidden');
      document.getElementById('admin-sidebar')?.classList.add('-translate-x-full');
      document.getElementById('admin-sidebar-overlay')?.classList.add('hidden');
    } else if (action === 'toggle-date-picker' || action === 'date-picker-toggle') {
      const host = event.target.closest('[data-date-picker], [data-widget="date-picker"]');
      const popover = host?.querySelector('[data-date-popover], [data-date-calendar]');
      const opening = popover?.hidden || popover?.classList.contains('hidden');
      if (popover) {
        popover.hidden = !opening;
        popover.classList.toggle('hidden', !opening);
      }
      event.target.closest('button')?.setAttribute('aria-expanded', opening ? 'true' : 'false');
    } else if (action === 'date-prev-month' || action === 'date-next-month' || action === 'date-picker-previous' || action === 'date-picker-next') {
      const host = event.target.closest('[data-date-picker], [data-widget="date-picker"]');
      if (host) {
        const month = new Date(`${host.dataset.calendarMonth}T00:00:00`);
        const previous = action === 'date-prev-month' || action === 'date-picker-previous';
        month.setMonth(month.getMonth() + (previous ? -1 : 1));
        host.dataset.calendarMonth = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-01`;
        renderCustomDatePicker(host);
      }
    } else if (action === 'select-date') {
      const host = event.target.closest('[data-date-picker], [data-widget="date-picker"]');
      const input = host?.querySelector('[data-date-value]');
      const date = event.target.closest('[data-action]')?.dataset.dateValue;
      if (host && input && date) {
        input.value = date;
        const label = host.querySelector('[data-date-label], [data-date-display]');
        if (label) label.textContent = displayDate(date);
        const popover = host.querySelector('[data-date-popover], [data-date-calendar]');
        if (popover) { popover.hidden = true; popover.classList.add('hidden'); }
        host.querySelector('[data-action="toggle-date-picker"], [data-action="date-picker-toggle"]')?.setAttribute('aria-expanded', 'false');
        host.dataset.calendarMonth = date;
        renderCustomDatePicker(host);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (action === 'calendar-previous' || action === 'calendar-next') {
      const panel = event.target.closest('#staff-tab-schedule, #staff-tab-attendanceCalendar');
      const kind = panel?.id === 'staff-tab-schedule' ? 'schedule' : 'attendance';
      staffCalendarMonths[kind].setMonth(staffCalendarMonths[kind].getMonth() + (action === 'calendar-previous' ? -1 : 1));
      renderStaffCalendar(kind);
    }
  });

  document.addEventListener('input', (event) => {
    const input = event.target;
    if (app.dataset.screen === 'auth' && input instanceof HTMLInputElement) {
      if (input.id === 'register-email') {
        const username = document.getElementById('register-username');
        if (username) username.value = input.value;
      }
      const error = document.getElementById(`${input.id}-error`);
      if (error && input.value.trim()) {
        error.hidden = true;
        input.classList.remove('border-red-500', 'focus:ring-red-500', 'bg-red-50/50');
      }
      if (input.id === 'register-email') {
        const registered = document.getElementById('register-email-registered-error');
        if (registered) registered.hidden = true;
      }
    }
    if (app.dataset.screen === 'customer' && input instanceof HTMLInputElement
        && input.id === 'payment-history-search') {
      const term = input.value.toLowerCase().trim();
      const rows = [...document.querySelectorAll('#payment-history-list [data-payment-filterable]')];
      let visible = 0;
      rows.forEach((row) => {
        const matches = term === '' || row.textContent.toLowerCase().includes(term);
        row.classList.toggle('hidden', !matches);
        visible += matches ? 1 : 0;
      });
      const noMatch = document.getElementById('payment-history-no-match');
      const content = document.getElementById('payment-history-content');
      if (noMatch) noMatch.hidden = rows.length === 0 || visible > 0;
      if (content) content.hidden = rows.length === 0;
      return;
    }
    if (!(input instanceof HTMLInputElement) || !input.matches('[data-filter]')) return;
    const target = document.querySelector(input.dataset.filter);
    if (!target) return;
    const term = input.value.toLowerCase().trim();
    target.querySelectorAll('[data-filterable]').forEach((row) => {
      row.classList.toggle('hidden', term !== '' && !row.textContent.toLowerCase().includes(term));
    });
  });

  document.addEventListener('change', (event) => {
    const changed = event.target;
    if (app.dataset.screen === 'customer') {
      if (changed instanceof HTMLSelectElement && changed.id === 'booking-type') {
        updateCustomerBookingType();
        resetCustomerAvailability();
      } else if (changed instanceof HTMLSelectElement && changed.id === 'numGuests') {
        resetCustomerAvailability();
      } else if (changed instanceof HTMLInputElement && (changed.id === 'bookDate' || changed.id === 'checkOutDate')) {
        const start = document.getElementById('bookDate')?.value;
        const end = document.getElementById('checkOutDate')?.value;
        if (changed.id === 'bookDate' && start && end && end <= start) {
          const nextDay = new Date(`${start}T00:00:00`);
          nextDay.setDate(nextDay.getDate() + 1);
          document.getElementById('checkOutDate').value = nextDay.toISOString().slice(0, 10);
        }
        resetCustomerAvailability();
      }
    }
    if (changed instanceof HTMLInputElement && changed.hasAttribute('data-date-value')) {
      updateLeaveDuration();
    }
    if (changed instanceof HTMLInputElement && changed.dataset.action === 'preview-attachment') {
      const file = changed.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const data = String(reader.result || '');
          const hidden = document.getElementById('staff-leave-attachment-data');
          const preview = document.getElementById('staff-attachment-preview');
          if (hidden) hidden.value = data;
          if (preview) {
            preview.classList.remove('hidden');
            preview.innerHTML = file.type === 'application/pdf'
              ? `<a class="text-xs font-semibold text-indigo-600 underline" href="${data}" target="_blank" rel="noopener">${escapeHtml(file.name)}</a>`
              : `<img class="max-h-40 rounded-xl border border-slate-200" alt="${escapeHtml(file.name)}" src="${data}">`;
          }
        };
        reader.onerror = () => showMessage(document.getElementById('staff-error'), 'Could not read the selected attachment.', 'error');
        reader.readAsDataURL(file);
      }
    }
    const select = changed;
    if (!(select instanceof HTMLSelectElement)) return;
    if (select.matches('[data-toggle-target]')) {
      document.querySelector(select.dataset.toggleTarget)?.classList.toggle('hidden', !select.value);
    }
    if (select.matches('[data-room-type]')) {
      const checkOut = document.querySelector('[name="checkOutDate"]');
      if (checkOut) checkOut.classList.toggle('hidden', select.value !== 'room');
    }
  });

  function updateLeaveDuration() {
    const start = document.getElementById('staff-leave-start')?.value;
    const end = document.getElementById('staff-leave-end')?.value;
    const duration = document.getElementById('staff-leave-duration');
    if (!duration) return;
    if (!start || !end) {
      duration.value = '1 Day(s)';
      return;
    }
    const first = new Date(`${start}T00:00:00`);
    const last = new Date(`${end}T00:00:00`);
    duration.value = `${Math.max(1, Math.floor((last - first) / 86400000) + 1)} Day(s)`;
  }

  initializeDatePickers();
  updateLeaveDuration();
  initializeCamera();

  navigate(user && profile ? user.userRole : 'landing');

  document.querySelectorAll('[data-live-clock]').forEach((node) => {
    const updateClock = () => { node.textContent = new Date().toLocaleTimeString(); };
    updateClock();
    window.setInterval(updateClock, 1000);
  });

  document.querySelectorAll('[data-file-base64]').forEach((input) => {
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        const target = document.querySelector(input.dataset.fileBase64);
        if (target instanceof HTMLInputElement) target.value = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  });

  const expired = document.querySelector('[data-session-expired]');
  let inactivityTimer;
  const resetInactivity = () => {
    if (!user || !profile) return;
    window.clearTimeout(inactivityTimer);
    inactivityTimer = window.setTimeout(() => {
      inactivityTimer = null;
      localStorage.removeItem('hotel_uitm_user');
      localStorage.removeItem('hotel_uitm_profile');
      user = null;
      profile = null;
      navigate('landing');
      expired?.classList.remove('hidden');
    }, 5 * 60 * 1000);
  };
  ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach((name) => {
    window.addEventListener(name, resetInactivity, { passive: true });
  });
  resetInactivity();
})();
