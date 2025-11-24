import mongoose from "mongoose"

// each user can subscribe a channel
// a single user has only one channel

const subscriptionSchema = new mongoose.Schema(
  {
    subscriber: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
     
    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
)

const Subscription = mongoose.model("Subscription", subscriptionSchema)
export default Subscription
