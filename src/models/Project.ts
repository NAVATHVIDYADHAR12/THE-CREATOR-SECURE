import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Please provide a title for this project."],
        maxlength: [60, "Title cannot be more than 60 characters"],
    },
    studentName: {
        type: String,
        required: [true, "Please provide the student's name."],
    },
    college: {
        type: String,
        required: [true, "Please provide the college name."],
    },
    description: {
        type: String,
        required: [true, "Please provide a description."],
    },
    videoUrl: {
        type: String,
        required: false, // Make it optional for now
    },
    tags: {
        type: [String],
        default: [],
    },
    price: {
        type: String, // Storing as string to handle "100 INR" format easily for now
        required: [true, "Please provide a price."],
    },
    imageUrl: {
        type: String,
        default: "", // Can add a default placeholder later
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.Project || mongoose.model("Project", ProjectSchema);
