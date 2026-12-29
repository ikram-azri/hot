<%-- <<view>> :CustomerHeader (Shared) --%><header class="bg-white border-b border-slate-200 px-8 py-4 flex flex-col md:flex-row justify-between items-center shrink-0 shadow-xs z-30 sticky top-0">
    <div class="flex items-center gap-3">
      <div class="w-[1px] h-6 bg-slate-200"></div>
      <span class="text-md font-sans font-bold tracking-tight text-slate-500">Hotel UiTM</span>
    </div>
    <nav class="flex items-center gap-8 my-4 md:my-0" aria-label="Customer navigation">
      <button id="nav-book" type="button" data-tab="book" data-action="switch-tab" class="text-sm font-semibold transition-colors duration-155 py-1.5 cursor-pointer text-slate-900 border-b-2 border-indigo-600 font-bold">Home</button>
      <button id="nav-status" type="button" data-tab="status" data-action="switch-tab" class="text-sm font-semibold transition-colors duration-155 py-1.5 cursor-pointer text-slate-500 hover:text-slate-950">Bookings</button>
      <button id="nav-profile" type="button" data-tab="profile" data-action="switch-tab" class="text-sm font-semibold transition-colors duration-155 py-1.5 cursor-pointer text-slate-500 hover:text-slate-950">Profile</button>
      <button id="nav-feedback" type="button" data-tab="feedback" data-action="switch-tab" class="text-sm font-semibold transition-colors duration-155 py-1.5 cursor-pointer text-slate-500 hover:text-slate-950">Submit Feedback</button>
    </nav>
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2">
        <span class="text-sm font-semibold text-slate-700" id="customer-name">User Name</span>
        <div class="w-8 h-8 rounded-full overflow-hidden bg-pink-100 border border-pink-200 flex items-center justify-center" aria-hidden="true">
          <svg class="w-full h-full text-pink-400" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="16" fill="#FBCFE8"></circle>
            <path d="M7 16C7 10 11 8 16 8C21 8 25 10 25 16C25 18 24 20 24 20C24 20 22 17 16 17C10 17 8 20 8 20C8 20 7 18 7 16Z" fill="#78350F"></path>
            <circle cx="16" cy="15" r="5" fill="#FDBA74"></circle>
            <path d="M12 11C14 11 15 12 16 13C17 12 18 11 20 11C21 11 23 12 23 14C23 14 16 15 12 14C12 12 12 11 12 11Z" fill="#78350F"></path>
            <circle cx="14.5" cy="15" r="0.5" fill="#000000"></circle>
            <circle cx="17.5" cy="15" r="0.5" fill="#000000"></circle>
            <path d="M9 25C9 21 11 20 16 20C21 20 23 21 23 25" fill="#F43F5E"></path>
          </svg>
        </div>
      </div>
      <button id="sign-out-button" type="button" data-action="logout" title="Sign Out" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer" aria-label="Sign Out">Sign Out</button>
    </div>
  </header>