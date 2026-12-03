import { useState } from 'react';
import Navbar from '../components/Navbar'
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from '../context/useAuth';
import { ApiError } from '../api';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password, remember);
      navigate("/");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Hibás e-mail cím vagy jelszó");
      } else if (err instanceof ApiError && err.status === 400) {
        setError("Kérlek töltsd ki az összes mezőt");
      } else {
        setError("A szerver nem elérhető, próbáld újra később");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center
      bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-800
          text-gray-900 dark:text-white
          p-8 rounded-xl shadow-md w-100
          transition-colors duration-300"
        >
          {/* Cím */}
          <h1 className="text-2xl font-bold mb-6">Bejelentkezés</h1>

          {/* Üzenetek */}
          {location.state?.registered && (
            <p className="mb-4 text-green-600">
              Sikeres regisztráció! Most már bejelentkezhetsz.
            </p>
          )}
          {error && <p className="mb-4 text-red-600">{error}</p>}

          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-3 border rounded-lg mb-4 border-gray-600"
          />

          {/* Jelszó */}
          <input
            type="password"
            placeholder="Jelszó"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 border rounded-lg mb-4 border-gray-600"
          />

          {/* Bejelentkezve maradás */}
          <div className="flex flex-row items-center gap-1.5 mb-5">
            <input
              type="checkbox"
              className="w-4 h-4"
              id="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <label htmlFor="remember" className="text-sm whitespace-nowrap">
              Maradjak bejelentkezve
            </label>

            {/* Elfelejtett jelszó */}
            <Link
              to="/reset-password"
              className="text-sm hover:text-blue-600 ml-4 whitespace-nowrap"
            >
              Elfelejtetted a jelszavad?
            </Link>
          </div>

          {/* Bejelentkezés */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg disabled:opacity-60"
          >
            {loading ? "Bejelentkezés..." : "Login"}
          </button>

          {/* Regisztrálás */}
          <Link to="/register" className="hover:text-blue-600 whitespace-nowrap">
            Nincs fiókod? Regisztrálj!
          </Link>
        </form>
      </div>
    </>
  );
}

export default Login;