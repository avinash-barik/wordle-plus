const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateHint(secretWord) {
  const model = genAI.getGenerativeModel({
    model: "gemini-pro",
  });

  const result = await model.generateContent(
    `Give one indirect hint for a Wordle word: ${secretWord}. 
     Do not reveal the word. One sentence only.`
  );

  return result.response.text();
}

module.exports = { generateHint };
