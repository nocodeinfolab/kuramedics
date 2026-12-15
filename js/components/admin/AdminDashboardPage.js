import { Component } from "../../core/component.js";
import { h } from "../../utils/dom.js";
import api from "../../services/api.js";

import AdminOverview from "./AdminOverview.js";
import AdminVerifications from "./AdminVerifications.js";
import AdminUsers from "./AdminUsers.js";
import AdminSubscriptionSettings from "./AdminSubscriptionSettings.js";
import AdminAppUpdates from "./AdminAppUpdates.js";
import AdminRefundRequests from "./AdminRefundRequests.js";
import AdminBookingAnalytics from "./AdminBookingAnalytics.js";
import AdminWeeklyEarnings from "./AdminWeeklyEarnings.js";

const Icons = {
  grid: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("rect", { x: "3", y: "3", width: "7", height: "7" }),
    h("rect", { x: "14", y: "3", width: "7", height: "7" }),
    h("rect", { x: "14", y: "14", width: "7", height: "7" }),
    h("rect", { x: "3", y: "14", width: "7", height: "7" })),

  shield: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("path", { d: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" })),

  people: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("path", { d: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" }),
    h("circle", { cx: "9", cy: "7", r: "4" }),
    h("path", { d: "M23 21v-2a4 4 0 0 0-3-3.87" }),
    h("path", { d: "M16 3.13a4 4 0 0 1 0 7.75" })),

  settings: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("circle", { cx: "12", cy: "12", r: "3" }),
    h("path", { d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" })),

  logout: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }),
    h("polyline", { points: "16 17 21 12 16 7" }),
    h("line", { x1: "21", y1: "12", x2: "9", y2: "12" })),

  refresh: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("polyline", { points: "23 4 23 10 17 10" }),
    h("polyline", { points: "1 20 1 14 7 14" }),
    h("path", { d: "M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" })),

  refund: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }),
    h("path", { d: "M3 3v5h5" })),

  calendar: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("rect", { x: "3", y: "4", width: "18", height: "18", rx: "2" }),
    h("line", { x1: "16", y1: "2", x2: "16", y2: "6" }),
    h("line", { x1: "8", y1: "2", x2: "8", y2: "6" }),
    h("line", { x1: "3", y1: "10", x2: "21", y2: "10" })),

  dots: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
    h("circle", { cx: "5", cy: "12", r: "1" }),
    h("circle", { cx: "12", cy: "12", r: "1" }),
    h("circle", { cx: "19", cy: "12", r: "1" })),

  plus: () => h("svg", { width: "17", height: "17", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.6", "stroke-linecap": "round" },
    h("line", { x1: "12", y1: "5", x2: "12", y2: "19" }),
    h("line", { x1: "5", y1: "12", x2: "19", y2: "12" })),
  
  trendingUp: () => h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
  h("polyline", { points: "23 6 13.5 15.5 8.5 10.5 1 18" }),
  h("polyline", { points: "17 6 23 6 23 12" })),
};

const unwrap = (res) => (res && res.data !== undefined ? res.data : res);

export default class AdminDashboardPage extends Component {
  constructor() {
    super();

    this.activeSection = "overview";
    this.loading = true;
    this.admin = null;
    this.accessDenied = false;
    this.pendingCount = 0;
    this.pendingRefundCount = 0;
    this.moreMenuOpen = false;

    this._sectionInstances = {};
    this._sectionWrappers = {};

    this.mobilePrimaryIds = ["overview", "verifications", "refunds", "users"];

    this.sections = [
      { id: "overview", label: "Overview", icon: Icons.grid, group: null },
      { id: "verifications", label: "Verifications", icon: Icons.shield, badgeKey: "pendingCount", group: "Review Queue" },
      { id: "refunds", label: "Refunds", icon: Icons.refund, badgeKey: "pendingRefundCount", group: "Review Queue" },
      { id: "bookings", label: "Bookings", icon: Icons.calendar, group: "Manage" },
      { id: "earnings", label: "Weekly Earnings", icon: Icons.trendingUp, group: "Manage" },
      { id: "users", label: "Users", icon: Icons.people, group: "Manage" },
      { id: "subscription", label: "Subscription Settings", icon: Icons.settings, group: "Manage" },
      { id: "updates", label: "App Updates", icon: Icons.refresh, group: "Manage" },
    ];
  }

  afterMount() {
    this.checkAccessAndLoad();
  }

  checkAccessAndLoad() {
    const token = localStorage.getItem("accessToken");
    const cachedUser = localStorage.getItem("user");

    if (!token || !cachedUser) {
      window.location.hash = "/admin/login";
      return;
    }

    let user;
    try {
      user = JSON.parse(cachedUser);
    } catch {
      window.location.hash = "/admin/login";
      return;
    }

    if (user.role !== "admin") {
      this.accessDenied = true;
      this.loading = false;
      this.update();
      return;
    }

    this.admin = user;
    this.loading = false;

    this.update();
    this.updateContent();
    this.fetchBadgeCounts();
  }

  getCurrentSection() {
    return this.sections.find((section) => section.id === this.activeSection) || this.sections[0];
  }

  getInitials() {
    const name = String(this.admin?.full_name || "Admin").trim();
    if (!name) return "AD";
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  async fetchBadgeCounts() {
    try {
      const [verifRes, refundRes] = await Promise.all([
        api.get("/admin/doctor-verifications?status=all&limit=1").catch(() => null),
        api.get("/admin/refund-requests?status=requested&limit=1").catch(() => null),
      ]);

      if (verifRes) {
        const verif = unwrap(verifRes) || {};
        const pendingVerif = Number(verif?.counts?.pending_review ?? verif?.counts?.pending ?? 0);
        if (Number.isFinite(pendingVerif)) {
          this.pendingCount = pendingVerif;
        }
      }

      if (refundRes) {
        const refund = unwrap(refundRes) || {};
        const pendingRefund = Number(refund?.pagination?.total ?? refund?.total ?? 0);
        if (Number.isFinite(pendingRefund)) {
          this.pendingRefundCount = pendingRefund;
        }
      }

      this.syncNavIndicators();
    } catch (err) {
      console.warn("Could not load admin badge counts:", err);
    }
  }

  setSection(sectionId) {
    if (this.activeSection === sectionId) return;
    this.activeSection = sectionId;
    this.updateContent();
    this.syncNavIndicators();
  }

  onPendingRefundCountChanged(count) {
    this.pendingRefundCount = Number(count || 0);
    this.syncNavIndicators();
  }

  onPendingCountChanged(count) {
    this.pendingCount = Number(count || 0);
    this.syncNavIndicators();
  }

  setMoreMenuOpen(open) {
    this.moreMenuOpen = Boolean(open);
    if (!this.el) return;

    const menu = this.el.querySelector(".admin-more-menu");
    const backdrop = this.el.querySelector(".admin-more-backdrop");

    if (menu) menu.hidden = !this.moreMenuOpen;
    if (backdrop) backdrop.hidden = !this.moreMenuOpen;
  }

  logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.location.hash = "/admin/login";
  }

  render() {
    if (this.loading) {
      return h("div", { class: "admin-loading" }, "Loading admin dashboard...");
    }

    if (this.accessDenied) {
      return h(
        "div",
        { style: "max-width: 480px; margin: 60px auto; padding: var(--space-5); text-align: center;" },
        h("h1", { class: "admin-header__title" }, "Access Denied"),
        h("p", { class: "admin-muted" }, "This account does not have admin access."),
        h(
          "button",
          {
            class: "btn btn-primary",
            style: "margin-top: var(--space-4);",
            onclick: () => { window.location.hash = "/"; },
          },
          "Return Home"
        )
      );
    }

    return h(
      "div",
      { class: "admin-dashboard" },
      this.renderSidebar(),
      h(
        "div",
        { class: "admin-dashboard__main" },
        this.renderTopbar(),
        h("main", { id: "admin-dashboard-content", class: "admin-dashboard__content" })
      ),
      this.renderMobileNav()
    );
  }

  renderSidebar() {
    return h(
      "nav",
      { class: "admin-sidebar", "aria-label": "Admin navigation" },
      h(
        "div",
        { class: "admin-sidebar__brand" },
        h("span", { class: "admin-sidebar__brand-mark" }, Icons.plus()),
        h(
          "div",
          { class: "admin-sidebar__brand-text" },
          h("span", { class: "admin-sidebar__brand-name" }, "YerosCare"),
          h("span", { class: "admin-sidebar__brand-sub" }, "Admin console")
        )
      ),
      h("div", { class: "admin-sidebar__nav" }, this.renderSidebarNav()),
      h(
        "div",
        { class: "admin-sidebar__footer" },
        h(
          "div",
          { class: "admin-sidebar__profile" },
          h("span", { class: "admin-avatar" }, this.getInitials()),
          h(
            "div",
            { class: "admin-sidebar__profile-meta" },
            h("span", { class: "admin-sidebar__profile-name" }, this.admin?.full_name || "Admin"),
            h("span", { class: "admin-sidebar__profile-role" }, "Administrator")
          )
        ),
        h(
          "button",
          {
            type: "button",
            class: "admin-sidebar__logout",
            title: "Log out",
            "aria-label": "Log out",
            onclick: () => this.logout(),
          },
          Icons.logout()
        )
      )
    );
  }

  renderSidebarNav() {
    const nodes = [];
    let lastGroup = undefined;

    this.sections.forEach((section) => {
      if (section.group !== lastGroup) {
        if (section.group) {
          nodes.push(h("div", { class: "admin-sidebar__section-label" }, section.group));
        }
        lastGroup = section.group;
      }
      nodes.push(this.renderSidebarItem(section));
    });

    return nodes;
  }

  renderSidebarItem(section) {
    const isActive = this.activeSection === section.id;
    const badgeCount = section.badgeKey ? Number(this[section.badgeKey] || 0) : 0;

    return h(
      "button",
      {
        type: "button",
        class: `admin-sidebar__item ${isActive ? "admin-sidebar__item--active" : ""}`,
        "data-section": section.id,
        "aria-current": isActive ? "page" : undefined,
        onclick: () => this.setSection(section.id),
      },
      h("span", { class: "admin-sidebar__icon" }, section.icon()),
      h("span", { class: "admin-sidebar__label" }, section.label),
      section.badgeKey
        ? h(
            "span",
            {
              class: "admin-sidebar__badge",
              "data-badge-for": section.id,
              hidden: badgeCount <= 0,
            },
            badgeCount > 0 ? String(badgeCount) : ""
          )
        : null
    );
  }

  renderTopbar() {
    const current = this.getCurrentSection();
    const totalReview = Number(this.pendingCount || 0) + Number(this.pendingRefundCount || 0);

    return h(
      "header",
      { class: "admin-topbar" },
      h(
        "div",
        { class: "admin-topbar__left" },
        h(
          "div",
          { class: "admin-topbar__mobile-brand" },
          h("span", { class: "admin-sidebar__brand-mark" }, Icons.plus()),
          h(
            "div",
            { class: "admin-topbar__mobile-brand-text" },
            h("span", { class: "admin-topbar__brand-name" }, "YerosCare"),
            h("span", { class: "admin-topbar__brand-sub" }, "Admin console")
          )
        ),
        h(
          "nav",
          { class: "admin-topbar__breadcrumb", "aria-label": "Breadcrumb" },
          h("span", { class: "admin-topbar__crumb-muted" }, "Admin"),
          h("span", { class: "admin-topbar__crumb-sep" }, "/"),
          h("span", { class: "admin-topbar__crumb-current", "data-current-section-label": "" }, current?.label || "Overview")
        )
      ),
      h(
        "div",
        { class: "admin-topbar__right" },
        h(
          "button",
          {
            type: "button",
            class: "admin-review-pill",
            "data-review-pill": "",
            hidden: totalReview <= 0,
            onclick: () => this.setSection("verifications"),
          },
          h("span", { class: "admin-review-pill__dot" }),
          h(
            "span",
            { "data-review-pill-text": "" },
            `${totalReview} item${totalReview === 1 ? "" : "s"} need review`
          )
        ),
        h(
          "button",
          {
            type: "button",
            class: "admin-topbar__avatar",
            title: "Account menu",
            "aria-label": "Account menu",
            onclick: () => this.setMoreMenuOpen(true),
          },
          this.getInitials()
        )
      )
    );
  }

  renderMobileNav() {
    const primarySections = this.mobilePrimaryIds
      .map((id) => this.sections.find((section) => section.id === id))
      .filter(Boolean);

    return h(
      "nav",
      { class: "admin-bottom-nav", "aria-label": "Admin mobile navigation" },
      primarySections.map((section) => this.renderMobileNavItem(section)),
      h(
        "button",
        {
          type: "button",
          class: "admin-bottom-nav__item admin-bottom-nav__item--more",
          "data-more-button": "",
          onclick: () => this.setMoreMenuOpen(!this.moreMenuOpen),
        },
        h("span", { class: "admin-bottom-nav__icon" }, Icons.dots()),
        h("span", { class: "admin-bottom-nav__label" }, "More")
      ),
      this.renderMoreMenu()
    );
  }

  renderMobileNavItem(section) {
    const isActive = this.activeSection === section.id;
    const badgeCount = section.badgeKey ? Number(this[section.badgeKey] || 0) : 0;

    return h(
      "button",
      {
        type: "button",
        class: `admin-bottom-nav__item ${isActive ? "admin-bottom-nav__item--active" : ""}`,
        "data-section": section.id,
        onclick: () => this.setSection(section.id),
      },
      h(
        "span",
        { class: "admin-bottom-nav__icon" },
        section.icon(),
        section.badgeKey
          ? h(
              "span",
              {
                class: "admin-bottom-nav__badge",
                "data-badge-for": section.id,
                hidden: badgeCount <= 0,
              },
              badgeCount > 0 ? String(badgeCount) : ""
            )
          : null
      ),
      h("span", { class: "admin-bottom-nav__label" }, section.label)
    );
  }

  renderMoreMenu() {
    const moreSections = this.sections.filter((section) => !this.mobilePrimaryIds.includes(section.id));

    return [
      h("div", {
        class: "admin-more-backdrop",
        hidden: !this.moreMenuOpen,
        onclick: () => this.setMoreMenuOpen(false),
      }),
      h(
        "div",
        { class: "admin-more-menu", hidden: !this.moreMenuOpen },
        moreSections.map((section) => {
          const isActive = this.activeSection === section.id;
          const badgeCount = section.badgeKey ? Number(this[section.badgeKey] || 0) : 0;

          return h(
            "button",
            {
              type: "button",
              class: `admin-more-menu__item ${isActive ? "admin-more-menu__item--active" : ""}`,
              "data-section": section.id,
              onclick: () => {
                this.setSection(section.id);
                this.setMoreMenuOpen(false);
              },
            },
            h("span", { class: "admin-more-menu__icon" }, section.icon()),
            h("span", {}, section.label),
            section.badgeKey
              ? h(
                  "span",
                  {
                    class: "admin-sidebar__badge",
                    "data-badge-for": section.id,
                    hidden: badgeCount <= 0,
                  },
                  badgeCount > 0 ? String(badgeCount) : ""
                )
              : null
          );
        }),
        h("div", { class: "admin-more-menu__divider" }),
        h(
          "button",
          {
            type: "button",
            class: "admin-more-menu__item admin-more-menu__item--danger",
            onclick: () => {
              this.setMoreMenuOpen(false);
              this.logout();
            },
          },
          h("span", { class: "admin-more-menu__icon" }, Icons.logout()),
          h("span", {}, "Log out")
        )
      ),
    ];
  }

  syncNavIndicators() {
    if (!this.el) return;

    this.el.querySelectorAll("[data-section]").forEach((btn) => {
      const isActive = btn.dataset.section === this.activeSection;

      if (btn.classList.contains("admin-sidebar__item")) {
        btn.classList.toggle("admin-sidebar__item--active", isActive);
      }
      if (btn.classList.contains("admin-bottom-nav__item")) {
        btn.classList.toggle("admin-bottom-nav__item--active", isActive);
      }
      if (btn.classList.contains("admin-more-menu__item")) {
        btn.classList.toggle("admin-more-menu__item--active", isActive);
      }

      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    this.sections.forEach((section) => {
      if (!section.badgeKey) return;

      const count = Number(this[section.badgeKey] || 0);
      this.el.querySelectorAll(`[data-badge-for="${section.id}"]`).forEach((badge) => {
        badge.textContent = count > 0 ? String(count) : "";
        badge.hidden = count <= 0;
      });
    });

    const moreBtn = this.el.querySelector("[data-more-button]");
    if (moreBtn) {
      const isMoreActive = !this.mobilePrimaryIds.includes(this.activeSection);
      moreBtn.classList.toggle("admin-bottom-nav__item--active", isMoreActive);
    }

    const totalReview = Number(this.pendingCount || 0) + Number(this.pendingRefundCount || 0);
    const pill = this.el.querySelector("[data-review-pill]");
    if (pill) {
      pill.hidden = totalReview <= 0;
      const pillText = pill.querySelector("[data-review-pill-text]");
      if (pillText) {
        pillText.textContent = `${totalReview} item${totalReview === 1 ? "" : "s"} need review`;
      }
    }

    const crumb = this.el.querySelector("[data-current-section-label]");
    if (crumb) {
      crumb.textContent = this.getCurrentSection()?.label || "Overview";
    }
  }

  // kept as alias for any older calls
  updateSidebarActiveState() {
    this.syncNavIndicators();
  }

  updateContent() {
    if (!this.el) return;
    const container = this.el.querySelector("#admin-dashboard-content");
    if (!container) return;

    Object.entries(this._sectionWrappers).forEach(([id, wrapper]) => {
      wrapper.style.display = id === this.activeSection ? "" : "none";
    });

    if (this._sectionInstances[this.activeSection]) {
      const wrapper = this._sectionWrappers[this.activeSection];
      if (wrapper && wrapper.parentNode !== container) {
        container.appendChild(wrapper);
      }
      return;
    }

    const wrapper = document.createElement("div");
    container.appendChild(wrapper);
    this._sectionWrappers[this.activeSection] = wrapper;

    let instance;
    switch (this.activeSection) {
      case "overview":
        instance = new AdminOverview();
        break;
      case "verifications":
        instance = new AdminVerifications((count) => this.onPendingCountChanged(count));
        break;
      case "refunds":
        instance = new AdminRefundRequests((count) => this.onPendingRefundCountChanged(count));
        break;
      case "bookings":
        instance = new AdminBookingAnalytics();
        break;
      case "earnings":
        instance = new AdminWeeklyEarnings();
        break;
      case "users":
        instance = new AdminUsers();
        break;
      case "subscription":
        instance = new AdminSubscriptionSettings();
        break;
      case "updates":
        instance = new AdminAppUpdates();
        break;
      default:
        instance = new AdminOverview();
    }

    this._sectionInstances[this.activeSection] = instance;
    instance.mount(wrapper);
  }
}
