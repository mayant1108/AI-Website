function Login() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-[#111] border border-gray-800 rounded-2xl p-8">

        <h2 className="text-4xl font-bold text-center mb-8">
          Login to{" "}
          <span className="text-purple-500">
            Mayant AI
          </span>
        </h2>

        <form className="space-y-5">

          <div>
            <label className="block mb-2 text-gray-400">
              Email
            </label>

            <input
              type="email"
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