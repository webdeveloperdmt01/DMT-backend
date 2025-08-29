const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, 
    email: { type: String },                   
    phone: { type: String },                  
    company: { type: String },                  
    website: { type: String },               
    message: { type: String },              

    status: {                               
      type: String,
      enum: ["New", "In Progress", "Follow-up", "Converted", "Lost"],
      default: "New",
    },

    assignedTo: {                           
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);
