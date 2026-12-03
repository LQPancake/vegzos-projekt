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
          Regisztrálás
        </h1>

        {/* Email */}
        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 border rounded-lg mb-4"
        />

        {/* Jelszó x2*/}
        <input
          type="password"
          placeholder="Jelszó"
          className="w-full p-3 border rounded-lg mb-4"
        />
        <input
          type="password"
          placeholder="Jelszó ismétlése"
          className="w-full p-3 border rounded-lg mb-4"
        />

        {/* Regisztrálás */}
        <button className="w-full bg-blue-600 text-white p-3 rounded-lg">
          Regisztrálás
        </button>

        {/* Bejelentkezés */}
        <Link
        to="/login"
        className="hover:text-blue-600 whitespace-nowrap">
          Van már fiókod? Jelentkezz be!</Link>
      </div>
    </div>
    </>
  );
}

export default Login;