<%-- <<view>> :PaymentDetailForm (Payment) --%><div id="payment-detail-modal" class="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true" aria-labelledby="payment-detail-title" hidden>
        <div class="bg-white rounded-2xl p-6 max-w-sm w-full border border-slate-200 shadow-xl space-y-4">
          <div class="flex justify-between items-center pb-2 border-b border-slate-100"><h3 id="payment-detail-title" class="text-md font-sans font-bold text-slate-900 tracking-tight">Payment Detail</h3><button type="button" data-action="close-payment-detail" class="p-1 text-slate-400 hover:text-slate-600 transition" aria-label="Close">&times;</button></div>
          <div class="space-y-3 text-xs">
            <div class="flex justify-between"><span class="text-slate-500 font-bold">Payment ID:</span><span id="detail-payment-id" class="font-mono font-bold text-slate-800"></span></div>
            <div class="flex justify-between"><span class="text-slate-500 font-bold">Book ID:</span><span id="detail-payment-book-id" class="font-mono text-slate-800"></span></div>
            <div class="flex justify-between"><span class="text-slate-500 font-bold">Room/Hall:</span><span id="detail-payment-item" class="font-semibold text-slate-800"></span></div>
            <div class="flex justify-between"><span class="text-slate-500 font-bold">Rate:</span><span id="detail-payment-rate" class="font-bold text-slate-800"></span></div>
            <div class="flex justify-between"><span class="text-slate-500 font-bold">Method:</span><span id="detail-payment-method" class="font-semibold text-slate-800"></span></div>
            <div class="flex justify-between"><span class="text-slate-500 font-bold">Date:</span><span id="detail-payment-date" class="font-semibold text-slate-800"></span></div>
            <div class="flex flex-col gap-1 pt-1 border-t border-slate-50"><span class="text-slate-500 font-bold">Description:</span><span id="detail-payment-description" class="text-slate-700 bg-slate-50 p-2 rounded-lg text-[11px] leading-relaxed font-medium"></span></div>
            <div class="flex justify-between pt-2 border-t border-slate-100"><span class="text-slate-500 font-bold">Status:</span><span id="detail-payment-status" class="font-bold"></span></div>
            <div id="detail-payment-refund" class="flex justify-between text-rose-700" hidden><span class="font-bold">Refund:</span><span id="detail-payment-refund-info" class="font-semibold text-right"></span></div>
          </div>
          <button type="button" data-action="download-invoice" class="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow-xs">Download Invoice</button>
        </div>
      </div>