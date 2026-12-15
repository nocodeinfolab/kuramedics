import { Component } from "../../core/component.js";
import { h } from "../../utils/dom.js";
import api from "../../services/api.js";

const unwrap = (res) => (res && res.data !== undefined ? res.data : res);

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default class AdminWeeklyEarnings extends Component {
  constructor() {
    super();
    this.loading = true;
    this.error = "";
    this.items = [];
    this.totals = null;
    this.weekLabel = "";
    this.weekStart = null;
    this.weekEnd = null;
  }

  async afterMount() {
    await this.load();
  }

  async load() {
    this.loading = true;
    this.error = "";
    this.update();

    try {
      // include_archived=true: earnings are payments already received;
      // archiving a booking shouldn't hide the money that was collected.
      const res = await api.get(
        "/admin/bookings/doctors-weekly-earnings?include_archived=true"
      );
      const data = unwrap(res) || {};

      this.items = Array.isArray(data.items) ? data.items : [];
      this.totals = data.totals || null;
      this.weekLabel = data.week_label || "";
      this.weekStart = data.week_start || null;
      this.weekEnd = data.week_end || null;
      this.loading = false;
      this.update();
    } catch (err) {
      this.loading = false;
      this.error = err?.message || "Failed to load weekly earnings.";
      this.items = [];
      this.totals = null;
      this.update();
    }
  }

  render() {
    return h(
      "div",
      { class: "admin-weekly-earnings-page" },
      this.renderHeader(),
      this.renderSummary(),
      this.renderList()
    );
  }

  renderHeader() {
    return h(
      "section",
      { class: "admin-header" },
      h(
        "div",
        {},
        h("p", { class: "admin-header__eyebrow" }, "Finance"),
        h("h1", { class: "admin-header__title" }, "Doctors' Weekly Earnings"),
        h(
          "p",
          { class: "admin-header__subtitle" },
          this.weekLabel
            ? `Paid consultation fees received ${this.weekLabel} (Monday–Sunday).`
            : "Paid consultation fees received this week (Monday–Sunday)."
        )
      ),
      h(
        "div",
        { class: "admin-header__actions" },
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

  renderSummary() {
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

    if (this.loading && !this.totals) {
      return h(
        "div",
        { class: "admin-card" },
        h("div", { class: "admin-empty-state" }, "Loading weekly earnings…")
      );
    }

    const totals = this.totals || {};
    const stats = [
      { label: "Doctors earning", value: String(this.items.length) },
      { label: "Paid bookings", value: String(totals.paid_bookings ?? 0) },
      { label: "Gross", value: formatCurrency(totals.gross_earnings) },
      { label: "Platform commission", value: formatCurrency(totals.platform_commission) },
      { label: "Net to doctors", value: formatCurrency(totals.net_earnings) },
    ];

    return h(
      "div",
      { class: "admin-stats-grid" },
      stats.map((stat) =>
        h(
          "div",
          { class: "admin-stat-card" },
          h("p", { class: "admin-stat-card__label" }, stat.label),
          h("p", { class: "admin-stat-card__value" }, stat.value)
        )
      )
    );
  }

  renderList() {
    if (this.error) return null;
    if (this.loading && !this.items.length) return null;

    return h(
      "div",
      { class: "admin-card" },
      h(
        "div",
        { class: "admin-card__header" },
        h(
          "div",
          {},
          h("h2", { class: "admin-card__title" }, "Earnings by doctor"),
          h(
            "p",
            { class: "admin-muted", style: "margin: 4px 0 0;" },
            "Only doctors with at least one paid booking this week are listed."
          )
        ),
        h(
          "span",
          { class: "admin-muted" },
          this.loading
            ? "Loading…"
            : `${this.items.length} doctor${this.items.length === 1 ? "" : "s"}`
        )
      ),
      this.items.length === 0
        ? h(
            "div",
            { class: "admin-empty-state" },
            "No doctor has earned money this week yet."
          )
        : h(
            "div",
            { class: "admin-row-list" },
            this.items.map((doctor) => this.renderDoctorRow(doctor))
          )
    );
  }

  renderDoctorRow(doctor) {
    const commissionPct =
      Math.round(Number(doctor.commission_rate || 0) * 1000) / 10;
    const subtitle =
      [doctor.doctor_email, doctor.doctor_specialization]
        .filter(Boolean)
        .join(" · ") || "Doctor";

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
          h("p", { class: "admin-row__subtitle" }, subtitle)
        ),
        h(
          "span",
          { class: "admin-pill admin-pill--success" },
          formatCurrency(doctor.net_earnings)
        )
      ),
      h(
        "div",
        { class: "admin-booking-stats-grid" },
        this.renderStat("Paid bookings", doctor.paid_bookings),
        this.renderStat("Gross", formatCurrency(doctor.gross_earnings)),
        this.renderStat(
          `Commission (${commissionPct}%)`,
          formatCurrency(doctor.platform_commission),
          "warning"
        ),
        this.renderStat("Net", formatCurrency(doctor.net_earnings), "success")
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
    const tree = this.render();
    const nodes = (Array.isArray(tree) ? tree : [tree]).flat().filter(Boolean);
    this.el.replaceChildren(...nodes);
  }
}
