import {NextRequest, NextResponse} from "next/server";
import connectDB from "@/lib/mongodb";
import {Event} from '@/database/event.model';
import {v2 as cloudinary} from 'cloudinary';

// Constants for abuse protection
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const RATE_LIMIT_STORAGE = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_THRESHOLD = 5; // Max 5 events per minute per IP

// Helper: Validate and extract auth token
function validateAuth(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return false;
  
  const token = authHeader.replace('Bearer ', '').trim();
  // Simple token validation: check if token exists and is not empty
  // In production, verify JWT signature, expiration, etc.
  return token.length > 0;
}

// Helper: Check rate limit by client IP
function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const record = RATE_LIMIT_STORAGE.get(clientIp);
  
  if (!record || now > record.resetTime) {
    RATE_LIMIT_STORAGE.set(clientIp, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (record.count >= RATE_LIMIT_THRESHOLD) {
    return false;
  }
  
  record.count++;
  return true;
}

export async function POST(req: NextRequest){
  try {
    // Authentication check
    if (!validateAuth(req)) {
      return NextResponse.json(
        { message: 'Unauthorized: valid authentication token required' },
        { status: 401 }
      );
    }

    // Rate limiting check
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { message: 'Too many event creation requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Connect to database
    await connectDB();

    const formData = await req.formData();

    let event;

    try {
      event = Object.fromEntries(formData.entries());
    } catch(e) {
      return NextResponse.json({message: 'Invalid request data format'}, {status: 400});
    }

    const file = formData.get('image') as File;

    if(!file) {
      return NextResponse.json({message: 'Image file is required'}, {status: 400});
    }

    // File size validation
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: `File size exceeds maximum limit of ${MAX_FILE_SIZE / 1024 / 1024}MB` },
        { status: 413 }
      );
    }

    // File type validation
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { message: 'Invalid file type. Allowed types: JPEG, PNG, WebP, GIF' },
        { status: 400 }
      );
    }

    // Parse tags with validation
    let tags;
    const tagsStr = formData.get('tags');
    if (!tagsStr || typeof tagsStr !== 'string') {
      return NextResponse.json({message: 'Missing or invalid tags field'}, {status: 400});
    }
    try {
      tags = JSON.parse(tagsStr);
    } catch(e) {
      console.error('Failed to parse tags JSON:', e);
      return NextResponse.json({message: 'Invalid JSON format for tags field'}, {status: 400});
    }

    // Parse agenda with validation
    let agenda;
    const agendaStr = formData.get('agenda');
    if (!agendaStr || typeof agendaStr !== 'string') {
      return NextResponse.json({message: 'Missing or invalid agenda field'}, {status: 400});
    }
    try {
      agenda = JSON.parse(agendaStr);
    } catch(e) {
      console.error('Failed to parse agenda JSON:', e);
      return NextResponse.json({message: 'Invalid JSON format for agenda field'}, {status: 400});
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject)=>{
      cloudinary.uploader.upload_stream({resource_type: 'image', folder:'DevEvent' }, (error, results)=>{
        if(error) return reject(error);
        resolve(results);
      }).end(buffer);
    });

    event.image = (uploadResult as {secure_url: string}).secure_url;

    // Create event in database
    const createdEvent = await Event.create({...event, tags: tags, agenda:agenda});

    return NextResponse.json({message: 'Event created successfully', event: createdEvent}, {status: 201});
  } catch(e) {
    console.error('Error creating event:', e);
    return NextResponse.json({message: 'Failed to create event'}, {status: 500});
  }
}

export async function GET(){
    try{
        await connectDB();

        const events = await Event.find().sort({createdAt: -1});

        return NextResponse.json({message: 'Event Listing Successfully', events}, {status: 200});
    }catch(e){
        return NextResponse.json({message:'Event fetching failed', error: e}, {status: 500})
    }
}

//a route that accepts a slug as input -> returns the event details as output