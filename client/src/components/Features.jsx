import { FaRobot, FaImage, FaFilePdf } from "react-icons/fa";
import { motion } from "framer-motion";

function Features() {
  const features = [
    {
      icon: <FaRobot size={35} />,
      title: "AI Chat",
      desc: "Ask anything and get smart AI responses instantly.",
    },
    {
      icon: <FaImage size={35} />,
      title: "Image Generator",
      desc: "Generate stunning AI images from text prompts.",
    },
    {
      icon: <FaFilePdf size={35} />,
      title: "PDF Summarizer",
      desc: "Upload PDFs and get short AI-powered summaries.",
    },
  ];

  return (
    <div className="py-24 px-6 bg-black text-white">

      <h2 className="text-5xl font-bold text-center mb-16">
        Powerful AI Features
      </h2>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">

        {features.map((item, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.05 }}
            className="bg-[#111] border border-gray-800 rounded-2xl p-8 hover:border-purple-500 transition duration-300"
          >

            <div className="text-purple-500 mb-5">
              {item.icon}
            </div>

            <h3 className="text-2xl font-semibold mb-3">
              {item.title}
            </h3>

            <p className="text-gray-400">
              {item.desc}
            </p>

          </motion.div>
        ))}

      </div>

    </div>
  );
}

export default Features;