import { useEffect, useState } from "react";
import { FaThLarge, FaLayerGroup, FaBoxOpen, FaCar, FaPlane, FaHelicopter, FaCalendarCheck, FaGlobeAsia, FaBriefcase, FaPassport, FaShieldAlt, FaHotel, FaFileAlt, FaBookOpen, FaUsers, FaUserShield, FaSignOutAlt, FaImages, FaTimes } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("thtt:toggle-sidebar", handleToggle);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("thtt:toggle-sidebar", handleToggle);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navigateAndClose = (path) => {
    setMobileOpen(false);
    navigate(path);
  };
  // Role-based sidebar visibility
  const role = (localStorage.getItem("role") || "").toLowerCase().trim();
  const isAdmin = role === "admin";
  const canViewCMS = isAdmin || role === "cms-admin";
  const canViewBooking = isAdmin || role === "booking-admin";
  const canViewServices = canViewCMS || canViewBooking;

  const [workPermitOpen, setWorkPermitOpen] = useState(
    location.pathname.startsWith("/work-permits") ||
    location.pathname.startsWith("/work-permits/country") ||
    location.pathname.startsWith("/work-permits/feetiers") ||
    location.pathname.startsWith("/work-permits/documents") ||
    location.pathname.startsWith("/work-permits/payment") ||
    location.pathname.startsWith("/work-permits/status-history")
  );

  const [visaOpen, setVisaOpen] = useState(
    location.pathname.startsWith("/visa-application") ||
    location.pathname.startsWith("/visa/category") ||
    location.pathname.startsWith("/visa/information") ||
    location.pathname.startsWith("/visa/documents") ||
    location.pathname.startsWith("/visa/pricing-tier")
    // location.pathname.startsWith("/work-permits/payment") ||
  );

  const [insuranceOpen, setInsuranceOpen] = useState(
    location.pathname.startsWith("/insurance-applications") ||
    location.pathname.startsWith("/insurance/plan") ||
    location.pathname.startsWith("/insurance/informations") ||
    location.pathname.startsWith("/insurance/documents") ||
    location.pathname.startsWith("/insurance/pricing-tiers") ||
    location.pathname.startsWith("/insurance/dynamic-fields")
  );

  const [hotelOpen, setHotelOpen] = useState(
    location.pathname.startsWith("/hotel-bookings") ||
    location.pathname.startsWith("/hotels") ||
    location.pathname.startsWith("/hotel/pricing-tiers") ||
    location.pathname.startsWith("/hotel/informations") ||
    location.pathname.startsWith("/hotel/policies") ||
    location.pathname.startsWith("/hotel/testimonials") ||
    location.pathname.startsWith("/hotel/faqs")
  );

  const [packageOpen, setPackageOpen] = useState(
    location.pathname.startsWith("/packages") ||
    location.pathname.startsWith("/packages/inclusions") ||
    location.pathname.startsWith("/packages/exclusions") ||
    location.pathname.startsWith("/packages/restrictions") ||
    location.pathname.startsWith("/packages/what-to-bring") ||
    location.pathname.startsWith("/packages/faqs") ||
    location.pathname.startsWith("/packages/pricing-tiers") ||
    location.pathname.startsWith("/packages/itineraries") ||
    location.pathname.startsWith("/packages/testimonials") ||
    location.pathname.startsWith("/packages/gallery") ||
    location.pathname.startsWith("/packages/highlights")
  );

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  const isPackageActive = () => {
    return (
      location.pathname.startsWith("/packages") ||
      location.pathname.startsWith("/packages/inclusions") ||
      location.pathname.startsWith("/packages/exclusions") ||
      location.pathname.startsWith("/packages/restrictions") ||
      location.pathname.startsWith("/packages/what-to-bring") ||
      location.pathname.startsWith("/packages/faqs") ||
      location.pathname.startsWith("/packages/pricing-tiers") ||
      location.pathname.startsWith("/packages/itineraries") ||
      location.pathname.startsWith("/packages/testimonials") ||
      location.pathname.startsWith("/packages/gallery") ||
      location.pathname.startsWith("/packages/highlights")
    );
  };

  const isWorkPermitActive = () => {
    return (
      location.pathname.startsWith("/work-permits") ||
      location.pathname.startsWith("/work-permits/country") ||
      location.pathname.startsWith("/work-permits/feetiers") ||
      location.pathname.startsWith("/work-permits/documents") ||
      location.pathname.startsWith("/work-permits/payment") ||
      location.pathname.startsWith("/work-permits/status-history")
    );
  };

  const isVisaActive = () => {
    return (
      location.pathname.startsWith("/visa-application") ||
      location.pathname.startsWith("/visa/category") ||
      location.pathname.startsWith("/visa/information") ||
      location.pathname.startsWith("/visa/documents") ||
      location.pathname.startsWith("/visa/pricing-tier")
    );
  };

  const isInsuranceActive = () => {
    return (
      location.pathname.startsWith("/insurance-applications") ||
      location.pathname.startsWith("/insurance/plan") ||
      location.pathname.startsWith("/insurance/informations") ||
      location.pathname.startsWith("/insurance/documents") ||
      location.pathname.startsWith("/insurance/pricing-tiers") ||
      location.pathname.startsWith("/insurance/dynamic-fields")
    );
  };

  const isHotelActive = () => {
    return (
      location.pathname.startsWith("/hotel-bookings") ||
      location.pathname.startsWith("/hotels") ||
      location.pathname.startsWith("/hotel/pricing-tiers") ||
      location.pathname.startsWith("/hotel/informations") ||
      location.pathname.startsWith("/hotel/policies") ||
      location.pathname.startsWith("/hotel/testimonials") ||
      location.pathname.startsWith("/hotel/faqs")
    );
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: "question",
      title: "Logout?",
      text: "Are you sure you want to logout?",
      showCancelButton: true,
      confirmButtonText: "Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#f52d91",
      cancelButtonColor: "#77717d",
    });

    if (result.isConfirmed) {
      localStorage.clear();

      await Swal.fire({
        icon: "success",
        title: "Logged Out",
        text: "You have been logged out successfully.",
        timer: 1300,
        showConfirmButton: false,
      });

      navigate("/login", {
        replace: true,
      });
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-text">
            <h2>Trip Himalaya</h2>
            <p className="sidebar-brand-sub">Tours &amp; Travel Pvt. Ltd.</p>
            <div className="sidebar-brand-accent" />
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

      <nav className="sidebar-menu">
        <button
          className={`menu-item ${location.pathname === "/dashboard" ? "active" : ""
            }`}
          onClick={() => navigateAndClose("/dashboard")}
        >
          <span className="menu-icon"><FaThLarge /></span>
          <span>Dashboard</span>
        </button>

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/categories") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/categories")}
          >
            <span className="menu-icon"><FaLayerGroup /></span>
            <span>Categories</span>
          </button>
        )}

        {/* PACKAGES DROPDOWN */}

        {canViewCMS && (
          <div className="sidebar-dropdown">
            <button
              className={`menu-item ${isPackageActive() ? "active" : ""
                }`}
              onClick={() => setPackageOpen(!packageOpen)}
            >
              <span className="menu-icon"><FaBoxOpen /></span>
              <span className="menu-label">Packages</span>

              <span
                className={`dropdown-arrow ${packageOpen ? "open" : ""
                  }`}
              >
                ▼
              </span>
            </button>

            {packageOpen && (
              <div className="submenu">
                <button
                  className={`submenu-item ${location.pathname === "/packages" ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages")}
                >
                  All Packages
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/inclusions") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/inclusions")}
                >
                  Inclusions
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/exclusions") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/exclusions")}
                >
                  Exclusions
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/restrictions") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/restrictions")}
                >
                  Restrictions
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/what-to-bring") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/what-to-bring")}
                >
                  What to Bring
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/faqs") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/faqs")}
                >
                  FAQs
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/pricing-tiers") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/pricing-tiers")}
                >
                  Pricing Tiers
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/itineraries") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/itineraries")}
                >
                  Itineraries
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/testimonials") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/testimonials")}
                >
                  Testimonials
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/gallery") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/gallery")}
                >
                  Gallery
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/policy") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/policy")}
                >
                  Policies
                </button>

                <button
                  className={`submenu-item ${isActive("/packages/highlights") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/packages/highlights")}
                >
                  Highlights
                </button>
              </div>
            )}
          </div>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/vehicles") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/vehicles")}
          >
            <span className="menu-icon"><FaCar /></span>
            <span>Vehicles</span>
          </button>
        )}

              {canViewCMS && (
          <button
            className={`menu-item ${isActive("/travel-purpose") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/travel-purpose")}
          >
            <span className="menu-icon"><FaPlane /></span>
            <span>Travel Purpose</span>
          </button>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/helis") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/helis")}
          >
            <span className="menu-icon"><FaHelicopter /></span>
            <span>Helis</span>
          </button>
        )}

        {canViewBooking && (
          <button
            className={`menu-item ${isActive("/bookings") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/bookings")}
          >
            <span className="menu-icon"><FaCalendarCheck /></span>
            <span>Bookings</span>
          </button>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/country") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/country")}
          >
            <span className="menu-icon"><FaGlobeAsia /></span>
            <span>Country</span>
          </button>
        )}

        {/* WORK PERMIT DROPDOWN */}

        {canViewServices && (
          <div className="sidebar-dropdown">
            <button
              className={`menu-item ${isWorkPermitActive() ? "active" : ""
                }`}
              onClick={() => setWorkPermitOpen(!workPermitOpen)}
            >
              <span className="menu-icon"><FaBriefcase /></span>
              <span className="menu-label">Work Permit</span>

              <span
                className={`dropdown-arrow ${workPermitOpen ? "open" : ""
                  }`}
              >
                ▼
              </span>
            </button>

            {workPermitOpen && (
              <div className="submenu">
                {canViewBooking && (
                  <button
                    className={`submenu-item ${location.pathname === "/work-permits" ? "active" : ""
                      }`}
                    onClick={() => navigateAndClose("/work-permits")}
                  >
                    All Work Permits
                  </button>
                )}

                <button
                  className={`submenu-item ${isActive("/work-permits/highlights") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/work-permits/highlights")}
                >
                  WorkPermit Highlights
                </button>

                <button
                  className={`submenu-item ${isActive("/work-permits/feetiers") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/work-permits/feetiers")}
                >
                  Fee Tiers
                </button>

                <button
                  className={`submenu-item ${isActive("/work-permits/documents") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/work-permits/documents")}
                >
                  Documents Requirement
                </button>

                <button
                  className={`submenu-item ${isActive("/work-permits/informations") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/work-permits/informations")}
                >
                  WorkPermit Information
                </button>

                {/* <button
                className={`submenu-item ${isActive("/work-permits/pricing") ? "active" : ""
                  }`}
                onClick={() => navigateAndClose("/work-permits/status-history")}
              >
                Status History
              </button> */}
              </div>
            )}
          </div>
        )}

        {/* VISA SERVICE */}
        {canViewServices && (
          <div className="sidebar-dropdown">
            <button
              className={`menu-item ${isVisaActive() ? "active" : ""
                }`}
              onClick={() => setVisaOpen(!visaOpen)}
            >
              <span className="menu-icon"><FaPassport /></span>
              <span className="menu-label">Visa Service</span>

              <span
                className={`dropdown-arrow ${visaOpen ? "open" : ""
                  }`}
              >
                ▼
              </span>
            </button>

            {visaOpen && (
              <div className="submenu">
                {canViewBooking && (
                  <button
                    className={`submenu-item ${location.pathname === "/visa-applications" ? "active" : ""
                      }`}
                    onClick={() => navigateAndClose("/visa-applications")}
                  >
                    All Visa Appliaction
                  </button>
                )}

                <button
                  className={`submenu-item ${isActive("/visa/category") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/visa/category")}
                >
                  Visa Category
                </button>

                <button
                  className={`submenu-item ${isActive("/visa/pricing-tiers") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/visa/pricing-tiers")}
                >
                  Fee Tiers
                </button>

                <button
                  className={`submenu-item ${isActive("/visa/documents") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/visa/documents")}
                >
                  Documents Requirement
                </button>

                <button
                  className={`submenu-item ${isActive("/visa/informations") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/visa/informations")}
                >
                  Visa Information
                </button>

                {/* <button
                className={`submenu-item ${isActive("/work-permits/pricing") ? "active" : ""
                  }`}
                onClick={() => navigateAndClose("/work-permits/status-history")}
              >
                Status History
              </button> */}
              </div>
            )}
          </div>
        )}

        {/* INSURANCE */}
        {canViewServices && (
          <div className="sidebar-dropdown">
            <button
              className={`menu-item ${isInsuranceActive() ? "active" : ""
                }`}
              onClick={() => setInsuranceOpen(!insuranceOpen)}
            >
              <span className="menu-icon"><FaShieldAlt /></span>
              <span className="menu-label">Insurance Service</span>

              <span
                className={`dropdown-arrow ${insuranceOpen ? "open" : ""
                  }`}
              >
                ▼
              </span>
            </button>

            {insuranceOpen && (
              <div className="submenu">
                {canViewBooking && (
                  <button
                    className={`submenu-item ${location.pathname === "/insurance-applications" ? "active" : ""
                      }`}
                    onClick={() => navigateAndClose("/insurance-applications")}
                  >
                    All Insurance Appliaction
                  </button>
                )}

                <button
                  className={`submenu-item ${isActive("/insurance/plan") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/insurance/plan")}
                >
                  Insurance Plan
                </button>

                <button
                  className={`submenu-item ${isActive("/insurance/pricing-tiers") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/insurance/pricing-tiers")}
                >
                  Fee Tiers
                </button>

                <button
                  className={`submenu-item ${isActive("/insurance/documents") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/insurance/documents")}
                >
                  Documents Requirement
                </button>

                <button
                  className={`submenu-item ${isActive("/insurance/informations") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/insurance/informations")}
                >
                  Insurance Information
                </button>

                <button
                  className={`submenu-item ${isActive("/insurance/dynamic-fields") ? "active" : ""
                    }`}
                  onClick={() => navigateAndClose("/insurance/dynamic-fields")}
                >
                  Dynamic Field
                </button>
              </div>
            )}
          </div>
        )}


        {/* HOTEL SERVICE */}
        {canViewServices && (
          <div className="sidebar-dropdown">
            <button
              className={`menu-item ${isHotelActive() ? "active" : ""}`}
              onClick={() => setHotelOpen(!hotelOpen)}
            >
              <span className="menu-icon"><FaHotel /></span>
              <span className="menu-label">Hotel Service</span>
              <span className={`dropdown-arrow ${hotelOpen ? "open" : ""}`}>
                ▼
              </span>
            </button>

            {hotelOpen && (
              <div className="submenu">
                {canViewBooking && (
                  <button
                    className={`submenu-item ${location.pathname === "/hotel-bookings" ? "active" : ""}`}
                    onClick={() => navigateAndClose("/hotel-bookings")}
                  >
                    All Hotel Bookings
                  </button>
                )}

                <button
                  className={`submenu-item ${location.pathname === "/hotels" ? "active" : ""}`}
                  onClick={() => navigateAndClose("/hotels")}
                >
                  Hotels
                </button>

                <button
                  className={`submenu-item ${isActive("/hotel/pricing-tiers") ? "active" : ""}`}
                  onClick={() => navigateAndClose("/hotel/pricing-tiers")}
                >
                  Pricing Tiers
                </button>

                <button
                  className={`submenu-item ${isActive("/hotel/informations") ? "active" : ""}`}
                  onClick={() => navigateAndClose("/hotel/informations")}
                >
                  Hotel Information
                </button>

                <button
                  className={`submenu-item ${isActive("/hotel/policies") ? "active" : ""}`}
                  onClick={() => navigateAndClose("/hotel/policies")}
                >
                  Policies
                </button>

                <button
                  className={`submenu-item ${isActive("/hotel/testimonials") ? "active" : ""}`}
                  onClick={() => navigateAndClose("/hotel/testimonials")}
                >
                  Testimonials
                </button>

                <button
                  className={`submenu-item ${isActive("/hotel/faqs") ? "active" : ""}`}
                  onClick={() => navigateAndClose("/hotel/faqs")}
                >
                  FAQs
                </button>
              </div>
            )}
          </div>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/documents") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/documents")}
          >
            <span className="menu-icon"><FaFileAlt /></span>
            <span>Documents</span>
          </button>
        )}


        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/travel-guide") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/travel-guide")}
          >
            <span className="menu-icon"><FaBookOpen /></span>
            <span>Travel Guide</span>
          </button>
        )}


        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/page-manager") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/page-manager")}
          >
            <span className="menu-icon"><FaImages /></span>
            <span>Page Manager</span>
          </button>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/gallery-manager") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/gallery-manager")}
          >
            <span className="menu-icon"><FaImages /></span>
            <span>Gallery Manager</span>
          </button>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/blog-manager") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/blog-manager")}
          >
            <span className="menu-icon"><FaImages /></span>
            <span>Blog Manager</span>
          </button>
        )}

        {canViewCMS && (
          <button
            className={`menu-item ${isActive("/page-testimonial-manager") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/page-testimonial-manager")}
          >
            <span className="menu-icon"><FaImages /></span>
            <span>Page Testimonial Manager</span>
          </button>
        )}

        {isAdmin && (
          <button
            className={`menu-item ${isActive("/users") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/users")}
          >
            <span className="menu-icon"><FaUsers /></span>
            <span>Users</span>
          </button>
        )}

        {isAdmin && (
          <button
            className={`menu-item ${isActive("/roles") ? "active" : ""
              }`}
            onClick={() => navigateAndClose("/roles")}
          >
            <span className="menu-icon"><FaUserShield /></span>
            <span>Roles</span>
          </button>
        )}


        {/* {isAdmin && (
        <button
            className={`menu-item ${isActive("/permissions") ? "active" : ""}`}
            onClick={() => navigateAndClose("/permissions")}
          >
            <span className="menu-icon">
              <FaShieldAlt />
            </span>
            <span>Permissions</span>
          </button>
        )} */}


      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="menu-item sidebar-logout-btn"
          onClick={handleLogout}
        >
          <span className="menu-icon"><FaSignOutAlt /></span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;