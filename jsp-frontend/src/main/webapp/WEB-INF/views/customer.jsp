<%@ page pageEncoding="UTF-8" %>
<section id="screen-customer" data-screen-view="customer" hidden>
<div class="min-h-screen bg-white flex flex-col font-sans antialiased text-slate-800" id="customer-page">
  <%@ include file="customer/shared/customerHeader.jsp" %>

  <main class="flex-1 overflow-y-auto px-8 py-8 bg-slate-50/50">
    <%@ include file="customer/shared/messages.jsp" %>
    <div class="max-w-7xl mx-auto">

      <section id="customer-tab-book" data-view="book" class="space-y-6">
        <%@ include file="customer/availability/searchCriteriaForm.jsp" %>

        <div id="booking-results" class="bg-[#EAEAEA] rounded-3xl p-6 sm:p-8" data-list="available-items">
          <%@ include file="customer/availability/checkAvailabilityForm.jsp" %>
          <%@ include file="customer/availability/availabilityFoundForm.jsp" %>
        </div>
      </section>

      <section id="customer-tab-status" data-view="status" class="space-y-6" hidden>
        <%@ include file="customer/booking/activeBookingsForm.jsp" %>
      </section>

      <section id="customer-tab-feedback" data-view="feedback" class="space-y-6" hidden>
        <%@ include file="customer/feedback/submitFeedbackForm.jsp" %>
      </section>

      <section id="customer-tab-profile" data-view="profile" class="space-y-8" hidden>
        <%@ include file="customer/profile/profileForm.jsp" %>

        <%@ include file="customer/profile/bookingHistoryForm.jsp" %>

        <%@ include file="customer/payment/paymentHistoryForm.jsp" %>
      </section>

      <%@ include file="customer/payment/paymentForm.jsp" %>

      <%@ include file="customer/booking/confirmBookingForm.jsp" %>

      <%@ include file="customer/booking/bookingDetailForm.jsp" %>

      <%@ include file="customer/payment/paymentDetailForm.jsp" %>
    </div>
  </main>
  <%@ include file="customer/shared/customerFooter.jsp" %>
</div>

</section>
