<%-- <<view>> :SearchCriteriaForm (Check Availability) --%><h2 class="text-2xl font-sans font-bold text-slate-900 tracking-tight">Welcome back <span data-bind="custName">User Name</span>.</h2>
        <form id="booking-form" data-action="search-availability" class="bg-[#EFEFEF] rounded-2xl p-5 shadow-xs border border-slate-200/50 space-y-4">
          <div class="flex flex-col md:flex-row items-center gap-6">
            <div class="p-2 text-slate-800 hidden md:block" aria-hidden="true"></div>
            <div class="w-[1px] h-8 bg-slate-300 hidden md:block"></div>
            <div class="flex-1 w-full space-y-1">
              <label for="booking-type" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Booking Type</label>
              <select id="booking-type" name="roomType" class="w-full bg-transparent text-slate-900 font-extrabold text-sm pr-8 py-1 focus:outline-none cursor-pointer appearance-none">
                <option value="Super Real Twins" data-booking-type="room">Super Real Twin</option>
                <option value="Super Real King" data-booking-type="room">Super Real King</option>
                <option value="Suite" data-booking-type="room">Suite</option>
                <option value="Family Room" data-booking-type="room">Family Room</option>
                <option value="Event Halls" data-booking-type="hall">Event Halls</option>
              </select>
            </div>
            <div class="w-[1px] h-8 bg-slate-300 hidden md:block"></div>
            <div class="flex-1 w-full space-y-1">
              <label for="bookDate" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Check-in/out</label>
              <div class="flex items-center gap-2">
                <input id="bookDate" name="bookDate" type="date" class="w-full bg-transparent text-slate-900 font-extrabold text-sm py-1">
                <input id="checkOutDate" name="checkOutDate" type="date" class="w-full bg-transparent text-slate-900 font-extrabold text-sm py-1">
              </div>
            </div>
            <div class="w-[1px] h-8 bg-slate-300 hidden md:block" data-room-only></div>
            <div class="flex-1 w-full space-y-1" data-room-only>
              <label for="numGuests" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">No. of Guest</label>
              <select id="numGuests" name="numGuests" class="w-full bg-transparent text-slate-900 font-extrabold text-sm pr-8 py-1 focus:outline-none cursor-pointer appearance-none">
                <option value="1">1 Guest</option><option value="2">2 Guests</option><option value="3">3 Guests</option><option value="4">4 Guests</option><option value="5">5 Guests</option>
              </select>
            </div>
            <button id="search-availability-button" type="submit" data-action="search-availability" class="w-full md:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-xs cursor-pointer whitespace-nowrap text-sm font-sans">Search</button>
          </div>
          <div id="hall-booking-fields" class="pt-3 border-t border-slate-300/40 grid grid-cols-1 md:grid-cols-3 gap-6" data-hall-only>
            <div class="space-y-1">
              <label for="checkInTime" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Check-in Time</label>
              <input id="checkInTime" name="checkInTime" type="time" value="08:00" class="w-full bg-transparent text-slate-900 font-extrabold text-sm py-1 border-b border-slate-300 focus:outline-none focus:border-indigo-500">
            </div>
            <div class="space-y-1">
              <label for="checkOutTime" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Check-out Time</label>
              <input id="checkOutTime" name="checkOutTime" type="time" value="17:00" class="w-full bg-transparent text-slate-900 font-extrabold text-sm py-1 border-b border-slate-300 focus:outline-none focus:border-indigo-500">
            </div>
            <div class="space-y-1">
              <label for="eventType" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Event Type</label>
              <select id="eventType" name="eventType" class="w-full bg-transparent text-slate-900 font-extrabold text-sm py-1 border-b border-slate-300 focus:outline-none cursor-pointer appearance-none">
                <option value="Seminar">Seminar / Lecture</option><option value="Wedding">Wedding Banquet</option><option value="Meeting">Executive Meeting</option><option value="Dinner">Grand Annual Dinner</option><option value="Exhibition">Exhibition Space</option>
              </select>
            </div>
          </div>
          <input type="hidden" name="type" id="availability-type" value="room">
          <input type="hidden" name="bookType" id="bookType" value="room">
          <input type="hidden" name="custID" data-bind="custID">
          <input type="hidden" name="itemId" id="booking-item-id">
          <input type="hidden" name="itemName" id="booking-item-name">
          <input type="hidden" name="rate" id="booking-rate">
        </form>