import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const hasToken = (() => {
    try {
      return Boolean(localStorage.getItem("token"));
    } catch {
      return false;
    }
  })();

  const navItems = [
    { label: "Home", path: "/" },
    { label: "Studio", path: "/studio" },
    { label: "Chat", path: "/chat" },
    { label: "Images", path: "/image" },
    { label: "Videos", path: "/video" },
  ];

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 bg-black px-6 py-5 text-white md:px-8">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="text-2xl font-bold text-purple-500"
      >
        Mayant AI
      </button>

      <div className="hidden items-center gap-6 text-sm text-gray-300 md:flex">
        {navItems.map((item) => (
          <button
            key={item.path}
            type="button"
            onClick={() => navigate(item.path)}
            className="transition hover:text-white"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        {!hasToken ? (
          <>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-full border border-gray-700 px-4 py-2 text-sm text-white transition hover:border-purple-500"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="rounded-full bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-purple-500"
            >
              Register
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => navigate("/studio")}
            className="rounded-full bg-purple-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            Open Studio
          </button>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
