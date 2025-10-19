import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-blue-600 text-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center px-6 py-4">
        {/* App Name */}
        <Link
          to="/"
          className="text-2xl font-bold tracking-wide hover:text-yellow-300 transition-colors"
        >
          WeatherWise
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex space-x-8 text-lg font-medium">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive
                ? "text-yellow-300 border-b-2 border-yellow-300 pb-1"
                : "hover:text-yellow-300 transition"
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              isActive
                ? "text-yellow-300 border-b-2 border-yellow-300 pb-1"
                : "hover:text-yellow-300 transition"
            }
          >
            About
          </NavLink>
          <NavLink
            to="/weather-details"
            className={({ isActive }) =>
              isActive
                ? "text-yellow-300 border-b-2 border-yellow-300 pb-1"
                : "hover:text-yellow-300 transition"
            }
          >
            Weather Details
          </NavLink>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden flex flex-col justify-center items-center space-y-1 focus:outline-none"
          onClick={() =>
            document.getElementById("mobileMenu").classList.toggle("hidden")
          }
        >
          <span className="block w-6 h-0.5 bg-white"></span>
          <span className="block w-6 h-0.5 bg-white"></span>
          <span className="block w-6 h-0.5 bg-white"></span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobileMenu"
        className="md:hidden hidden bg-blue-700 text-center py-4 space-y-4"
      >
        <NavLink
          to="/"
          className="block hover:text-yellow-300"
          onClick={() => document.getElementById("mobileMenu").classList.add("hidden")}
        >
          Home
        </NavLink>
        <NavLink
          to="/about"
          className="block hover:text-yellow-300"
          onClick={() => document.getElementById("mobileMenu").classList.add("hidden")}
        >
          About
        </NavLink>
        <NavLink
          to="/weather-details"
          className="block hover:text-yellow-300"
          onClick={() => document.getElementById("mobileMenu").classList.add("hidden")}
        >
          Weather Details
        </NavLink>
      </div>
    </nav>
  );
}