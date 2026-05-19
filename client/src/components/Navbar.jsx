function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-5 bg-black text-white border-b border-gray-800">
      
      <h1 className="text-2xl font-bold text-purple-500">
        Mayant AI
      </h1>

      <ul className="hidden md:flex gap-8 text-gray-300">
        <li className="hover:text-white cursor-pointer">Home</li>
        <li className="hover:text-white cursor-pointer">Features</li>
        <li className="hover:text-white cursor-pointer">Pricing</li>
        <li className="hover:text-white cursor-pointer">Contact</li>
      </ul>

      <button className="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-lg">
        Get Started
      </button>

    </nav>
  );
}

export default Navbar;