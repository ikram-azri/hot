<section id="screen-landing" data-screen-view="landing" hidden>
<main class="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-purple-100 selection:text-purple-900">
  <header class="absolute top-0 left-0 right-0 z-50 py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center justify-between">
    <div class="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 shadow-lg">
      <span class="text-sm font-sans font-bold tracking-tight text-amber-400">HOTEL UITM</span>
    </div>
    <nav class="hidden md:flex items-center gap-8">
      <a href="#search-vibe" class="text-xs font-bold text-slate-200 hover:text-white transition">Search Room</a>
      <a href="#reviews-vibe" class="text-xs font-bold text-slate-200 hover:text-white transition">Guest Reviews</a>
      <a href="#support-vibe" class="text-xs font-bold text-slate-200 hover:text-white transition">Help Desk</a>
    </nav>
    <div>
      <button type="button" data-screen="auth" data-role="customer"
        class="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-black shadow-lg transition active:scale-95 cursor-pointer border border-amber-300">
        <span>Login</span><span class="w-4 h-4 text-slate-950" aria-hidden="true">&rsaquo;</span>
      </button>
    </div>
  </header>

  <section class="relative h-[580px] bg-slate-950 text-white flex items-center justify-center overflow-hidden">
    <div class="absolute inset-0 z-0">
      <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&amp;fit=crop&amp;w=1600&amp;q=85"
        alt="Hotel UiTM" class="w-full h-full object-cover opacity-35 filter brightness-90 saturate-50 scale-105"
        referrerpolicy="no-referrer">
      <div class="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-950/70 to-slate-950/90"></div>
    </div>
    <div class="relative z-10 max-w-4xl mx-auto text-center px-4 space-y-6 mt-12">
      <h1 class="text-4xl sm:text-6xl font-sans font-black text-white tracking-tight leading-none">
        Welcome To <span class="text-amber-400 block sm:inline">Hotel UiTM</span>
      </h1>
      <p class="text-slate-300 text-sm sm:text-md max-w-2xl mx-auto font-sans leading-relaxed">
        Choose from 40 rooms across four types, plus four event venues for functions of up to 300 people. Search availability, read guest reviews, or contact our support team.
      </p>
      <div class="pt-4 flex flex-wrap justify-center gap-3">
        <a href="#search-vibe"
          class="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition transform active:scale-95">
          Check Availability
        </a>
      </div>
    </div>
  </section>

  <section id="search-vibe" class="relative z-20 -mt-16 max-w-5xl mx-auto px-4 sm:px-6">
    <div class="bg-white rounded-3xl shadow-2xl border border-slate-250 p-6 sm:p-8">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
        <div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 text-xs font-bold rounded-full mb-1 uppercase tracking-wide">
            <span class="w-3.5 h-3.5 text-amber-700" aria-hidden="true">&#x2315;</span>Check Availability
          </span>
          <h2 class="text-lg sm:text-xl font-sans font-black text-slate-900 tracking-tight">Check for available Rooms or Halls</h2>
          <p class="text-slate-500 text-xs">Quick check for availability. No login is required.</p>
        </div>
        <div class="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full md:w-auto" role="group" aria-label="Availability type">
          <button type="button" data-action="availability-type" data-type="room" aria-pressed="true"
            class="flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer bg-slate-900 text-white shadow-xs">Rooms</button>
          <button type="button" data-action="availability-type" data-type="hall" aria-pressed="false"
            class="flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer text-slate-600 hover:text-slate-900">Halls</button>
        </div>
      </div>

      <form id="availability-form" data-action="check-availability" class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <input type="hidden" name="type" value="room" id="availability-type">
        <div class="md:col-span-1 space-y-1.5">
          <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" for="availability-date">
            <span data-date-label="room">Check-In Date</span><span data-date-label="hall" hidden>Event / Reservation Date</span>
          </label>
<div id="availability-date-picker" class="relative w-full" data-widget="date-picker" data-min="today">
<input id="availability-date" name="date" type="hidden" value="" data-date-value>
  <button type="button" data-action="date-picker-toggle" aria-haspopup="dialog" aria-expanded="false"
    class="w-full flex items-center justify-between px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-xs font-semibold text-slate-800 transition shadow-sm text-left">
<span data-date-display>Check-In</span><span class="w-4 h-4 text-slate-400 shrink-0 ml-2" aria-hidden="true">&#x25A6;</span>
  </button>
  <div class="absolute z-50 mt-1 left-0 right-0 md:w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3.5 select-none animate-in fade-in slide-in-from-top-1 duration-150"
    data-date-calendar role="dialog" aria-label="Select date" hidden>
    <div class="flex items-center justify-between mb-2">
      <button type="button" data-action="date-picker-previous" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Previous month">&lsaquo;</button>
      <span class="text-xs font-bold text-slate-700" data-date-month></span>
      <button type="button" data-action="date-picker-next" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Next month">&rsaquo;</button>
    </div>
    <div class="grid grid-cols-7 gap-1 text-center mb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider" data-date-weekdays></div>
    <div class="grid grid-cols-7 gap-1" data-date-days></div>
  </div>
</div>
</div>
<div id="availability-checkout-field" class="md:col-span-1 space-y-1.5">
  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" for="availability-checkout">Check-Out Date</label>
<div id="availability-checkout-picker" class="relative w-full" data-widget="date-picker" data-min="date-plus-one">
<input id="availability-checkout" name="checkOutDate" type="hidden" value="" data-date-value>
  <button type="button" data-action="date-picker-toggle" aria-haspopup="dialog" aria-expanded="false"
    class="w-full flex items-center justify-between px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-xs font-semibold text-slate-800 transition shadow-sm text-left">
<span data-date-display>Check-Out</span><span class="w-4 h-4 text-slate-400 shrink-0 ml-2" aria-hidden="true">&#x25A6;</span>
  </button>
  <div class="absolute z-50 mt-1 left-0 right-0 md:w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3.5 select-none animate-in fade-in slide-in-from-top-1 duration-150"
    data-date-calendar role="dialog" aria-label="Select date" hidden>
    <div class="flex items-center justify-between mb-2">
      <button type="button" data-action="date-picker-previous" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Previous month">&lsaquo;</button>
      <span class="text-xs font-bold text-slate-700" data-date-month></span>
      <button type="button" data-action="date-picker-next" class="p-1 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer" aria-label="Next month">&rsaquo;</button>
    </div>
    <div class="grid grid-cols-7 gap-1 text-center mb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider" data-date-weekdays></div>
    <div class="grid grid-cols-7 gap-1" data-date-days></div>
  </div>
</div>
        </div>
        <div class="md:col-span-1 space-y-1.5">
          <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Service Focus</label>
          <div id="availability-service-focus" class="py-2.5 px-4 bg-slate-100 rounded-xl text-slate-700 text-xs font-bold">
            <span data-service-focus="room">&#127976; Deluxe Rooms</span>
            <span data-service-focus="hall" hidden>&#127963;&#65039; Events &amp; Seminars</span>
          </div>
        </div>
        <div class="md:col-span-1">
          <button type="submit" class="w-full py-2.5 bg-slate-900 hover:bg-slate-950 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex justify-center items-center gap-1.5">
            <span class="w-3.5 h-3.5" aria-hidden="true">&#x2315;</span><span data-submit-label>Check Date</span>
          </button>
        </div>
      </form>

      <div id="availability-error" class="mt-4 p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl" role="alert" hidden></div>
      <div id="availability-results" class="mt-8 pt-6 border-t border-slate-100 space-y-4" hidden>
        <div class="flex items-center justify-between">
          <h4 id="availability-results-heading" class="text-xs font-bold text-slate-850 flex items-center gap-2"></h4>
          <button type="button" data-action="close-availability-results" class="text-xs text-slate-400 hover:text-slate-650 transition font-bold">Close Results</button>
        </div>
        <div id="availability-results-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans"></div>
      </div>
    </div>
  </section>

  <section id="reviews-vibe" class="py-20 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div class="text-center space-y-2">
        <span class="text-[9px] uppercase font-black text-amber-600 tracking-widest block font-mono">&#9733; verified guest opinions</span>
        <h2 class="text-2xl sm:text-3xl font-sans font-black text-slate-900 tracking-tight">Customer Feedback &amp; Reviews</h2>
        <p class="text-slate-500 text-xs max-w-lg mx-auto">
          Honest reviews from our past guests.
        </p>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-12 space-y-4">
          <h3 class="text-xs font-black text-slate-900 tracking-wider uppercase border-b border-slate-100 pb-3 block">
            Customers Feedback (<span id="reviews-count">0</span> total)
          </h3>
          <div id="reviews-loading" class="py-12 text-center text-slate-400 text-xs font-mono animate-pulse" hidden>Querying feedbacks...</div>
          <div id="reviews-empty-state" class="p-8 bg-slate-50 rounded-2xl border text-center text-slate-400 text-xs italic" hidden>No guest comments located.</div>
          <div id="reviews-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar" aria-live="polite"></div>
        </div>
      </div>
    </div>
  </section>

  <section id="support-vibe" class="py-20 bg-slate-50 border-t border-slate-200/60">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div class="text-center space-y-2">
        <span class="text-[9px] uppercase font-black text-amber-600 tracking-widest block font-mono">&#128295;&#65039; 24/7 technical help desk</span>
        <h2 class="text-2xl sm:text-3xl font-sans font-black text-slate-900 tracking-tight text-center">Customer Support Tickets</h2>
        <p class="text-slate-500 text-xs max-w-lg mx-auto text-center">
          File queries, request desk dispatch assistance, or trace ticket status in real-time.
        </p>
      </div>
      <div class="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div class="space-y-4">
          <div class="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div class="p-2 bg-slate-100 rounded-xl"><span class="w-4 h-4 text-slate-800" aria-hidden="true">&#x25A4;</span></div>
            <div>
              <h3 class="text-sm font-black text-slate-900">Raise Support Query</h3>
              <p class="text-[11px] text-slate-500">Request maintenance, key overrides, or custom bill support.</p>
            </div>
          </div>
          <form id="ticket-form" data-action="create-ticket" class="space-y-4 pt-1">
            <input type="hidden" name="custID" value="GUEST">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="ticket-name" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <input id="ticket-name" name="guestName" type="text" required placeholder="e.g. Demo Customer"
                  class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400">
              </div>
              <div>
                <label for="ticket-email" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
                <input id="ticket-email" name="guestEmail" type="email" required placeholder="e.g. zaid@gmail.com"
                  class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400">
              </div>
            </div>
            <div>
              <label for="ticket-subject" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Subject</label>
              <input id="ticket-subject" name="subject" type="text" required placeholder="e.g. WiFi code request / broken heater in stay"
                class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400">
            </div>
            <div>
              <label for="ticket-message" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Support Details</label>
              <textarea id="ticket-message" name="message" required rows="3" placeholder="Specify stay code or description of repair requested..."
                class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400"></textarea>
            </div>
            <div id="ticket-error" class="p-3 bg-red-50 rounded-xl border border-red-100 text-[11px] text-red-800 font-bold" role="alert" hidden></div>
            <div id="ticket-success" class="p-3 bg-emerald-50 rounded-xl border border-emerald-100 space-y-1.5" role="status" hidden>
              <p id="ticket-success-message" class="text-[11px] text-emerald-800 font-bold flex items-center gap-1.5"></p>
              <p id="ticket-code-container" class="text-[11px] text-slate-600 bg-white p-2 border rounded-lg font-mono" hidden>
                Support Ticket Code: <span id="ticket-code" class="font-bold text-slate-900 underline"></span>
              </p>
            </div>
            <button type="submit" class="w-full py-2.5 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-xs cursor-pointer flex justify-center items-center gap-1.5">
              <span class="w-3.5 h-3.5 text-amber-400" aria-hidden="true">&#x27A4;</span><span data-submit-label>Submit Ticket</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </section>

  <footer class="bg-slate-900 text-slate-400 text-xs py-10 mt-1">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-[1px] h-5 bg-slate-700"></div>
        <span class="font-bold text-slate-300 tracking-tight text-xs uppercase">HOTEL UITM</span>
      </div>
      <div class="flex items-center gap-4">
        <p class="text-slate-500 font-mono text-[10px]">&copy; 2026 Hotel UiTM &amp; Book2Me. All rights reserved.</p>
      </div>
    </div>
  </footer>
</main>

</section>
