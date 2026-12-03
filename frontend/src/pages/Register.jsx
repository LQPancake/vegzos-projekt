import { useState } from 'react';
import Navbar from '../components/Navbar';
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from '../context/useAuth';
import { ApiError } from '../api';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password < 8) {
      setError("A jelszónak legalább 8 karakter hosszúnak kell lennie");
      return;
    }
    if (password !== passwordConfirm) {
      setError("A két jelszó nem egyezik");
      return;
    }

    setLoading(true);
    try {
      await register(userName, email, password);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("Ez az e-mail cím már regisztrálva van");
      } else if (err instanceof ApiError && err.status === 400) {
        setError("Ellenőrizd a megadott adatokat, és töltsd ki az összes mezőt");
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
          <h1 className="text-2xl font-bold mb-6">Regisztrálás</h1>

          {error && <p className="mb-4 text-red-600">{error}</p>}

          {/* Név */}
          <input
            type="text"
            placeholder="Név"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
            className="w-full p-3 border rounded-lg mb-4"
          />

          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-3 border rounded-lg mb-4"
          />

          {/* Jelszó x2 */}
          <input
            type="password"
            placeholder="Jelszó"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 border rounded-lg mb-4"
          />
          <input
            type="password"
            placeholder="Jelszó ismétlése"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            required
            className="w-full p-3 border rounded-lg mb-4"
          />

          {/* Regisztrálás */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg disabled:opacity-60"
          >
            {loading ? "Regisztrálás..." : "Regisztrálás"}
          </button>

          {/* Bejelentkezés */}
          <Link to="/login" className="hover:text-blue-600 whitespace-nowrap">
            Van már fiókod? Jelentkezz be!
          </Link>
        </form>
      </div>
    </>
  );
}

export default Register;