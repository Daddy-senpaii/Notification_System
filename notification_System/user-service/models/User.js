import mongoose  from "mongoose";

mongoose.connect("mongodb://127.0.0.1:27017/Notificatio-Backend").then(()=> {console.log("MongoDb connected")}).catch((err)=>{console.log(err)})
;
const UserSchema = new mongoose.Schema({
    name: {type: String, requried: true, trim: true},
    email: {type: String, required: true, unique: true, lowercase: true},
    password: {type: String , requried: true, minlength: 8}, 
    
},{timestamps: true});
const User = mongoose.model("User", UserSchema);
export default User;