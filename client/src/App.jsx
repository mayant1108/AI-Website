import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AIStudio from "./pages/AIStudio.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/studio" element={<AIStudio initialTab="chat" />} />
        <Route path="/chat" element={<AIStudio initialTab="chat" />} />
        <Route path="/image" element={<AIStudio initialTab="image" />} />
        <Route path="/video" element={<AIStudio initialTab="video" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
