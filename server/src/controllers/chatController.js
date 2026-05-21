const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini Setup
const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    // Gemini Model
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const result = await model.generateContent(
      message
    );

    const response = await result.response;

    const text = response.text();

    res.status(200).json({
      success: true,
      reply: text,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "AI response failed",
    });
  }
};

module.exports = {
  chatWithAI,
};