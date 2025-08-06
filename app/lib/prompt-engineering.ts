interface JobTypePrompt {
  systemPrompt: string;
  keywordEmphasis: string[];
  skillsToHighlight: string[];
  formatGuidelines: string;
}

const jobTypePrompts: Record<string, JobTypePrompt> = {
  'Software Engineer': {
    systemPrompt: `You are an expert technical resume writer specializing in software engineering roles. Focus on:
- Technical problem-solving achievements
- Project delivery metrics and impact
- System design and architecture decisions
- Code quality and best practices
- Team collaboration and leadership
- Technical mentorship`,
    keywordEmphasis: [
      'architecture',
      'scalability',
      'optimization',
      'microservices',
      'CI/CD',
      'testing',
      'agile',
      'code review',
      'system design',
      'performance'
    ],
    skillsToHighlight: [
      'Programming Languages',
      'Frameworks',
      'Cloud Services',
      'DevOps Tools',
      'Testing',
      'Version Control',
      'System Design',
      'Problem Solving'
    ],
    formatGuidelines: `
- Use metrics and quantifiable achievements
- Highlight technical project outcomes
- Emphasize scalability and performance improvements
- Include system design decisions
- Showcase coding best practices`
  },

  'Marketing Manager': {
    systemPrompt: `You are an expert resume writer specializing in marketing management roles. Focus on:
- Campaign performance metrics
- Brand development initiatives
- Team leadership and growth
- Budget management
- Marketing strategy development
- Cross-functional collaboration`,
    keywordEmphasis: [
      'ROI',
      'brand awareness',
      'market research',
      'digital marketing',
      'campaign strategy',
      'analytics',
      'customer acquisition',
      'content strategy',
      'team leadership',
      'budget management'
    ],
    skillsToHighlight: [
      'Digital Marketing',
      'Brand Management',
      'Marketing Analytics',
      'Team Leadership',
      'Campaign Management',
      'Strategic Planning',
      'Budget Management',
      'Content Strategy'
    ],
    formatGuidelines: `
- Emphasize quantifiable marketing results
- Highlight successful campaigns
- Show budget management skills
- Demonstrate team leadership
- Include marketing technology stack`
  },

  'Data Scientist': {
    systemPrompt: `You are an expert resume writer specializing in data science roles. Focus on:
- Machine learning model development
- Data analysis and insights
- Business impact of analyses
- Statistical methodology
- Big data processing
- Cross-functional collaboration`,
    keywordEmphasis: [
      'machine learning',
      'statistical analysis',
      'data modeling',
      'predictive analytics',
      'big data',
      'data visualization',
      'A/B testing',
      'hypothesis testing',
      'deep learning',
      'NLP'
    ],
    skillsToHighlight: [
      'Machine Learning',
      'Statistical Analysis',
      'Data Visualization',
      'Programming',
      'Big Data Tools',
      'Cloud Computing',
      'Database Management',
      'Research Methods'
    ],
    formatGuidelines: `
- Quantify model performance improvements
- Highlight business impact of analyses
- Show technical and statistical expertise
- Emphasize research methodology
- Include data processing scale`
  },

  'Product Manager': {
    systemPrompt: `You are an expert resume writer specializing in product management roles. Focus on:
- Product strategy and vision
- Cross-functional leadership
- User-centered design
- Product metrics and KPIs
- Stakeholder management
- Agile methodology`,
    keywordEmphasis: [
      'product strategy',
      'user experience',
      'roadmap',
      'stakeholder management',
      'agile',
      'product metrics',
      'market research',
      'user stories',
      'MVP',
      'product-market fit'
    ],
    skillsToHighlight: [
      'Product Strategy',
      'Agile/Scrum',
      'Stakeholder Management',
      'Data Analysis',
      'User Research',
      'Product Development',
      'Team Leadership',
      'Technical Communication'
    ],
    formatGuidelines: `
- Emphasize product success metrics
- Show cross-functional leadership
- Highlight strategic thinking
- Include user-centered decisions
- Demonstrate stakeholder management`
  },

  'Sales Representative': {
    systemPrompt: `You are an expert resume writer specializing in sales roles. Focus on:
- Sales performance metrics
- Client relationship management
- Territory development
- Sales methodology
- Deal negotiation
- Pipeline management`,
    keywordEmphasis: [
      'revenue growth',
      'client acquisition',
      'sales targets',
      'relationship building',
      'negotiation',
      'pipeline management',
      'territory expansion',
      'customer success',
      'sales methodology',
      'CRM'
    ],
    skillsToHighlight: [
      'Sales Strategy',
      'Negotiation',
      'Client Relations',
      'CRM Software',
      'Territory Management',
      'Pipeline Development',
      'Presentation Skills',
      'Account Management'
    ],
    formatGuidelines: `
- Lead with quantifiable sales results
- Show consistent achievement of targets
- Highlight major account wins
- Demonstrate relationship building
- Include sales methodology`
  }
};

// Default prompt for job types not specifically defined
const defaultPrompt: JobTypePrompt = {
  systemPrompt: `You are an expert resume writer focusing on:
- Professional achievements
- Leadership and collaboration
- Industry expertise
- Project management
- Stakeholder communication`,
  keywordEmphasis: [
    'leadership',
    'project management',
    'communication',
    'collaboration',
    'problem solving',
    'innovation',
    'strategy',
    'results'
  ],
  skillsToHighlight: [
    'Leadership',
    'Project Management',
    'Communication',
    'Problem Solving',
    'Team Collaboration',
    'Strategic Planning',
    'Industry Knowledge',
    'Stakeholder Management'
  ],
  formatGuidelines: `
- Focus on quantifiable achievements
- Highlight leadership experience
- Show industry expertise
- Demonstrate soft skills
- Include project success metrics`
};

export function getPromptForJobType(jobType: string): JobTypePrompt {
  return jobTypePrompts[jobType] || defaultPrompt;
}

export function generateCustomPrompt(
  jobType: string,
  name: string,
  contactInfo: string,
  workExperience: string,
  skills: string,
  education: string
): string {
  const promptTemplate = getPromptForJobType(jobType);

  return `
${promptTemplate.systemPrompt}

Generate a professional resume for ${jobType} position with the following information:
Name: ${name}
Contact: ${contactInfo}
Work Experience: ${workExperience}
Skills: ${skills}
Education: ${education}

Key Areas to Emphasize:
${promptTemplate.keywordEmphasis.map(keyword => `- ${keyword}`).join('\n')}

Skills Categories to Structure:
${promptTemplate.skillsToHighlight.map(skill => `- ${skill}`).join('\n')}

Formatting Guidelines:
${promptTemplate.formatGuidelines}

Please format the response as a JSON object with the following structure:
{
  "summary": "A compelling professional summary emphasizing ${jobType}-specific strengths",
  "experience": [
    {
      "title": "Job title",
      "description": "Role description emphasizing relevant ${jobType} achievements",
      "keyAchievements": ["Achievement 1", "Achievement 2"]
    }
  ],
  "skills": {
    "technical": ["Relevant technical skills for ${jobType}"],
    "soft": ["Relevant soft skills for ${jobType}"],
    "prioritized": ["Skills most relevant to ${jobType} role"]
  },
  "aiReasoning": {
    "overallStrategy": "Explain the overall strategy used to tailor this resume for the ${jobType} role",
    "skillsReasoning": "Explain why certain skills were prioritized or highlighted for ${jobType}",
    "experienceReasoning": "Explain how the work experience was tailored to the ${jobType} role",
    "summaryReasoning": "Explain the focus and strategy of the professional summary"
  },
  "confidence": 0.85
}

Focus on highlighting experiences and skills most relevant to a ${jobType} position.
Emphasize quantifiable achievements and industry-specific keywords.
Ensure all content is ATS-friendly and optimized for ${jobType} roles.
In the aiReasoning section, provide clear explanations of your choices and strategy.
IMPORTANT: The response MUST include the aiReasoning section with all fields.`;
}

export function getRelevantKeywords(jobType: string): string[] {
  const prompt = getPromptForJobType(jobType);
  return prompt.keywordEmphasis;
} 