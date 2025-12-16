import express from "express";
import dotenv from "dotenv";
import Events from "./event-models/Event.js";
import amqp from "amqplib";
dotenv.config();
const app = express();
const port = 3001;

app.use(express.json());

async function Consumer(){
	try{
		const connection = await amqp.connect("amqp://localhost");
		const channel = await connection.createChannel();
		const exchange = "logs";

		await channel.assertExchange(exchange, "fanout", {durable:false});
		const q = await channel.assertQueue("", {exclusive:true});
		await channel.bindQueue(q.queue, exchange, "");

		console.log("Event service started, waiting for the message....");

		channel.consume(q.queue, async(message)=> {
			if(message.content){
				const {type, userId} = JSON.parse(message.content.toString());
				await Events.create({type, userId});
				console.log(`Event logged for ${type}`);
				channel.ack(message);
			}
		},{noAck: false});
	}catch(error){
		console.log(error);
		
	}

}

Consumer();

app.get("/api/events", async(req, res) => {
	const db_events = await Events.find();
	res.status(201).json(db_events);
});
//app.post("/api/events",async(req,res)=> {
//	const {type , userId} = req.body;
//	try{
//		const mongo_event = await Events.create({type, userId});
	//	res.status(201).json({message: "Event logged",id: mongo_event._id });
//
//	}catch(error){
//		console.log("Facing some errors");
//		res.status(400).json({error: error.message});
//	}

//});
app.get("/api",(req, res)=> {
 	res.send("Yoko so watashi no notification system kono yarroooo.");
});
app.listen(port, ()=> 
	{
	console.log(`App is listening on port ${port}.`);
});
