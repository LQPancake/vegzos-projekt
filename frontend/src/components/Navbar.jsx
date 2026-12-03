import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(
  localStorage.getItem("theme") === "dark"
  );

  const links = [
    { name: "Főoldal", to: "/" },
    { name: "Rólunk", to: "/#about" },
    { name: "Szolgáltatások", to: "/#services" },
    { name: "Kapcsolat", to: "/#contact" },
  ];

  const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);

    document.documentElement.classList.toggle("dark", newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
};
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);
  return (
    <nav className="w-full bg-white shadow-md dark:bg-gray-800 dark:text-white transition-colors">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logó */}
        <Link
          to="/"
          onClick={closeMenu}
          className="text-2xl font-bold text-blue-600"
        >
          XYZ Könyvtár
        </Link>

        {/* Asztali menü */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              className="text-gray-700 dark:text-gray-200 hover:text-blue-600 transition-colors font-medium "
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Asztali gombok */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700
          text-gray-800 dark:text-white transition-colors"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          {isLoggedIn ? (
            <>
              <span className="font-medium text-gray-700 dark:text-gray-200">
                {user.user_name}
              </span>
              <button
                onClick={handleLogout}
                className="px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Kijelentkezés
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobilmenü gomb */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-gray-700 text-2xl"
          aria-label="Menü megnyitása"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobilmenü */}
      {menuOpen && (
        <div className="md:hidden flex flex-col gap-4 px-6 pb-5">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              onClick={closeMenu}
              className="text-gray-700 hover:text-blue-600 font-medium"
            >
              {link.name}
            </Link>
          ))}

          {/* Mobil gombok */}
          <div className="flex flex-col gap-3 pt-2">
            {isLoggedIn ? (
              <>
                <span className="text-center font-medium text-gray-700">
                  {user.user_name}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-center px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                >
                  Kijelentkezés
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-center px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="text-center px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
