
import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { name: "Főoldal", href: "#" },
    { name: "Rólunk", href: "#about" },
    { name: "Szolgáltatások", href: "#services" },
    { name: "Kapcsolat", href: "#contact" },
  ];

  return (
    <nav className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logó */}
        <a href="#" className="text-2xl font-bold text-blue-600">
          XYZ Könyvtár
        </a>

        {/* Asztal menü */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Asztal gombok */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href="/login"
            className="px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
          >
            Login
          </a>

          <a
            href="/register"
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Register
          </a>
        </div>

        {/* Mobile menü gomb */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-gray-700 text-2xl"
          aria-label="Menü megnyitása"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menü */}
      {menuOpen && (
        <div className="md:hidden flex flex-col gap-4 px-6 pb-5">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="text-gray-700 hover:text-blue-600 font-medium"
            >
              {link.name}
            </a>
          ))}

          {/* Mobile gombok */}
          <div className="flex flex-col gap-3 pt-2">
            <a
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="text-center px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
            >
              Login
            </a>

            <a
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="text-center px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Register
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
