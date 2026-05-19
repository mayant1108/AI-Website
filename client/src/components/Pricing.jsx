function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "₹0",
      features: [
        "5 AI Chats",
        "2 Image Generations",
        "Basic Support",
      ],
    },
    {
      name: "Pro",
      price: "₹199",
      features: [
        "Unlimited AI Chats",
        "20 Image Generations",
        "PDF Summarizer",
        "Priority Support",
      ],
    },
    {
      name: "Premium",
      price: "₹499",
      features: [
        "Everything in Pro",
        "Unlimited Images",
        "Advanced AI Tools",
        "24/7 Support",
      ],
    },
  ];

  return (
    <div className="bg-black text-white py-24 px-6">

      <h2 className="text-5xl font-bold text-center mb-16">
        Pricing Plans
      </h2>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">

        {plans.map((plan, index) => (
          <div
            key={index}
            className="border border-gray-800 rounded-2xl p-8 bg-[#111] hover:border-purple-500 transition"
          >

            <h3 className="text-3xl font-bold mb-4">
              {plan.name}
            </h3>

            <p className="text-4xl font-bold text-purple-500 mb-6">
              {plan.price}
              <span className="text-lg text-gray-400">
                /month
              </span>
            </p>

            <ul className="space-y-4 mb-8 text-gray-300">
              {plan.features.map((item, i) => (
                <li key={i}>✓ {item}</li>
              ))}
            </ul>

            <button className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-xl">
              Choose Plan
            </button>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Pricing;