


import mongoose from "mongoose"



const profileSchema=new mongoose.Schema({

    gymName:{
        type:String,
        required:true
    },
    ownerName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    phone:{
        type:String,
        required:true
    },
    gstNumber:{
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
    pinCode:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    gymLogo:{
        type:String,
        required:true
    },
    subScription:{
        status:{
            type:String,
            required:true
        },
        expires:{
            type:String,
            required:true
        }
    }
    
})



const Profile=mongoose.model("Profile",profileSchema)


export default Profile