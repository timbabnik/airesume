# AI Resume Builder

A Next.js application that uses OpenAI's API to generate tailored resume content based on user input and target job types.

## Features

- User-friendly form for inputting personal information and work experience
- Job type selector for tailored resume content
- OpenAI GPT integration for generating professional resume content
- Clean, responsive UI built with Tailwind CSS
- Form validation and error handling
- Printable resume output

## Prerequisites

- Node.js 18.x or later
- npm or yarn
- OpenAI API key

## Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/ai-resume-builder.git
cd ai-resume-builder
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and add your OpenAI API key:
```
OPENAI_API_KEY=your_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
ai-resume-builder/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts
│   ├── components/
│   │   └── ResumeForm.tsx
│   ├── lib/
│   │   └── openai.ts
│   └── page.tsx
├── public/
└── ...configuration files
```

## How It Works

1. Users fill out a form with their personal information, work experience, skills, and education
2. They select a target job type from a predefined list
3. The application sends this information to the OpenAI API
4. The API generates tailored resume content based on the input
5. The generated content is displayed in a clean, printable format

## Prompt Engineering Approach

The application uses a carefully crafted prompt that:
- Emphasizes relevant skills and experiences for the target job type
- Generates quantifiable achievements
- Prioritizes industry-specific keywords
- Maintains a professional tone
- Structures the output in a consistent JSON format

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
# airesume
