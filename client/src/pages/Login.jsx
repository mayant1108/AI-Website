import { useState } from "react";
import axios from "axios";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: formData.email,
          password: formData.password,
        }
      );

      localStorage.setItem("token", response.data.token);
      alert(response.data.message || "Login Successful");
      // You can also navigate to / if needed
    } catch (error) {
      alert(error?.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-[#111] border border-gray-800 rounded-2xl p-8">

        <h2 className="text-4xl font-bold text-center mb-8">
          Login to{" "}
          <span className="text-purple-500">
            Mayant AI
          </span>
        </h2>

        <form className="space-y-5" onSubmit={handleSubmit}>

          <div>
            <label className="block mb-2 text-gray-400">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block mb-2 text-gray-400">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
            />
          </div>

          <button className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-xl text-lg">
            Login
          </button>

        </form>

        <p className="text-gray-400 text-center mt-6">
          Don’t have an account?{" "}
          <span className="text-purple-500 cursor-pointer">
            Register
          </span>
        </p>

      </div>

    </div>
  );
}

export default Login;