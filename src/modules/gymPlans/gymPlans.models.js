


import mongoose from "mongoose"


const gymPlansSchema=new mongoose.Schema({
    
    planName:{
        type:String,
        required:true
    },
    duration:{
        type:Number,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    discountedPrice:{
        type:Number,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    status:{
        type:String,
        required:true
    }
})



const GymPlans=mongoose.model("GymPlans",gymPlansSchema)


export default GymPlans