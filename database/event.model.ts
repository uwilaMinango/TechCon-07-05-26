import mongoose, { Schema, Document, Model } from 'mongoose';

// Interface extending Document for type safety
interface IEvent extends Document {
    title: string;
    slug: string;
    description: string;
    overview: string;
    image: string;
    venue: string;
    location: string;
    date: string;
    time: string;
    mode: string;
    audience: string;
    agenda: string[];
    organizer: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minlength: [1, 'Title cannot be empty'],
        },
        slug: {
            type: String,
            unique: true,
            sparse: true,
            lowercase: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
            minlength: [1, 'Description cannot be empty'],
        },
        overview: {
            type: String,
            required: [true, 'Overview is required'],
            trim: true,
            minlength: [1, 'Overview cannot be empty'],
        },
        image: {
            type: String,
            required: [true, 'Image is required'],
            trim: true,
            minlength: [1, 'Image cannot be empty'],
        },
        venue: {
            type: String,
            required: [true, 'Venue is required'],
            trim: true,
            minlength: [1, 'Venue cannot be empty'],
        },
        location: {
            type: String,
            required: [true, 'Location is required'],
            trim: true,
            minlength: [1, 'Location cannot be empty'],
        },
        date: {
            type: String,
            required: [true, 'Date is required'],
            trim: true,
            minlength: [1, 'Date cannot be empty'],
        },
        time: {
            type: String,
            required: [true, 'Time is required'],
            trim: true,
            minlength: [1, 'Time cannot be empty'],
        },
        mode: {
            type: String,
            required: [true, 'Mode is required'],
            enum: ['online', 'offline', 'hybrid'],
            trim: true,
        },
        audience: {
            type: String,
            required: [true, 'Audience is required'],
            trim: true,
            minlength: [1, 'Audience cannot be empty'],
        },
        agenda: {
            type: [String],
            required: [true, 'Agenda is required'],
            validate: {
                validator: (v: string[]) => Array.isArray(v) && v.length > 0,
                message: 'Agenda must be a non-empty array',
            },
        },
        organizer: {
            type: String,
            required: [true, 'Organizer is required'],
            trim: true,
            minlength: [1, 'Organizer cannot be empty'],
        },
        tags: {
            type: [String],
            required: [true, 'Tags are required'],
            validate: {
                validator: (v: string[]) => Array.isArray(v) && v.length > 0,
                message: 'Tags must be a non-empty array',
            },
        },
    },
    { timestamps: true }
);

// Pre-save hook for slug generation and date/time normalization
eventSchema.pre('save', async function () {
    // Generate slug only if title is new or has changed
    if (this.isModified('title')) {
        this.slug = (this.title as string)
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '') // Remove special characters
            .replace(/\s+/g, '-')     // Replace spaces with hyphens
            .replace(/-+/g, '-');     // Remove consecutive hyphens
    }

    // Validate and normalize date to ISO format (YYYY-MM-DD)
    if (this.isModified('date')) {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(this.date as string)) {
            const parsedDate = new Date(this.date as string);
            if (isNaN(parsedDate.getTime())) {
                throw new Error('Date must be a valid ISO format (YYYY-MM-DD)');
            }
            this.date = parsedDate.toISOString().split('T')[0];
        }
    }

    // Validate and normalize time to HH:MM format
    if (this.isModified('time')) {
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(this.time as string)) {
            throw new Error('Time must be in HH:MM format (24-hour)');
        }
    }
});

// Create unique index on slug
eventSchema.index({ slug: 1 }, { unique: true, sparse: true });

const Event: Model<IEvent> = mongoose.models.Event || mongoose.model<IEvent>('Event', eventSchema);

export { Event };
export type { IEvent };