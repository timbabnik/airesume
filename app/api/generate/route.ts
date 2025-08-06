import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { generateResume } from '../../lib/openai';
import { RateLimiter } from '../../lib/rate-limiter';
import { APIError, RateLimitError, ValidationError, handleOpenAIError } from '../../lib/error-handler';

// Maximum retries for failed requests
const MAX_RETRIES = 3;

export async function POST(request: Request) {
  try {
    // Get client identifier (IP address or session ID)
    const headersList = headers();
    const clientIp = headersList.get('x-forwarded-for') || 'unknown';

    // Check rate limit
    if (!RateLimiter.canMakeRequest(clientIp)) {
      const retryAfter = Math.ceil(RateLimiter.getTimeUntilNextToken(clientIp) / 1000);
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { 
          status: 429,
          headers: {
            'Retry-After': retryAfter.toString(),
          }
        }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const { name, contactInfo, workExperience, skills, education, jobType } = body;

    // Input validation
    const validationErrors: Record<string, string> = {};
    if (!name) validationErrors.name = 'Name is required';
    if (!contactInfo) validationErrors.contactInfo = 'Contact info is required';
    if (!workExperience) validationErrors.workExperience = 'Work experience is required';
    if (!skills) validationErrors.skills = 'Skills are required';
    if (!education) validationErrors.education = 'Education is required';
    if (!jobType) validationErrors.jobType = 'Job type is required';

    if (Object.keys(validationErrors).length > 0) {
      throw new ValidationError('Invalid input data', validationErrors);
    }

    // Attempt to generate resume with retries
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const resumeData = await generateResume(
          name,
          contactInfo,
          workExperience,
          skills,
          education,
          jobType
        );
        return NextResponse.json(resumeData);
      } catch (error: any) {
        lastError = error;
        
        // Handle OpenAI-specific errors
        const apiError = handleOpenAIError(error);
        
        // If error is not retryable, throw immediately
        if (!isRetryableError(apiError)) {
          throw apiError;
        }
        
        // If this was the last attempt, throw the error
        if (attempt === MAX_RETRIES - 1) {
          throw apiError;
        }
        
        // Wait before retrying
        const delay = getRetryDelay(apiError, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // If we get here, all retries failed
    throw lastError || new Error('Failed to generate resume after multiple attempts');

  } catch (error) {
    console.error('Error in generate route:', error);

    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message, fields: error.fields },
        { status: 400 }
      );
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { 
          status: 429,
          headers: error.retryAfter ? {
            'Retry-After': error.retryAfter.toString()
          } : undefined
        }
      );
    }

    if (error instanceof APIError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    // Generic error handler
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}

// Helper function to determine if error is retryable
function isRetryableError(error: Error): boolean {
  if (error instanceof APIError) {
    // Retry on rate limits, gateway timeouts, and internal server errors
    return [429, 408, 500, 502, 503, 504].includes(error.status);
  }
  return false;
}

// Helper function to calculate retry delay with exponential backoff
function getRetryDelay(error: Error, attempt: number): number {
  if (error instanceof APIError && error.status === 429) {
    // For rate limit errors, use a fixed delay plus jitter
    return 1000 * (attempt + 1) + Math.random() * 1000;
  }
  
  // Exponential backoff with jitter
  const baseDelay = 1000; // 1 second
  const maxDelay = 30000; // 30 seconds
  const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
  return delay + Math.random() * 1000; // Add up to 1 second of random jitter
} 