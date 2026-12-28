import Groq from "groq-sdk";

let groqClient;

export const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing from environment variables.");
  }

  if (!groqClient) {
    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  return groqClient;
};

export const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
