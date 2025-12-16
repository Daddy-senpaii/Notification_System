import amqp from "amqplib";
import express from "express";

const app = express();
const port = 3002;

async function consume(){
	const connection = await amqp.connect("amqp://localhost");
	const channel = await connection.createChannel();
	const exchange = "logs";

	await channel.assertExchange(exchange, "fanout", {durable: false});

	const q = await channel.assertQueue("", {exclusive: true});
	channel.bindQueue(q.queue, exchange, "");

	console.log("Waiting for the message......");

	channel.consume(q.queue, (message)=> {
		try{
			if(message){
				const event = JSON.parse(message.content.toString());
				console.log("Consumed: ", event);

				if(event.type === "signup"){
					console.log(`Mock email: Welcome, user ${event.userId}!`);
				}
				channel.ack(message);
			}
		}catch(error){
		console.log("Facing errors ");
		channel.nack(message, false, true);
		}
	}, {noAck: false})
};
consume();

app.get("/", (req, res)=> {
	res.send("Notification Service");
});

app.listen(port, () => {console.log("Notification on port: ", port)});
