<%-- <<view>> :PaymentHistoryForm (Payment) --%><div id="profile-payment-history-view" data-profile-view="payment_history" hidden>
          <button type="button" data-action="profile-subview" data-subview="main" class="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs cursor-pointer">&larr; Back to Profile</button>
          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 mt-4">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4"><h3 class="text-md font-sans font-bold text-slate-800 flex items-center gap-2">Complete Payment History</h3><div class="relative w-full sm:w-64"><input id="payment-history-search" name="search" type="search" placeholder="Search transactions..." data-action="filter-payment-history" class="w-full px-3 py-1.5 pl-8 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium text-slate-800 placeholder-slate-400 bg-white shadow-xs"></div></div>
            <div id="payment-history-empty" class="p-12 text-center text-slate-400 text-xs" hidden>No invoices payments submitted yet.</div>
            <div id="payment-history-no-match" class="p-12 text-center text-slate-400 text-xs" hidden>No transactions match your search.</div>
            <div id="payment-history-content" class="space-y-4">
              <div class="text-[10px] text-slate-400 font-medium flex items-center gap-1 bg-slate-50 p-2 rounded-lg"><span>Click on any transaction row to view detailed transaction info.</span></div>
              <div id="payment-history-list" class="overflow-x-auto" data-list="payment-history"></div>
            </div>
          </div>
          <%@ include file="invoiceListForm.jsp" %>
        </div>