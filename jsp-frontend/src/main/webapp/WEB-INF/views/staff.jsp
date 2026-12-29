<section id="screen-staff" data-screen-view="staff" hidden>
<div data-tab-scope class="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-850" id="staff-portal">
  <div id="staff-sidebar-overlay" data-action="close-sidebar" class="fixed inset-0 bg-slate-900/40 z-40 md:hidden transition-opacity hidden"></div>
  <aside id="staff-sidebar" class="fixed inset-y-0 left-0 bg-slate-950 text-white w-64 z-50 transform -translate-x-full md:translate-x-0 md:transform-none md:opacity-100 md:sticky md:top-0 md:h-screen md:flex flex-col border-r border-slate-800 transition-transform duration-200 shrink-0">
    <div class="p-6 border-b border-slate-800 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <img src="${pageContext.request.contextPath}/assets/images/Logo.png" alt="Logo" class="w-6 h-6 object-contain" />
        <div class="flex flex-col gap-1">
          <div class="flex items-center gap-1.5 mt-1">
            <span class="text-[10px] uppercase tracking-wider text-indigo-400 font-semibold block">Staff Portal</span>
          </div>
        </div>
      </div>
      <button type="button" data-action="close-sidebar" aria-label="Close menu" class="p-1.5 hover:bg-slate-800 rounded-lg md:hidden text-slate-400 transition">
        <span class="w-5 h-5 inline-flex items-center justify-center" aria-hidden="true">&times;</span>
      </button>
    </div>
    <div class="p-5 border-b border-slate-800 bg-slate-900/30">
      <div class="text-left">
        <span class="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Contract Staff</span>
        <span id="staff-name" data-host="profile.staffName" class="block text-sm font-bold text-white truncate max-w-[200px] mt-0.5"></span>
        <span id="staff-position" data-host="profile.staffPosition" class="block text-xs text-indigo-300 font-medium truncate mt-0.5"></span>
      </div>
    </div>
    <nav class="flex-1 p-4 space-y-1.5 overflow-y-auto" aria-label="Staff portal">
      <button type="button" data-action="show-tab" data-tab="attendance" aria-current="page" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/10">
        <span class="w-4.5 h-4.5" aria-hidden="true">&#x25F7;</span><span>Clock In / Out Menu</span>
      </button>
      <button type="button" data-action="show-tab" data-tab="schedule" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900">
        <span class="w-4.5 h-4.5" aria-hidden="true">&#x25A6;</span><span>My Assigned Shifts</span>
      </button>
      <button type="button" data-action="show-tab" data-tab="attendanceCalendar" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900">
        <span class="w-4.5 h-4.5" aria-hidden="true">&#x25A6;</span><span>Attendance Calendar</span>
      </button>
      <button type="button" data-action="show-tab" data-tab="leave" class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-900">
        <span class="w-4.5 h-4.5" aria-hidden="true">&#x25A4;</span><span>Apply Leaves / History</span>
      </button>
    </nav>
    <div class="p-4 border-t border-slate-800 bg-slate-905/30">
      <button type="button" data-action="logout" class="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-900 hover:bg-rose-950/20 text-slate-350 hover:text-rose-400 rounded-xl text-xs font-bold transition cursor-pointer border border-slate-800 hover:border-rose-900">
        <span class="w-4 h-4" aria-hidden="true">&#x21AA;</span><span>Sign Out</span>
      </button>
    </div>
  </aside>

  <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
    <header class="bg-white border-b border-slate-200 py-4 px-6 flex justify-between items-center h-16 shrink-0 shadow-sm z-30">
      <div class="flex items-center gap-3">
        <button type="button" data-action="open-sidebar" aria-label="Open menu" class="p-2 hover:bg-slate-100 md:hidden rounded-lg text-slate-600 -ml-1 transition">
          <span class="w-6 h-6 inline-flex items-center justify-center" aria-hidden="true">&#x2630;</span>
        </button>
        <div class="hidden md:flex p-2 bg-indigo-50 rounded-xl text-indigo-600"><span class="w-5 h-5" aria-hidden="true">&#x2713;</span></div>
        <div>
          <h2 id="staff-page-title" class="text-md font-sans font-bold tracking-tight text-slate-850 leading-tight">Duty Clocking Hub</h2>
          <span class="text-[10px] font-sans font-medium text-slate-400 uppercase tracking-wider block">
            <span id="staff-header-position" data-host="profile.staffPosition"></span> (ID: <span id="staff-id" data-host="profile.staffID"></span>)
          </span>
        </div>
      </div>
      <div class="flex items-center gap-4">
        <div class="text-right">
          <span id="staff-header-date" data-host="clock.date.short" class="block text-[10px] font-sans font-bold uppercase tracking-wider text-slate-400"></span>
          <span id="staff-header-time" data-host="clock.time.long" class="block text-xs font-sans font-bold text-indigo-650 tracking-wider"></span>
        </div>
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div id="staff-success" data-host="feedback.success" role="status" class="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-xl text-emerald-800 text-sm font-medium animate-none hidden"></div>
      <div id="staff-error" data-host="feedback.error" role="alert" class="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-xl text-red-800 text-sm font-medium animate-none hidden"></div>

      <section id="staff-tab-attendance" data-tab-panel="attendance">
        <div class="flex justify-center">
          <div class="w-full max-w-md bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div class="text-center">
              <span class="text-[10px] uppercase tracking-widest font-sans text-indigo-600 font-bold block mb-2">Live Staff Duty Clock</span>
              <div class="py-6 bg-slate-50 border border-slate-100 rounded-2xl mb-6">
                <div id="staff-live-time" data-host="clock.time.long" class="text-3xl font-sans font-bold text-slate-800 tracking-wider"></div>
                <div id="staff-live-date" data-host="clock.date.long" class="text-xs text-slate-400 font-sans font-semibold mt-2"></div>
              </div>
              <div id="staff-clock-status" data-host="attendance.today.status" class="mb-6 text-sm text-slate-600">
                <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 rounded-full font-bold text-xs">&#x25CF; Offline (Clock-in Required)</div>
              </div>
            </div>
            <div id="staff-selfie-module" data-host="camera.module" class="border-t border-slate-100 pt-5 mt-2 space-y-5 text-left">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide" for="staff-camera">Mandatory Live Face Photo (Selfie)</label>
                <div class="relative aspect-video bg-slate-950 rounded-xl overflow-hidden flex flex-col items-center justify-center border border-slate-800 shadow-inner">
                  <div id="staff-selfie-preview" data-host="camera.preview" class="text-center space-y-2 hidden">
                    <div class="w-24 h-24 rounded-full overflow-hidden mx-auto bg-slate-800 flex items-center justify-center border border-indigo-400 shadow-md">
                      <img id="staff-selfie-image" data-host="camera.selfie" alt="Selfie Snapshot" class="w-full h-full object-cover" />
                    </div>
                    <span class="block text-[10px] text-emerald-400 font-bold uppercase tracking-wider">&#x2713; Live Photo Evidence Ready</span>
                    <button type="button" data-action="retake-selfie" class="text-[10px] text-rose-400 hover:underline">Retake Photo</button>
                  </div>
                  <div id="staff-camera-live" data-host="camera.live" class="w-full h-full relative flex items-center justify-center hidden">
                    <video id="staff-camera" autoplay playsinline class="w-full h-full object-cover transform -scale-x-100"></video>
                    <div class="absolute bottom-3 left-0 right-0 text-center z-10">
                      <button type="button" data-action="capture-selfie" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-1.5">
                        <span class="w-3.5 h-3.5" aria-hidden="true">&#x25C9;</span> Take Snapshot
                      </button>
                    </div>
                  </div>
                  <div id="staff-camera-inactive" data-host="camera.inactive" class="text-center space-y-2 p-4">
                    <div class="p-3 bg-slate-900 rounded-full text-indigo-500 w-12 h-12 mx-auto flex items-center justify-center"><div class="w-4 h-4 rounded-full bg-indigo-500 animate-pulse"></div></div>
                    <span id="staff-camera-error" data-host="camera.error" class="block text-xs text-slate-200 font-medium">Camera is currently inactive. Please activate your device camera.</span>
                    <button type="button" data-action="activate-camera" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition shadow-md cursor-pointer">Activate Camera</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-6">
              <button type="button" data-action="clock-in" id="staff-clock-in" disabled class="w-full py-3.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm cursor-pointer transition flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:cursor-not-allowed">
                <span class="w-4 h-4 text-emerald-400" aria-hidden="true">&#x25F7;</span> Record Duty Clock-In
              </button>
              <button type="button" data-action="clock-out" id="staff-clock-out" class="w-full py-3.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-500 shadow-sm cursor-pointer transition flex items-center justify-center gap-2 hidden">
                <span class="w-4 h-4 text-rose-300" aria-hidden="true">&#x25F7;</span> Record Duty Clock-Out
              </button>
              <div id="staff-clock-complete" data-host="attendance.today.complete" class="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold text-center hidden">Duty hours closed for today. Rest well!</div>
            </div>
          </div>
        </div>
      </section>

      <section id="staff-tab-schedule" data-tab-panel="schedule" hidden>
        <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h3 class="font-sans text-lg font-bold text-slate-800 flex items-center gap-2"><span class="w-5 h-5 text-indigo-600" aria-hidden="true">&#x25A6;</span> My Assigned Shifts Calendar</h3>
              <p class="text-xs text-slate-500 mt-1">See your next shift dates, shift type, and assigned working hours in a monthly calendar view.</p>
            </div>
            <div class="inline-flex items-center gap-2">
              <button type="button" data-action="calendar-previous" class="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition">Previous</button>
              <div id="staff-schedule-month" data-host="calendar.schedule.month" class="px-4 py-2 rounded-xl bg-slate-50 text-slate-700 text-xs font-semibold"></div>
              <button type="button" data-action="calendar-next" class="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition">Next</button>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-3">
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm"><div class="text-slate-500 uppercase tracking-wide text-[10px] font-bold">Scheduled Days</div><div id="staff-scheduled-days" data-host="schedule.stats.scheduledDays" class="mt-2 text-2xl font-bold text-indigo-700"></div></div>
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm"><div class="text-slate-500 uppercase tracking-wide text-[10px] font-bold">Total Shifts</div><div id="staff-total-shifts" data-host="schedule.stats.totalShifts" class="mt-2 text-2xl font-bold text-emerald-700"></div></div>
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm"><div class="text-slate-500 uppercase tracking-wide text-[10px] font-bold">Open Days</div><div id="staff-open-days" data-host="schedule.stats.openDays" class="mt-2 text-2xl font-bold text-slate-500"></div></div>
          </div>
          <div class="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">
            <div class="py-2 rounded-xl bg-slate-100">Sun</div><div class="py-2 rounded-xl bg-slate-100">Mon</div><div class="py-2 rounded-xl bg-slate-100">Tue</div><div class="py-2 rounded-xl bg-slate-100">Wed</div><div class="py-2 rounded-xl bg-slate-100">Thu</div><div class="py-2 rounded-xl bg-slate-100">Fri</div><div class="py-2 rounded-xl bg-slate-100">Sat</div>
          </div>
          <div id="staff-schedules" data-host="calendar.schedule.days" class="grid grid-cols-7 gap-2" aria-live="polite"></div>
        </div>
      </section>

      <section id="staff-tab-attendanceCalendar" data-tab-panel="attendanceCalendar" hidden>
        <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h3 class="font-sans text-lg font-bold text-slate-800 flex items-center gap-2"><span class="w-5 h-5 text-indigo-600" aria-hidden="true">&#x25A6;</span> Attendance Calendar</h3>
              <p class="text-xs text-slate-500 mt-1">View your own attendance record by date, including present and absent days.</p>
            </div>
            <div class="inline-flex items-center gap-2">
              <button type="button" data-action="calendar-previous" class="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition">Previous</button>
              <div id="staff-attendance-month" data-host="calendar.attendance.month" class="px-4 py-2 rounded-xl bg-slate-50 text-slate-700 text-xs font-semibold"></div>
              <button type="button" data-action="calendar-next" class="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition">Next</button>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-3">
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm"><div class="text-slate-500 uppercase tracking-wide text-[10px] font-bold">Present</div><div id="staff-present-count" data-host="attendance.stats.present" class="mt-2 text-2xl font-bold text-emerald-700"></div></div>
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm"><div class="text-slate-500 uppercase tracking-wide text-[10px] font-bold">Absent</div><div id="staff-absent-count" data-host="attendance.stats.absent" class="mt-2 text-2xl font-bold text-rose-700"></div></div>
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm"><div class="text-slate-500 uppercase tracking-wide text-[10px] font-bold">Missing</div><div id="staff-missing-count" data-host="attendance.stats.missing" class="mt-2 text-2xl font-bold text-slate-500"></div></div>
          </div>
          <div class="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">
            <div class="py-2 rounded-xl bg-slate-100">Sun</div><div class="py-2 rounded-xl bg-slate-100">Mon</div><div class="py-2 rounded-xl bg-slate-100">Tue</div><div class="py-2 rounded-xl bg-slate-100">Wed</div><div class="py-2 rounded-xl bg-slate-100">Thu</div><div class="py-2 rounded-xl bg-slate-100">Fri</div><div class="py-2 rounded-xl bg-slate-100">Sat</div>
          </div>
          <div id="staff-attendance" data-host="calendar.attendance.days" class="grid grid-cols-7 gap-2" aria-live="polite"></div>
        </div>
      </section>

      <section id="staff-tab-leave" data-tab-panel="leave" hidden>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div class="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm self-start">
            <h3 class="font-sans text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><span class="w-5 h-5 text-indigo-600" aria-hidden="true">&#xFF0B;</span> Apply For Leave</h3>
            <form id="leave-form" name="leave" data-action="apply-leave" class="space-y-4">
              <input type="hidden" name="staffID" data-host="profile.staffID" />
              <div>
                <label for="staff-leave-type" class="block text-xs font-bold uppercase text-slate-500 mb-2">Leave Type</label>
                <select id="staff-leave-type" name="leaveType" class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition">
                  <option value="Medical Leave">Medical Leave (MC Required)</option>
                  <option value="Annual Leave">Annual Leave (Vacations)</option>
                  <option value="Emergency Leave">Emergency Leave</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-500 mb-2">Start Date</label>
<div id="staff-leave-start-picker" data-date-picker class="relative w-full text-slate-800">
  <input id="staff-leave-start" name="leaveStartDate" type="hidden" data-date-value />
  <button type="button" data-action="toggle-date-picker" aria-expanded="false" class="w-full flex items-center justify-between px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-xs font-semibold text-slate-800 transition shadow-sm text-left">
    <span data-date-label>Select Date</span><span class="w-4 h-4 text-slate-400 shrink-0 ml-2" aria-hidden="true">&#x25A6;</span>
  </button>
  <div data-date-popover class="absolute z-50 mt-1 left-0 right-0 md:w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3.5 select-none animate-in fade-in slide-in-from-top-1 duration-150 hidden">
    <div class="flex items-center justify-between mb-2">
      <button type="button" data-action="date-prev-month" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Previous month">&lsaquo;</button>
      <span data-date-month class="text-xs font-bold text-slate-700"></span>
      <button type="button" data-action="date-next-month" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Next month">&rsaquo;</button>
    </div>
    <div class="grid grid-cols-7 gap-1 text-center mb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
      <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
    </div>
    <div data-date-days class="grid grid-cols-7 gap-1"></div>
  </div>
</div>
</div>
<div>
  <label class="block text-xs font-bold uppercase text-slate-500 mb-2">End Date</label>
<div id="staff-leave-end-picker" data-date-picker class="relative w-full text-slate-800">
  <input id="staff-leave-end" name="leaveEndDate" type="hidden" data-date-value />
  <button type="button" data-action="toggle-date-picker" aria-expanded="false" class="w-full flex items-center justify-between px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-xs font-semibold text-slate-800 transition shadow-sm text-left">
    <span data-date-label>Select Date</span><span class="w-4 h-4 text-slate-400 shrink-0 ml-2" aria-hidden="true">&#x25A6;</span>
  </button>
  <div data-date-popover class="absolute z-50 mt-1 left-0 right-0 md:w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3.5 select-none animate-in fade-in slide-in-from-top-1 duration-150 hidden">
    <div class="flex items-center justify-between mb-2">
      <button type="button" data-action="date-prev-month" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Previous month">&lsaquo;</button>
      <span data-date-month class="text-xs font-bold text-slate-700"></span>
      <button type="button" data-action="date-next-month" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Next month">&rsaquo;</button>
    </div>
    <div class="grid grid-cols-7 gap-1 text-center mb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
      <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
    </div>
    <div data-date-days class="grid grid-cols-7 gap-1"></div>
  </div>
</div>
                </div>
              </div>
              <div>
                <label for="staff-leave-duration" class="block text-xs font-bold uppercase text-slate-500 mb-2">Duration</label>
                <input id="staff-leave-duration" name="leaveDurationDisplay" type="text" value="1 Day(s)" disabled class="w-full px-3.5 py-2 border border-slate-200 bg-slate-50 rounded-xl text-sm font-semibold text-slate-600 cursor-not-allowed" />
              </div>
              <div>
                <label for="staff-leave-reason" class="block text-xs font-bold uppercase text-slate-500 mb-2">Leave Reason</label>
                <textarea id="staff-leave-reason" name="leaveReason" rows="4" placeholder="Provide details about MC reference serials, emergency contact names, or graduation details..." class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"></textarea>
              </div>
              <div>
                <label for="staff-leave-attachment" class="block text-xs font-bold uppercase text-slate-500 mb-2">Attachment (.png, .jpeg, .jpg, or .pdf)</label>
                <input id="staff-leave-attachment" name="attachmentFile" type="file" accept=".png,.jpeg,.jpg,.pdf,image/png,image/jpeg,application/pdf" data-action="preview-attachment" class="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-slate-200 rounded-xl p-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
                <div id="staff-attachment-preview" data-host="leave.attachment.preview" class="mt-2 hidden"></div>
                <input id="staff-leave-attachment-data" name="attachment" type="hidden" />
              </div>
              <button id="staff-leave-submit" type="submit" class="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm cursor-pointer transition">Submit Application</button>
            </form>
          </div>

          <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 class="font-sans text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><span class="w-5 h-5 text-indigo-600" aria-hidden="true">&#x25A4;</span> Leave History</h3>
            <div id="staff-leave-empty" data-host="leaves.empty" class="p-12 text-center text-slate-400 text-xs">No leaves applied from this profile yet.</div>
            <div id="staff-leaves" data-host="leaves.table" class="overflow-x-auto hidden">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest text-[11px]">
                    <th class="py-2.5 px-4">Leave ID</th><th class="py-2.5 px-4">Date</th><th class="py-2.5 px-4">Category</th><th class="py-2.5 px-4 text-center">Duration</th><th class="py-2.5 px-4">Status</th><th class="py-2.5 px-4">Reason</th>
                  </tr>
                </thead>
                <tbody id="staff-leave-history-rows" data-host="leaves.rows"></tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</div>

</section>
