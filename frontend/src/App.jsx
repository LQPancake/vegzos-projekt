import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Fő oldal */}
        <Route path="/" element={<Home />} />

        {/* Bejelentkezés */}
        <Route path="/login" element={<Login />} />

        {/* Regisztráció */}
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;