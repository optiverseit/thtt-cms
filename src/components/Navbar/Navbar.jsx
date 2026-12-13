import { Menu } from "lucide-react";
import thttLogo from "../../assets/thtt-logo.png";
import "./Navbar.css";

const Navbar = () => {
  const handleToggleSidebar = () => {
    window.dispatchEvent(new CustomEvent("thtt:toggle-sidebar"));
  };

  return (
    <header className="dashboard-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={handleToggleSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="navbar-title">
          <h3>Trip Himalaya CMS</h3>
        </div>
      </div>

      <div className="navbar-brand-logo">
        <img src={thttLogo} alt="Trip Himalaya Tours & Travel Pvt. Ltd." />
      </div>
    </header>
  );
};

export default Navbar;