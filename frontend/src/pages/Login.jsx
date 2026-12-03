import Navbar from '../components/Navbar'
import { Link } from "react-router-dom";

function Login() {
  return (
    <>
    <Navbar />
    <div className="min-h-screen flex items-center justify-center 
    bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
    <div className="bg-white dark:bg-gray-800 
       text-gray-900 dark:text-white
       p-8 rounded-xl shadow-md w-100
       transition-colors duration-300">

        {/* Cím */}
        <h1 className="text-2xl font-bold mb-6">
          Bejelentkezés
        </h1>

        {/* Email */}
        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 border rounded-lg mb-4 border-gray-600"
        />

        {/* Jelszó */}
        <input
          type="password"
          placeholder="Jelszó"
          className="w-full p-3 border rounded-lg mb-4 border-gray-600"
        />

        {/* Jelszó emlékezése */}
        <div className="flex flex-row items-center gap-1.5 mb-5">
          <input
            type="checkbox"
            className="w-4 h-4"
            id="remember"
          />
          <label
          htmlFor="remember"
          className="text-sm whitespace-nowrap"
          >Maradjak bejelentkezve</label>

          {/* Elfelejtett jelszó */}
          <Link
          to="ResetPassword.jsx"
          className="text-sm hover:text-blue-600 ml-4 whitespace-nowrap">
            Elfelejtetted a jelszavad?
            </Link>
        </div>

        {/* Bejelentkezés */}
        <button className="w-full bg-blue-600 text-white p-3 rounded-lg">
          Login
        </button>

        {/* Regisztrálás */}
        <Link
        to="/register"
        className="hover:text-blue-600 whitespace-nowrap">
          Nincs fiókod? Regisztrálj!</Link>
      </div>
    </div>
    </>
  );
}

export default Login;