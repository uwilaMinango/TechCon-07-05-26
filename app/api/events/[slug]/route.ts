import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Event } from '@/database/event.model';
import type { IEvent } from '@/database/event.model';

// Type for route params
interface RouteParams {
  slug: string;
}

// Response type for successful event fetch
interface EventResponse {
  message: string;
  event: IEvent | null;
}

// Response type for error responses
interface ErrorResponse {
  message: string;
  error?: string;
}

/**
 * GET /api/events/[slug]
 * Fetches event details by slug parameter
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<RouteParams> }
): Promise<NextResponse<EventResponse | ErrorResponse>> {
  try {
    // Resolve params (required in Next.js 15+)
    const { slug } = await params;

    // Validate slug parameter
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json<ErrorResponse>(
        { message: 'Invalid or missing slug parameter' },
        { status: 400 }
      );
    }

    // Validate slug format (alphanumeric, hyphens allowed)
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(slug)) {
      return NextResponse.json<ErrorResponse>(
        { message: 'Slug format is invalid' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Query event by slug
    const event = await Event.findOne({ slug: slug.toLowerCase() });

    // Handle event not found
    if (!event) {
      return NextResponse.json<ErrorResponse>(
        { message: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json<EventResponse>(
      { message: 'Event retrieved successfully', event },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching event by slug:', error);

    // Handle database connection errors
    if (error instanceof Error && error.message.includes('connect')) {
      return NextResponse.json<ErrorResponse>(
        { message: 'Database connection failed', error: error.message },
        { status: 503 }
      );
    }

    // Handle other errors
    return NextResponse.json<ErrorResponse>(
      {
        message: 'Failed to fetch event',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}
