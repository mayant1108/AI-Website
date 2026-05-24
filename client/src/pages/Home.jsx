import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Features from "../components/Features";
import Pricing from "../components/Pricing";
import Footer from "../components/Footer";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="bg-black text-white min-h-screen overflow-hidden relative">

      {/* Background Glow */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-purple-600 rounded-full blur-[120px] opacity-20"></div>

      <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-600 rounded-full blur-[120px] opacity-20"></div>

      <Navbar />

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center px-6 py-32 relative z-10">

        <h1 className="text-6xl md:text-7xl font-bold max-w-4xl leading-tight">
          Build Faster with{" "}
          <span className="text-purple-500">
            Mayant AI
          </span>
        </h1>

        <p className="text-gray-400 mt-6 text-lg max-w-2xl">
          Chat with official AI, generate and edit images,
          and create video workflows from one premium studio experience.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-4">

          <button
            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-xl text-lg transition"
            onClick={() => navigate("/login")}
          >
            Login
          </button>

          <button
            className="border border-gray-700 hover:border-purple-500 px-6 py-3 rounded-xl text-lg transition"
            onClick={() => navigate("/register")}
          >
            Register
          </button>

        </div>

      </div>

      {/* Features */}
      <Features />
      <Pricing />
      <Footer />

    </div>
  );
}

export default Home;
