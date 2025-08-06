'use client';

import { useState } from 'react';
import { ResumeResponse } from '../lib/openai';

interface EditableResumeProps {
  initialData: ResumeResponse;
  userName: string;
  onSave: (data: ResumeResponse) => void;
  onCancel: () => void;
}

export default function EditableResume({ initialData, userName, onSave, onCancel }: EditableResumeProps) {
  const [data, setData] = useState<ResumeResponse>(initialData);

  const updateExperience = (index: number, field: keyof typeof data.experience[0], value: string | string[]) => {
    const newExperience = [...data.experience];
    if (Array.isArray(value)) {
      newExperience[index] = { ...newExperience[index], [field]: value };
    } else {
      newExperience[index] = { ...newExperience[index], [field]: value };
    }
    setData({ ...data, experience: newExperience });
  };

  const updateSkills = (category: keyof typeof data.skills, value: string[]) => {
    setData({
      ...data,
      skills: {
        ...data.skills,
        [category]: value
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white shadow-lg rounded-lg">
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold">Edit Resume</h2>
        <div className="space-x-4">
          <button
            onClick={() => onCancel()}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(data)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Save Changes
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Summary Section */}
        <div>
          <label className="block text-sm font-medium mb-2">Professional Summary</label>
          <textarea
            value={data.summary}
            onChange={(e) => setData({ ...data, summary: e.target.value })}
            className="w-full p-2 border rounded-md min-h-[100px]"
          />
        </div>

        {/* Experience Section */}
        <div>
          <h3 className="text-lg font-medium mb-4">Professional Experience</h3>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-6 p-4 border rounded-md">
              <input
                value={exp.title}
                onChange={(e) => updateExperience(index, 'title', e.target.value)}
                className="w-full p-2 border rounded-md mb-2"
                placeholder="Job Title"
              />
              <textarea
                value={exp.description}
                onChange={(e) => updateExperience(index, 'description', e.target.value)}
                className="w-full p-2 border rounded-md mb-2"
                placeholder="Job Description"
              />
              <div>
                <label className="block text-sm font-medium mb-2">Key Achievements</label>
                {exp.keyAchievements.map((achievement, i) => (
                  <div key={i} className="flex mb-2">
                    <input
                      value={achievement}
                      onChange={(e) => {
                        const newAchievements = [...exp.keyAchievements];
                        newAchievements[i] = e.target.value;
                        updateExperience(index, 'keyAchievements', newAchievements);
                      }}
                      className="flex-1 p-2 border rounded-md"
                      placeholder="Achievement"
                    />
                    <button
                      onClick={() => {
                        const newAchievements = exp.keyAchievements.filter((_, idx) => idx !== i);
                        updateExperience(index, 'keyAchievements', newAchievements);
                      }}
                      className="ml-2 px-3 text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newAchievements = [...exp.keyAchievements, ''];
                    updateExperience(index, 'keyAchievements', newAchievements);
                  }}
                  className="text-blue-500 hover:text-blue-700 text-sm"
                >
                  + Add Achievement
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Skills Section */}
        <div>
          <h3 className="text-lg font-medium mb-4">Skills</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(data.skills).map(([category, skills]) => (
              <div key={category}>
                <label className="block text-sm font-medium mb-2">
                  {category.charAt(0).toUpperCase() + category.slice(1)} Skills
                </label>
                {skills.map((skill, i) => (
                  <div key={i} className="flex mb-2">
                    <input
                      value={skill}
                      onChange={(e) => {
                        const newSkills = [...skills];
                        newSkills[i] = e.target.value;
                        updateSkills(category as keyof typeof data.skills, newSkills);
                      }}
                      className="flex-1 p-2 border rounded-md"
                      placeholder="Skill"
                    />
                    <button
                      onClick={() => {
                        const newSkills = skills.filter((_, idx) => idx !== i);
                        updateSkills(category as keyof typeof data.skills, newSkills);
                      }}
                      className="ml-2 px-3 text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newSkills = [...skills, ''];
                    updateSkills(category as keyof typeof data.skills, newSkills);
                  }}
                  className="text-blue-500 hover:text-blue-700 text-sm"
                >
                  + Add Skill
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 