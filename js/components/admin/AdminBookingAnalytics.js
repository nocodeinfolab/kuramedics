import { Component } from "../../core/component.js";
import { h } from "../../utils/dom.js";
import api from "../../services/api.js";

const PAGE_LIMIT = 25;

const TABS = [
  { id: "all", label: "All Bookings" },
  { id: "grouped", label: "By Doctor" },
  { id: "upcoming", label: "Upcoming" },
  { id: "confirmed", label: "Confirmed" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Payment Pending" },
  { id: "failed", label: "Payment Failed" },
];

const TAB_META = {
  all: { label: "All Bookings", helper: "Every booking across all doctors." },
  grouped: { label: "Bookings by Doctor", helper: "Aggregated booking counts and payment totals per doctor." },
  upcoming: { label: "Upcoming Appointments", helper: "Future bookings that are still pending or confirmed." },
  confirmed: { label: "Confirmed (not completed)", helper: "Bookings confirmed by the doctor but not yet marked completed." },
  completed: { label: "Completed Bookings", helper: "Bookings marked completed." },
  cancelled: { label: "Cancelled Bookings", helper: "Bookings that were cancelled." },
  paid: { label: "Paid Bookings", helper: "Bookings with payment status paid." },
  pending: { label: "Payment Pending", helper: "Bookings waiting for payment." },
  failed: { label: "Payment Failed", helper: "Bookings whose payment failed." },
};

const unwrap = (res) => (res && res.data !== undefined ? res.data : res);

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const capitalize = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const statusPillClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "completed") return "success";
  if (s === "cancelled") return "danger";
  if (s === "confirmed") return "info";
  if (s === "pending") return "warning";
  return "neutral";
};

const paymentPillClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "paid") return "success";
  if (s === "failed") return "danger";
  if (s === "pending") return "warning";
  return "neutral";
};

export default class AdminBookingAnalytics extends Component {
  constructor() {
    super();

    this.tab = "all";
    this.limit = PAGE_LIMIT;
    this.offset = 0;
    this.items = [];
    this.total = 0;
    this.loading = true;
    this.error = "";
    this.doctors = [];
    this.doctorId = "";
    this.includeArchived = false;
    this.loadSeq = 0;
  }

  async afterMount() {
    await this.loadDoctors();
    await this.load();
  }

  async loadDoctors() {
    try {
      const res = await api.get("/admin/bookings/grouped-by-doctor");
      const data = unwrap(res) || {};
      const items = Array.isArray(data.items) ? data.items : [];
      this.doctors = items.map((doctor) => ({
        doctor_id: doctor.doctor_id,
        doctor_name: doctor.doctor_name,
        doctor_email: doctor.doctor_email,
      }));
    } catch {
      this.doctors = [];
    }
  }

  setTab(tabId) {
    if (this.tab === tabId) return;
    this.tab = tabId;
    this.offset = 0;
    this.load();
  }

  changePage(direction) {
    const nextOffset = this.offset + direction * this.limit;
    if (nextOffset < 0) return;
    if (direction > 0 && nextOffset >= this.total) return;
    this.offset = nextOffset;
    this.load();
  }

  async load() {
    const seq = ++this.loadSeq;
    this.loading = true;
    this.error = "";
    this.update();

    try {
      let res;
      const params = new URLSearchParams();

      if (this.includeArchived) {
        params.set("include_archived", "true");
      }

      if (this.tab === "grouped") {
        const qs = params.toString();
        res = await api.get(`/admin/bookings/grouped-by-doctor${qs ? `?${qs}` : ""}`);
      } else {
        params.set("limit", String(this.limit));
        params.set("offset", String(this.offset));

        if (this.tab === "all" && this.doctorId) {
          params.set("doctor_id", this.doctorId);
        }

        const qs = params.toString();

        if (["cancelled", "completed", "confirmed", "upcoming"].includes(this.tab)) {
          res = await api.get(`/admin/bookings/${this.tab}?${qs}`);
        } else if (["paid", "pending", "failed"].includes(this.tab)) {
          res = await api.get(`/admin/bookings/payment-status/${this.tab}?${qs}`);
        } else {
          res = await api.get(`/admin/bookings?${qs}`);
        }
      }

      if (seq !== this.loadSeq) return;

      const data = unwrap(res) || {};
      const items = Array.isArray(data.items) ? data.items : [];

      this.items = items;
      this.total = Number(data.total ?? data.pagination?.total ?? items.length);

      if (this.tab === "grouped" && items.length && this.doctors.length === 0) {
        this.doctors = items.map((doctor) => ({
          doctor_id: doctor.doctor_id,
          doctor_name: doctor.doctor_name,
          doctor_email: doctor.doctor_email,
        }));
      }

      this.loading = false;
      this.update();
    } catch (err) {
      if (seq !== this.loadSeq) return;

      this.loading = false;
      this.error = err?.message || "Failed to load booking analytics.";
      this.items = [];
      this.total = 0;
      this.update();
    }
  }

  render() {
    return h(
      "div",
      { class: "admin-booking-page" },
      this.renderHeader(),
      this.renderFilters(),
      this.renderResults()
    );
  }

  renderHeader() {
    return h(
      "section",
      { class: "admin-header" },
      h(
        "div",
        {},
        h("p", { class: "admin-header__eyebrow" }, "Operations"),
        h("h1", { class: "admin-header__title" }, "Booking Analytics"),
        h(
          "p",
          { class: "admin-header__subtitle" },
          "Track appointments across all doctors, payment states, and upcoming consultations."
        )
      ),
      h(
        "div",
        { class: "admin-header__actions" },
        h(
          "label",
          { class: "admin-archive-toggle" },
          h("input", {
            type: "checkbox",
            checked: this.includeArchived,
            onchange: (event) => {
              this.includeArchived = event.target.checked;
              this.offset = 0;
              this.load();
            },
          }),
          h("span", {}, "Include archived")
        ),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-outline admin-btn-sm",
            disabled: this.loading,
            onclick: () => this.load(),
          },
          this.loading ? "Refreshing…" : "Refresh"
        )
      )
    );
  }

  renderFilters() {
    return h(
      "div",
      { class: "admin-booking-filters" },
      h(
        "div",
        { class: "admin-tabs admin-booking-tabs", role: "tablist" },
        TABS.map((tab) =>
          h(
            "button",
            {
              type: "button",
              role: "tab",
              class: `admin-tab ${this.tab === tab.id ? "admin-tab--active" : ""}`,
              "aria-selected": this.tab === tab.id ? "true" : "false",
              onclick: () => this.setTab(tab.id),
            },
            tab.label
          )
        )
      ),
      this.tab === "all"
        ? h(
            "div",
            { class: "admin-booking-doctor-filter" },
            h("span", { class: "admin-form-label" }, "Doctor"),
            h(
              "select",
              {
                class: "admin-form-select",
                onchange: (event) => {
                  this.doctorId = event.target.value;
                  this.offset = 0;
                  this.load();
                },
              },
              h("option", { value: "", selected: !this.doctorId }, "All doctors"),
              this.doctors.map((doctor) =>
                h(
                  "option",
                  {
                    value: doctor.doctor_id,
                    selected: this.doctorId === doctor.doctor_id,
                  },
                  doctor.doctor_name || doctor.doctor_email || doctor.doctor_id
                )
              )
            )
          )
        : null
    );
  }

  renderResults() {
    const meta = TAB_META[this.tab] || { label: "Bookings", helper: "" };
    const countLabel = this.loading
      ? "Loading…"
      : this.tab === "grouped"
        ? `${this.items.length} doctor${this.items.length === 1 ? "" : "s"}`
        : `${this.total} booking${this.total === 1 ? "" : "s"}`;

    return h(
      "div",
      { class: "admin-card" },
      h(
        "div",
        { class: "admin-card__header" },
        h(
          "div",
          {},
          h("h2", { class: "admin-card__title" }, meta.label),
          meta.helper ? h("p", { class: "admin-muted", style: "margin: 4px 0 0;" }, meta.helper) : null
        ),
        h("span", { class: "admin-muted" }, countLabel)
      ),
      this.renderBody(),
      this.renderPagination()
    );
  }

  renderBody() {
    if (this.error) {
      return h(
        "div",
        { class: "admin-alert admin-alert--error" },
        h("div", {}, this.error),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-outline admin-btn-sm",
            style: "margin-top: 10px;",
            onclick: () => this.load(),
          },
          "Retry"
        )
      );
    }

    if (this.loading) {
      return h("div", { class: "admin-empty-state" }, "Loading bookings…");
    }

    if (!this.items.length) {
      return h("div", { class: "admin-empty-state" }, "No bookings found for this view.");
    }

    if (this.tab === "grouped") {
      return h(
        "div",
        { class: "admin-row-list" },
        this.items.map((doctor) => this.renderDoctorGroup(doctor))
      );
    }

    return h(
      "div",
      { class: "admin-row-list" },
      this.items.map((booking) => this.renderBookingRow(booking))
    );
  }

  renderPagination() {
    if (this.tab === "grouped" || this.total <= this.limit) return null;

    const start = this.total === 0 ? 0 : this.offset + 1;
    const end = Math.min(this.offset + this.items.length, this.total);

    return h(
      "div",
      { class: "admin-pagination" },
      h("span", { class: "admin-muted" }, `Showing ${start}–${end} of ${this.total}`),
      h(
        "div",
        { class: "admin-pagination__actions" },
        h(
          "button",
          {
            type: "button",
            class: "btn btn-outline admin-btn-sm",
            disabled: this.offset <= 0 || this.loading,
            onclick: () => this.changePage(-1),
          },
          "Previous"
        ),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-outline admin-btn-sm",
            disabled: this.offset + this.limit >= this.total || this.loading,
            onclick: () => this.changePage(1),
          },
          "Next"
        )
      )
    );
  }

  renderBookingRow(booking) {
    const statusClass = statusPillClass(booking.status);
    const paymentClass = paymentPillClass(booking.payment_status);

    const serviceLabel =
      booking.consultation_service_name ||
      booking.consultation_type ||
      "Consultation";

    return h(
      "div",
      { class: "admin-row admin-booking-row" },
      h(
        "div",
        { class: "admin-row__top" },
        h(
          "div",
          { style: "min-width: 0;" },
          h(
            "p",
            { class: "admin-row__title" },
            `${booking.patient_name || "Patient"} → ${booking.doctor_name || "Doctor"}`
          ),
          h(
            "p",
            { class: "admin-row__subtitle" },
            `${formatDateTime(booking.booking_date)} · ${serviceLabel}`
          )
        ),
        h(
          "div",
          { class: "admin-booking-row__badges" },
          h("span", { class: `admin-pill admin-pill--${statusClass}` }, capitalize(booking.status || "unknown")),
          h(
            "span",
            { class: `admin-pill admin-pill--${paymentClass}` },
            `Payment: ${capitalize(booking.payment_status || "unknown")}`
          )
        )
      ),
      h(
        "div",
        { class: "admin-booking-row__meta" },
        h("span", {}, `Fee: ${formatCurrency(booking.consultation_fee_amount)}`),
        booking.consultation_fee_type
          ? h("span", {}, `Type: ${capitalize(booking.consultation_fee_type)}`)
          : null,
        booking.consultation_duration_minutes
          ? h("span", {}, `${booking.consultation_duration_minutes} min`)
          : null,
        booking.payment_required === false ? h("span", {}, "No payment required") : null,
        booking.reason
          ? h("span", { class: "admin-booking-row__reason", title: booking.reason }, `Reason: ${booking.reason}`)
          : null
      )
    );
  }

  renderDoctorGroup(doctor) {
    return h(
      "div",
      { class: "admin-row" },
      h(
        "div",
        { class: "admin-row__top" },
        h(
          "div",
          { style: "min-width: 0;" },
          h("p", { class: "admin-row__title" }, doctor.doctor_name || "Unnamed doctor"),
          h(
            "p",
            { class: "admin-row__subtitle" },
            [doctor.doctor_email, doctor.doctor_specialization].filter(Boolean).join(" · ") || "Doctor"
          )
        ),
        h(
          "span",
          { class: "admin-pill admin-pill--info" },
          `${doctor.total_bookings ?? 0} booking${Number(doctor.total_bookings) === 1 ? "" : "s"}`
        )
      ),
      h(
        "div",
        { class: "admin-booking-stats-grid" },
        this.renderStat("Completed", doctor.completed_bookings, "success"),
        this.renderStat("Cancelled", doctor.cancelled_bookings, "danger"),
        this.renderStat("Confirmed", doctor.confirmed_bookings, "info"),
        this.renderStat("Pending", doctor.pending_bookings, "warning"),
        this.renderStat("Paid", doctor.paid_bookings, "success"),
        this.renderStat("Pay Pending", doctor.payment_pending_bookings, "warning"),
        this.renderStat("Pay Failed", doctor.payment_failed_bookings, "danger"),
        this.renderStat("Paid total", formatCurrency(doctor.total_paid_amount))
      ),
      h(
        "div",
        { class: "admin-row__meta" },
        doctor.last_booking_date
          ? h("span", {}, `Last booking: ${formatDateTime(doctor.last_booking_date)}`)
          : null,
        doctor.next_upcoming_booking_date
          ? h("span", {}, `Next upcoming: ${formatDateTime(doctor.next_upcoming_booking_date)}`)
          : null,
        doctor.account_status
          ? h("span", {}, `Account: ${capitalize(doctor.account_status)}`)
          : null
      )
    );
  }

  renderStat(label, value, tone = "") {
    return h(
      "div",
      { class: "admin-booking-stat" },
      h("span", { class: "admin-booking-stat__label" }, label),
      h(
        "strong",
        { class: `admin-booking-stat__value ${tone ? `is-${tone}` : ""}` },
        String(value ?? 0)
      )
    );
  }

  update() {
  if (!this.el) return;

  const prevTabs = this.el.querySelector(".admin-booking-tabs");
  const prevScrollLeft = prevTabs ? prevTabs.scrollLeft : 0;

  const tree = this.render();
  const nodes = (Array.isArray(tree) ? tree : [tree]).flat().filter(Boolean);
  this.el.replaceChildren(...nodes);

  const nextTabs = this.el.querySelector(".admin-booking-tabs");
  if (nextTabs) {
    nextTabs.scrollLeft = prevScrollLeft;
    requestAnimationFrame(() => {
      if (nextTabs.isConnected) nextTabs.scrollLeft = prevScrollLeft;
    });
  }
}
}
