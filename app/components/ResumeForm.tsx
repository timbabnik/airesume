'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ResumeResponse } from '../lib/openai';
import PrintableResume from './PrintableResume';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  contactInfo: z.string().min(5, 'Contact info must be at least 5 characters'),
  workExperience: z.string().min(10, 'Work experience must be at least 10 characters'),
  skills: z.string().min(5, 'Skills must be at least 5 characters'),
  education: z.string().min(5, 'Education must be at least 5 characters'),
  jobType: z.string().min(2, 'Job type must be at least 2 characters'),
});

type FormData = z.infer<typeof formSchema>;

const jobTypes = [
  'Software Engineer',
  'Marketing Manager',
  'Sales Representative',
  'Product Manager',
  'Data Scientist',
  'UX Designer',
  'Business Analyst',
  'Project Manager',
];

export default function ResumeForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isN8nLoading, setIsN8nLoading] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const userName = watch('name');

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to generate resume');
      }

      const resumeData = await response.json();
      setResumeData(resumeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleN8nGenerate = async () => {
    try {
      setIsN8nLoading(true);
      setError(null);
  
      const formData = {
        name: getValues('name'),
        contact: getValues('contactInfo'),
        education: getValues('education'),
        skills: getValues('skills'),
        experience: getValues('workExperience'),
        jobType: getValues('jobType'),
      };
  
      console.log("Sending form data to N8N:", formData);
  
      const res = await fetch('http://localhost:5678/webhook-test/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
  
      if (!res.ok) {
        throw new Error(`Failed to generate resume with N8N. Status: ${res.status}`);
      }
  
      const data = await res.json();
      console.log("Response from N8N:", data);
  
      if (!data.html) {
        throw new Error("No HTML returned from N8N.");
      }
  
      // Open in a new tab for preview
      const newWindow = window.open();
      newWindow.document.write(data.html);
      newWindow.document.close();
  
    } catch (err) {
      console.error("Error generating resume:", err);
      setError(err instanceof Error ? err.message : 'Failed to generate resume with N8N');
    } finally {
      setIsN8nLoading(false);
    }
  };
  

  return (
    <div className="max-w-4xl mx-auto">
      {!resumeData ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full Name
              </label>
              <input
                {...register('name')}
                type="text"
                className="input-field"
                placeholder="John Doe"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="contactInfo" className="form-label">
                Contact Information
              </label>
              <input
                {...register('contactInfo')}
                type="text"
                className="input-field"
                placeholder="Email, Phone, LinkedIn"
              />
              {errors.contactInfo && (
                <p className="text-red-500 text-sm mt-1">{errors.contactInfo.message}</p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="workExperience" className="form-label">
              Work Experience
              <span className="text-sm text-gray-500 ml-2">
                (Include company names, dates, and key responsibilities)
              </span>
            </label>
            <textarea
              {...register('workExperience')}
              rows={4}
              className="input-field"
              placeholder="e.g., Senior Developer at Tech Corp (2020-Present)&#10;• Led development of key features&#10;• Managed team of 5 developers"
            />
            {errors.workExperience && (
              <p className="text-red-500 text-sm mt-1">{errors.workExperience.message}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="skills" className="form-label">
              Skills
              <span className="text-sm text-gray-500 ml-2">
                (List both technical and soft skills)
              </span>
            </label>
            <textarea
              {...register('skills')}
              rows={3}
              className="input-field"
              placeholder="e.g., JavaScript, React, Team Leadership, Project Management"
            />
            {errors.skills && (
              <p className="text-red-500 text-sm mt-1">{errors.skills.message}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="education" className="form-label">
              Education
            </label>
            <textarea
              {...register('education')}
              rows={3}
              className="input-field"
              placeholder="e.g., Bachelor's in Computer Science, University Name (2016-2020)"
            />
            {errors.education && (
              <p className="text-red-500 text-sm mt-1">{errors.education.message}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="jobType" className="form-label">
              Target Job Type
            </label>
            <select
              {...register('jobType')}
              className="input-field"
            >
              <option value="">Select a job type...</option>
              {jobTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.jobType && (
              <p className="text-red-500 text-sm mt-1">{errors.jobType.message}</p>
            )}
          </div>

          <div className="flex items-center justify-center pt-6 space-x-4">
            <button
              type="submit"
              disabled={isLoading}
              className={`btn-primary w-full max-w-md ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Resume...
                </span>
              ) : (
                'Generate Resume'
              )}
            </button>

            <button
              type="button"
              onClick={handleN8nGenerate}
              disabled={isN8nLoading}
              className={`btn-secondary w-full max-w-md flex items-center justify-center ${
                isN8nLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isN8nLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                <span className="flex items-center">
                  <svg 
                    className="w-5 h-5 mr-2" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path 
                      d="M12 6V4M12 6C10.8954 6 10 6.89543 10 8C10 9.10457 10.8954 10 12 10M12 6C13.1046 6 14 6.89543 14 8C14 9.10457 13.1046 10 12 10M6 18C7.10457 18 8 17.1046 8 16C8 14.8954 7.10457 14 6 14M6 18C4.89543 18 4 17.1046 4 16C4 14.8954 4.89543 14 6 14M6 18V20M6 14V4M12 10V20M18 18C19.1046 18 20 17.1046 20 16C20 14.8954 19.1046 14 18 14M18 18C16.8954 18 16 17.1046 16 16C16 14.8954 16.8954 14 18 14M18 18V20M18 14V4" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                  </svg>
                  N8N Version
                </span>
              )}
            </button>
          </div>

          {error && (
            <div className="text-center mt-4">
              <p className="text-red-500 bg-red-50 px-4 py-2 rounded-lg inline-block">
                {error}
              </p>
            </div>
          )}
        </form>
      ) : (
        <div className="animate-fade-in">
          <PrintableResume resumeData={resumeData} userName={userName || 'User'} />
        </div>
      )}
    </div>
  );
} 