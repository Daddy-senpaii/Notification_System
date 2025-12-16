import mongoose from "mongoose";
mongoose.connect("mongodb://127.0.0.1:27017/Event-Notification").then(()=> console.log("Successfully Connected to MongoDb man.")).catch((error)=> console.log("Failed to connect due to error."));

const EventSchema = new mongoose.Schema({
	type: {type: String, required: true},
	userId: {type: mongoose.Schema.Types.ObjectId, required: true},
	data: {type: Object, default: {}},
}, {timestamps: true});

const Events = mongoose.model("Events", EventSchema);
export default Events;
