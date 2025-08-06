'use client';

import { useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
import { ResumeResponse } from '../lib/openai';
import EditableResume from './EditableResume';

interface PrintableResumeProps {
  resumeData: ResumeResponse;
  userName: string;
}

export default function PrintableResume({ resumeData, userName }: PrintableResumeProps) {
  const resumeRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentData, setCurrentData] = useState<ResumeResponse>(resumeData);

  const exportToPDF = () => {
    if (!resumeRef.current) return;

    const opt = {
      margin: 1,
      filename: `${userName.replace(/\s+/g, '_')}_resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(resumeRef.current).save();
  };

  if (isEditing) {
    return (
      <EditableResume
        initialData={currentData}
        userName={userName}
        onSave={(data) => {
          setCurrentData(data);
          setIsEditing(false);
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  // Ensure aiReasoning exists with default values
  const aiReasoning = currentData.aiReasoning || {
    overallStrategy: "Resume has been optimized for the target role.",
    skillsReasoning: "Skills have been selected based on role requirements.",
    experienceReasoning: "Experience has been tailored to highlight relevant achievements.",
    summaryReasoning: "Summary focuses on key qualifications for the position."
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold">Generated Resume</h2>
        <div className="space-x-4">
          <button
            onClick={() => setIsEditing(true)}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
          >
            Edit Resume
          </button>
          <button
            onClick={exportToPDF}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Export to PDF
          </button>
        </div>
      </div>

      {/* Printable Resume Content */}
      <div ref={resumeRef} className="bg-white p-8 shadow-lg rounded-lg">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{userName}</h1>
          <div className="text-gray-600">{currentData.summary}</div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Professional Experience</h2>
          {currentData.experience.map((exp, index) => (
            <div key={index} className="mb-6">
              <h3 className="text-xl font-medium">{exp.title}</h3>
              <p className="text-gray-700 my-2">{exp.description}</p>
              <ul className="list-disc list-inside">
                {exp.keyAchievements.map((achievement, i) => (
                  <li key={i} className="text-gray-600 ml-4">{achievement}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Skills</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Technical Skills</h3>
              <ul className="list-disc list-inside">
                {currentData.skills.technical.map((skill, index) => (
                  <li key={index} className="text-gray-600">{skill}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">Soft Skills</h3>
              <ul className="list-disc list-inside">
                {currentData.skills.soft.map((skill, index) => (
                  <li key={index} className="text-gray-600">{skill}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">Key Skills for Role</h3>
              <ul className="list-disc list-inside">
                {currentData.skills.prioritized.map((skill, index) => (
                  <li key={index} className="text-gray-600">{skill}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* AI Reasoning Section */}
        <div className="mt-8 p-6 bg-gray-50 rounded-lg print:hidden">
          <h2 className="text-xl font-semibold mb-4">AI Resume Strategy</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium">Overall Strategy</h3>
              <p className="text-gray-600">{aiReasoning.overallStrategy}</p>
            </div>
            <div>
              <h3 className="font-medium">Skills Selection</h3>
              <p className="text-gray-600">{aiReasoning.skillsReasoning}</p>
            </div>
            <div>
              <h3 className="font-medium">Experience Tailoring</h3>
              <p className="text-gray-600">{aiReasoning.experienceReasoning}</p>
            </div>
            <div>
              <h3 className="font-medium">Summary Focus</h3>
              <p className="text-gray-600">{aiReasoning.summaryReasoning}</p>
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            AI Confidence Score: {(currentData.confidence * 100).toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
} 