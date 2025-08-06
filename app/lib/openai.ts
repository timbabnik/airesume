import 'dotenv/config';
import OpenAI from 'openai';
import { generateCustomPrompt } from './prompt-engineering';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing OPENAI_API_KEY environment variable');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ResumeResponse {
  summary: string;
  experience: {
    title: string;
    description: string;
    keyAchievements: string[];
  }[];
  skills: {
    technical: string[];
    soft: string[];
    prioritized: string[];
  };
  confidence: number;
  aiReasoning: {
    skillsReasoning: string;
    experienceReasoning: string;
    summaryReasoning: string;
    overallStrategy: string;
  };
}

export async function generateResume(
  name: string,
  contactInfo: string,
  workExperience: string,
  skills: string,
  education: string,
  jobType: string
): Promise<ResumeResponse> {
  try {
    // Generate job-specific prompt
    const prompt = generateCustomPrompt(
      jobType,
      name,
      contactInfo,
      workExperience,
      skills,
      education
    );

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are an expert resume writer with deep knowledge of various industries and roles. You provide responses in JSON format only, matching the exact structure specified. Include detailed reasoning for your choices."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    if (!response.choices[0].message.content) {
      throw new Error('No response from OpenAI');
    }

    const resumeData = JSON.parse(response.choices[0].message.content) as ResumeResponse;
    return resumeData;
  } catch (error) {
    console.error('Error generating resume:', error);
    throw error;
  }
} 