import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { Event } from './event.model';

// Interface extending Document for type safety
interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
    {
      eventId: {
        type: Schema.Types.ObjectId,
        ref: 'Event',
        required: [true, 'Event ID is required'],
      },
      email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true,
        validate: {
          validator: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
          message: 'Email must be a valid email address',
        },
      },
    },
    { timestamps: true }
);

// Add index on eventId for faster queries
bookingSchema.index({ eventId: 1 });

// Pre-save hook to verify event exists before creating booking
bookingSchema.pre('save', async function () {
  const eventExists = await Event.findById(this.eventId);
  if (!eventExists) {
    throw new Error(`Event with ID ${this.eventId} does not exist`);
  }
});

const Booking: Model<IBooking> = mongoose.models.Booking || mongoose.model<IBooking>('Booking', bookingSchema);

export { Booking };
export type { IBooking };