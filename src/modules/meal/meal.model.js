


import mongoose from "mongoose"



const mealSchema=new mongoose.Schema({

    title:{
        type:String,
        required:true

    },


    breakFast:{
        type:String,
        required:true
    },
    midMorningSnack:{
        type:String,
        required:true
    },
    lunch:{
        type:String,
        required:true
    },
    eveningSnack:{
        type:String,
        required:true
    },
    dinner:{
        type:String,
        required:true
    },
    supplements:{
        type:String,
        required:true
    },
    notes:{
        type:String,
        required:true
    },

   
    
})



const Meal=mongoose.model("meal",mealSchema)


export default Meal