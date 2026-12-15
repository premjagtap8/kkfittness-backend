


import mongoose from "mongoose"


const userSchema=new mongoose.Schema({

    fullName:{
        type:String,
        required:true
    },
    mobileNumber:{
        type:String,
        required:true
    },
    designation:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    aadharNumber:{
        type:String,
        required:true
    },
    status:{
        type:String,
        required:true
    },
    address:{
        type:String,
        required:true
    },
    city:{
        type:String,
        required:true
    },
    state:{
        type:String,
        required:true
    },
    zipCode:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    }

})






const User=mongoose.model("User",userSchema)


export default User