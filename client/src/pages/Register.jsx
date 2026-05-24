import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle Register
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        formData
      );

      alert(response.data.message);
      setFormData({
        name: "",
        email: "",
        password: "",
      });
      navigate("/login");

    } catch (error) {

      alert(error?.response?.data?.message || "Register failed");

    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-[#111] border border-gray-800 rounded-2xl p-8">

        <h2 className="text-4xl font-bold text-center mb-8">
          Create{" "}
          <span className="text-purple-500">
            Account
          </span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          />

          <button className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-xl text-lg">
            Register
          </button>

        </form>

        <p className="text-gray-400 text-center mt-6">
          Already have an account?{" "}
          <span
            className="text-purple-500 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>

      </div>

    </div>
  );
}

export default Register;
