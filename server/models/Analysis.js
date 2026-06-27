const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema({
  analysis: String,
  resumeText: String,
  atsScore: Number,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Analysis", analysisSchema);
