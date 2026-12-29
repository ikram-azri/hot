<%-- <<view>> :ActiveBookingsForm (Bookings) --%><h2 class="text-2xl font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2"><svg class="w-6 h-6 text-purple-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18"></path></svg> Bookings</h2>
        <div class="space-y-6">
          <section class="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h3 class="text-md font-sans font-bold text-slate-800 mb-4">Active Bookings</h3>
            <p class="text-xs text-slate-500 mb-4">Cancel at least 24 hours before check-in for a full refund. Cancellations within 24 hours are non-refundable.</p>
            <div id="active-bookings-empty" class="p-8 text-center bg-slate-50 rounded-xl text-slate-400 text-sm" hidden>No active bookings found.</div>
            <div id="active-bookings-list" class="space-y-2" data-list="active-bookings"></div>
            <template id="active-booking-template"><article class="p-2 rounded-xl border border-indigo-400 bg-indigo-100 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3" data-booking-card>
              <div class="space-y-1 flex-1 min-w-0"><div class="text-xs font-bold text-slate-900"><span data-field="bookID" class="text-indigo-800 font-mono"></span> <span data-field="itemName"></span></div><div class="text-xs text-slate-700 flex flex-wrap gap-x-3 gap-y-1"><span>Date: <strong data-field="dates"></strong></span><span>Rate: <strong data-field="rate"></strong></span></div></div>
              <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto"><span data-field="hold-timer" class="px-2 py-1 bg-rose-100 text-rose-700 rounded-lg text-[10px] font-black font-mono animate-pulse" hidden></span><span data-field="status" class="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-extrabold"></span><button type="button" data-action="open-payment" class="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-[10px] font-bold transition cursor-pointer">Pay Now</button><button type="button" data-action="view-booking" class="p-1 text-slate-500 hover:text-indigo-700 rounded-lg transition cursor-pointer" title="View full booking information" aria-label="View full booking information"><svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"></path><circle cx="12" cy="12" r="3"></circle></svg></button></div>
            </article></template>
          </section>
          <%@ include file="pastBookingsForm.jsp" %>
        </div>
      