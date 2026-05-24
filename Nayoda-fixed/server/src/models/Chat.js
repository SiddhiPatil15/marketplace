import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gig",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Chat", chatSchema);