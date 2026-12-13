import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  CalendarCheck,
  Users,
  Layers,
  ArrowUpRight,
  RefreshCw,
  Plus,
  Clock,
  ShieldCheck,
} from "lucide-react";
import "./Dashboard.css";

import Sidebar from "../../../components/Sidebar/Sidebar";
import Navbar from "../../../components/Navbar/Navbar";
import {
  getAllPackagesCms,
  getAllBookingsCms,
  getAllUsersCms,
  getAllCategoriesCms,
  getAllWorkPermitsCms,
  getAllVisaApplicationsCms,
  getAllInsuranceApplicationsCms,
  getAllHotelBookingsCms,
} from "../../../api/BackendApi";

const extractTotal = (response) => {
  const payload = response?.data?.data;
  if (typeof payload?.total === "number") return payload.total;
  if (Array.isArray(payload?.data)) return payload.data.length;
  if (Array.isArray(payload)) return payload.length;
  return 0;
};

const extractRows = (response) => {
  const payload = response?.data?.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
};

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || amount === "") return "—";
  const num = Number(amount);
  return Number.isNaN(num) ? "—" : `NPR ${num.toLocaleString()}`;
};

const getStatusClass = (status) => {
  switch ((status || "").toUpperCase()) {
    case "CONFIRMED":
    case "COMPLETED":
    case "APPROVED":
    case "ISSUED":
    case "VERIFIED":
    case "PAID":
      return "badge-success";
    case "CANCELLED":
    case "REJECTED":
    case "FAILED":
      return "badge-danger";
    default:
      return "badge-pending";
  }
};

const getInitials = (text) => {
  if (!text) return "G";
  const parts = String(text).trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return String(text).slice(0, 2).toUpperCase();
};

const loadDashboardMetrics = async ({
  canViewCMS,
  canViewBooking,
  isAdmin,
}) => {
  const tasks = [];
  const keys = [];

  if (canViewCMS) {
    tasks.push(getAllPackagesCms(1));
    keys.push("packages");

    tasks.push(getAllCategoriesCms(1));
    keys.push("categories");
  }

  if (canViewBooking) {
    tasks.push(getAllBookingsCms(1));
    keys.push("bookings");

    tasks.push(getAllHotelBookingsCms(1));
    keys.push("hotelBookings");

    tasks.push(getAllWorkPermitsCms(1));
    keys.push("workPermits");

    tasks.push(getAllVisaApplicationsCms(1));
    keys.push("visaApplications");

    tasks.push(getAllInsuranceApplicationsCms(1));
    keys.push("insuranceApplications");
  }

  if (isAdmin) {
    tasks.push(getAllUsersCms(1));
    keys.push("users");
  }

  const results = await Promise.allSettled(tasks);

  const nextStats = {
    packages: 0,
    bookings: 0,
    users: 0,
    categories: 0,
  };
  const unifiedItems = [];

  results.forEach((result, idx) => {
    const key = keys[idx];
    if (result.status !== "fulfilled") return;

    const res = result.value;
    if (res?.data?.status === false) return;

    if (key === "packages" || key === "categories" || key === "users") {
      if (res?.data?.status) {
        nextStats[key] = extractTotal(res);
      }
      return;
    }

    const rows = extractRows(res);

    if (key === "bookings") {
      nextStats.bookings = extractTotal(res);
      rows.forEach((b) => {
        unifiedItems.push({
          uid: `booking-${b.id}`,
          reference: b.booking_reference || `#${b.id}`,
          customerName: b.user?.name || b.user?.email || "Guest",
          customerEmail: b.user?.name ? b.user?.email || "" : "",
          serviceType: b.booking_type || "BOOKING",
          item: b.package?.title || b.pricing_tier?.service || "—",
          date: b.start_date || b.created_at,
          amount: b.total_amount,
          status: b.status || "PENDING",
          paymentStatus: b.payment_status || "PENDING",
          createdAt: b.created_at || b.updated_at || b.start_date || 0,
          route: "/bookings",
        });
      });
    } else if (key === "hotelBookings") {
      rows.forEach((b) => {
        unifiedItems.push({
          uid: `hotel-${b.id}`,
          reference: b.booking_reference || `#${b.id}`,
          customerName: b.primary_guest_name || b.email || "Guest",
          customerEmail: b.primary_guest_name ? b.email || "" : "",
          serviceType: "HOTEL",
          item:
            b.hotel?.name ||
            b.hotel?.title ||
            b.pricing_tier?.title ||
            "Hotel Booking",
          date: b.check_in_date || b.created_at,
          amount: b.total_amount,
          status: b.status || "PENDING",
          paymentStatus: b.payment_status || "PENDING",
          createdAt: b.created_at || b.updated_at || b.check_in_date || 0,
          route: "/hotel-bookings",
        });
      });
    } else if (key === "workPermits") {
      rows.forEach((p) => {
        const latestPayment = Array.isArray(p.payments) ? p.payments[0] : null;
        unifiedItems.push({
          uid: `permit-${p.id}`,
          reference: p.application_number || `#${p.id}`,
          customerName: p.applicant_full_name || p.email || "Applicant",
          customerEmail: p.applicant_full_name ? p.email || "" : "",
          serviceType: "WORK PERMIT",
          item:
            p.job_title ||
            p.employer_company_name ||
            p.country?.country_name ||
            "Work Permit",
          date: p.created_at,
          amount: p.total_amount ?? latestPayment?.amount_npr ?? null,
          status: p.status || "PENDING",
          paymentStatus: p.payment_status || latestPayment?.status || "PENDING",
          createdAt: p.created_at || p.updated_at || 0,
          route: "/work-permits",
        });
      });
    } else if (key === "visaApplications") {
      rows.forEach((a) => {
        const name =
          a.user?.name ||
          a.applicant_full_name ||
          a.email ||
          a.user?.email ||
          "Applicant";
        const email = a.email || a.user?.email || "";
        unifiedItems.push({
          uid: `visa-${a.id}`,
          reference: a.application_number || `#${a.id}`,
          customerName: name,
          customerEmail: name !== email ? email : "",
          serviceType: "VISA",
          item:
            [
              a.country?.country_name,
              a.visa_category?.name || a.visa_category?.title,
            ]
              .filter(Boolean)
              .join(" — ") || "Visa Application",
          date: a.intended_travel_date || a.created_at,
          amount: a.total_amount,
          status: a.status || "SUBMITTED",
          paymentStatus: a.payment_status || "UNPAID",
          createdAt:
            a.created_at || a.updated_at || a.intended_travel_date || 0,
          route: "/visa-applications",
        });
      });
    } else if (key === "insuranceApplications") {
      rows.forEach((a) => {
        const name =
          a.user?.name ||
          a.applicant_full_name ||
          a.email ||
          a.user?.email ||
          "Applicant";
        const email = a.email || a.user?.email || "";
        unifiedItems.push({
          uid: `insurance-${a.id}`,
          reference: a.application_number || `#${a.id}`,
          customerName: name,
          customerEmail: name !== email ? email : "",
          serviceType: "INSURANCE",
          item:
            [a.insurance_plan?.name, a.pricing_tier?.title]
              .filter(Boolean)
              .join(" — ") || "Insurance Plan",
          date: a.start_date || a.created_at,
          amount: a.total_amount,
          status: a.status || "PENDING",
          paymentStatus: a.payment_status || "PENDING",
          createdAt: a.created_at || a.updated_at || a.start_date || 0,
          route: "/insurance-applications",
        });
      });
    }
  });

  const latestBookings = unifiedItems
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 15);

  return { nextStats, latestBookings };
};

const Dashboard = () => {
  const navigate = useNavigate();
  const name = localStorage.getItem("name") || "Admin";
  const role = (localStorage.getItem("role") || "").toLowerCase().trim();

  const isAdmin = role === "admin";
  const canViewCMS = isAdmin || role === "cms-admin";
  const canViewBooking = isAdmin || role === "booking-admin";

  const [stats, setStats] = useState({
    packages: 0,
    bookings: 0,
    users: 0,
    categories: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  useEffect(() => {
    let isMounted = true;

    loadDashboardMetrics({ canViewCMS, canViewBooking, isAdmin }).then(
      ({ nextStats, latestBookings }) => {
        if (!isMounted) return;
        setStats(nextStats);
        setRecentBookings(latestBookings);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
    };
  }, [canViewCMS, canViewBooking, isAdmin]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const { nextStats, latestBookings } = await loadDashboardMetrics({
      canViewCMS,
      canViewBooking,
      isAdmin,
    });
    setStats(nextStats);
    setRecentBookings(latestBookings);
    setLoading(false);
    setRefreshing(false);
  }, [canViewCMS, canViewBooking, isAdmin]);

  const statCards = [
    {
      key: "packages",
      label: "Total Packages",
      sublabel: "Active & draft tours",
      value: stats.packages,
      icon: Package,
      accent: "pink",
      allowed: canViewCMS,
      path: "/packages",
    },
    {
      key: "bookings",
      label: "Total Bookings",
      sublabel: "All customer reservations",
      value: stats.bookings,
      icon: CalendarCheck,
      accent: "purple",
      allowed: canViewBooking,
      path: "/bookings",
    },
    {
      key: "users",
      label: "Total Users",
      sublabel: "Registered accounts",
      value: stats.users,
      icon: Users,
      accent: "indigo",
      allowed: isAdmin,
      path: "/users",
    },
    {
      key: "categories",
      label: "Categories",
      sublabel: "Package classifications",
      value: stats.categories,
      icon: Layers,
      accent: "amber",
      allowed: canViewCMS,
      path: "/categories",
    },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Navbar />

        <main className="dashboard-content">
          <div className="dash-modern">
            {/* HERO HEADER */}
            <section className="dash-hero">
              <div className="dash-hero-left">
                <div className="dash-meta-row">
                  <span className="dash-date-pill">
                    <Clock size={13} />
                    {todayLabel}
                  </span>
                  {role && (
                    <span className="dash-role-pill">
                      <ShieldCheck size={13} />
                      {role.replace("-", " ")}
                    </span>
                  )}
                </div>

                <h1>Welcome back, {name}</h1>
                <p>
                  Here&apos;s what&apos;s happening across Trip Himalaya today.
                </p>
              </div>

              <div className="dash-hero-actions">
                <button
                  type="button"
                  className="dash-btn-secondary"
                  onClick={handleRefresh}
                  disabled={refreshing || loading}
                >
                  <RefreshCw
                    size={15}
                    className={refreshing ? "dash-spin" : ""}
                  />
                  <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
                </button>

                {canViewCMS && (
                  <button
                    type="button"
                    className="dash-btn-primary"
                    onClick={() => navigate("/packages/create")}
                  >
                    <Plus size={16} />
                    <span>New Package</span>
                  </button>
                )}
              </div>
            </section>

            {/* STAT CARDS */}
            <section className="dash-stat-grid">
              {statCards.map((card) => {
                const IconComponent = card.icon;
                const isCardLoading = loading && card.allowed;

                return (
                  <div
                    key={card.key}
                    className={`dash-stat-card ${
                      card.allowed ? "is-clickable" : ""
                    }`}
                    onClick={
                      card.allowed ? () => navigate(card.path) : undefined
                    }
                  >
                    <div className="dash-stat-top">
                      <div className={`dash-stat-icon accent-${card.accent}`}>
                        <IconComponent size={22} />
                      </div>
                      {card.allowed && (
                        <span className="dash-stat-arrow" aria-hidden="true">
                          <ArrowUpRight size={16} />
                        </span>
                      )}
                    </div>

                    <div className="dash-stat-body">
                      <span className="dash-stat-label">{card.label}</span>
                      {isCardLoading ? (
                        <div className="dash-skeleton-num" />
                      ) : (
                        <h2 className="dash-stat-value">
                          {Number(card.value).toLocaleString()}
                        </h2>
                      )}
                      <span className="dash-stat-sub">{card.sublabel}</span>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* RECENT BOOKINGS PANEL */}
            <section className="dash-panel">
              <div className="dash-panel-header">
                <div>
                  <div className="dash-panel-title-row">
                    <h2>Recent Bookings</h2>
                    {!loading && recentBookings.length > 0 && (
                      <span className="dash-count-chip">
                        Latest {recentBookings.length}
                      </span>
                    )}
                  </div>
                  <p>
                    Latest bookings &amp; applications across all Trip Himalaya
                    services.
                  </p>
                </div>

                {canViewBooking && (
                  <button
                    type="button"
                    className="dash-view-all-btn"
                    onClick={() => navigate("/bookings")}
                  >
                    <span>View All</span>
                    <ArrowUpRight size={15} />
                  </button>
                )}
              </div>

              {loading && canViewBooking ? (
                <div className="dash-skeleton-table">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div key={idx} className="dash-skeleton-row">
                      <div className="dash-skeleton-cell w-md" />
                      <div className="dash-skeleton-cell w-lg" />
                      <div className="dash-skeleton-cell w-sm" />
                      <div className="dash-skeleton-cell w-lg" />
                      <div className="dash-skeleton-cell w-md" />
                      <div className="dash-skeleton-cell w-sm" />
                    </div>
                  ))}
                </div>
              ) : recentBookings.length === 0 ? (
                <div className="dash-empty-state">
                  <div className="dash-empty-icon">
                    <CalendarCheck size={28} />
                  </div>
                  <h3>No bookings yet</h3>
                  <p>Recent customer bookings will appear here once created.</p>
                </div>
              ) : (
                <div className="recent-bookings-table-wrapper">
                  <table className="recent-bookings-table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Customer</th>
                        <th>Type</th>
                        <th>Package / Service</th>
                        <th>Travel Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Payment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map((entry) => (
                        <tr
                          key={entry.uid}
                          onClick={() => navigate(entry.route)}
                        >
                          <td>
                            <span className="booking-ref-text">
                              {entry.reference}
                            </span>
                          </td>
                          <td>
                            <div className="dash-customer-cell">
                              <span className="dash-avatar">
                                {getInitials(entry.customerName)}
                              </span>
                              <div className="dash-customer-info">
                                <strong>{entry.customerName}</strong>
                                {entry.customerEmail && (
                                  <small>{entry.customerEmail}</small>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="booking-type-pill">
                              {entry.serviceType}
                            </span>
                          </td>
                          <td className="dash-item-cell" title={entry.item}>
                            {entry.item}
                          </td>
                          <td>{formatDate(entry.date)}</td>
                          <td className="booking-amount-cell">
                            {formatAmount(entry.amount)}
                          </td>
                          <td>
                            <span
                              className={`dashboard-status-badge ${getStatusClass(
                                entry.status
                              )}`}
                            >
                              <span className="dash-status-dot" />
                              {entry.status}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`dashboard-status-badge ${getStatusClass(
                                entry.paymentStatus
                              )}`}
                            >
                              <span className="dash-status-dot" />
                              {entry.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;