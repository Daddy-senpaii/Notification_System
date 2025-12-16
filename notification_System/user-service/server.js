import express from "express";
import User from "./models/User.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import amqp from "amqplib";
dotenv.config();

const app = express();:
const port = 3000;
app.use(express.json());

app.get("/hello", (req, res)=> {
	res.send("Hello form vim , gateway, User-service");

});

const auth = (req, res, next) => {
	console.log("Headers we are getting", req.headers);
	let token;
	if(req.headers.authorization){
		token = req.headers.authorization.split(" ")[1];
	}
	else{
	token = undefined;
	};

	if(token === undefined){
		return res.status(401).json({message: "No token provided"});
		
	}
	try{
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.user = decoded
		next();

	}catch(error){
		res.status(401).json({message: "Invalid Token"})
	}
	

};


app.post("/login",  async(req,res)=> {
	try{
		
		const {email, password} = req.body;
		console.log(`Email ${email} and password is ${password}}`)
		const existingUser = await User.findOne({email});
		console.log("Existing user is",existingUser);

		if(!existingUser ||!(await bcrypt.compare(password, existingUser.password))){
			console.log("Invalid Credential");
			return res.status(401).json({message: "Invalid Credential"});
	}

		const token = jwt.sign({id: existingUser._id},process.env.JWT_SECRET, {expiresIn: "1h"});
		
		console.log(`Genrated Token is ${token}`);

		return res.status(201).json({providedToken: token});

	}catch(error){res.status(401).json({error:error.message})};
});

async function Publisher(type, userId){
	const connection = await amqp.connect("amqp://localhost");
	const channel = await connection.createChannel();
	const exchange = "logs";

	await channel.assertExchange(exchange, "fanout", {durable: false});
	channel.publish(exchange, "", Buffer.from(JSON.stringify({type, userId})));
	await channel.close();
	await connection.close();

	return true;
};


app.post("/register", async(req, res)=> {
    const{name, email, password}  = req.body;
	console.log(name, email, password);
    const hashPw  = await bcrypt.hash(password, 10);
    try{
	const existingUser = await User.findOne({name});
	if(existingUser){
		return res.status(400).send("User already exists");
	};
        const result = await User.create({
            name: name,
            email:email,
            password: hashPw,
        });

	    const type = "signup";
	    const userId = result._id;

	    const rabbi_publisher = await Publisher(type, userId);
	   
	    if(rabbi_publisher){res.status(200).json({message: "success", user: result})};
    }catch(err){
        res.status(400).json({error: err.message});
        
    }
})

app.get("/protected", auth , async(req, res) => {
	const user = await User.findById(req.user.id).select("-password");
	res.status(201).json({message: "Protected Data", user: user})
});
app.listen(port, ()=>{
    console.log(`Port is listening on port ${port}`);
})
