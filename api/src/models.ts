import mongoose, { Schema } from "mongoose";

const timestamps = { timestamps: true };

export const UserModel = mongoose.model(
  "User",
  new Schema(
    {
      email: { type: String, required: true, unique: true },
      googleSub: { type: String, index: true },
      allowlisted: { type: Boolean, default: true }
    },
    timestamps
  )
);

export const OAuthTokenModel = mongoose.model(
  "OAuthToken",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, required: true, index: true },
      provider: { type: String, required: true },
      encryptedAccessToken: String,
      encryptedRefreshToken: String,
      expiryDate: Number,
      scopes: [String]
    },
    timestamps
  )
);

export const ToneProfileModel = mongoose.model(
  "ToneProfile",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, required: true, index: true },
      formality: Number,
      warmth: Number,
      directness: Number,
      averageSentenceLength: Number,
      averageEmailLength: Number,
      greetingPatterns: [String],
      signOffPatterns: [String],
      punctuationHabits: [String],
      commonPhrases: [String],
      hedgingMarkers: [String],
      confidenceMarkers: [String],
      sampleCount: Number,
      lastScannedAt: Date
    },
    timestamps
  )
);

export const ContactProfileModel = mongoose.model(
  "ContactProfile",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, required: true, index: true },
      contactEmail: { type: String, required: true, index: true },
      relationshipHint: String,
      toneDeltas: Schema.Types.Mixed,
      commonPhrases: [String],
      sampleCount: Number,
      lastScannedAt: Date
    },
    timestamps
  )
);

export const DraftEventModel = mongoose.model(
  "DraftEvent",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, required: true, index: true },
      recipientEmail: String,
      intent: String,
      variant: String,
      confidence: Number,
      voiceMatchScore: Number,
      aiSlangCount: Number
    },
    timestamps
  )
);

export const FeedbackEventModel = mongoose.model(
  "FeedbackEvent",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, required: true, index: true },
      draftEventId: String,
      event: String,
      rating: Number,
      metadata: Schema.Types.Mixed
    },
    timestamps
  )
);

export const AuditLogModel = mongoose.model(
  "AuditLog",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, index: true },
      action: { type: String, required: true },
      metadata: Schema.Types.Mixed
    },
    timestamps
  )
);
