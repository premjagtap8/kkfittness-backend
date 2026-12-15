
import mongoose from "mongoose"


const gymPlanSchema=new mongoose.Schema({

    gymPlan:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"GymPlans"
    },
    price:{
        type:Number,
        required:true
    },
    discount:{
        type:Number,
        required:true
    }



})



const memberSchema= new mongoose.Schema({

    fullName:{
        type:String,
        required:true
    },
    phone:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    gender:{
        type:String,
        required:true
    },
    dateOfBirth:{
        type:String,
        required:true
    },
    address:{
        type:String,
        required:true
    },
    joiningDate:{
        type:String,
        required:true
    },
    medicalCondition:{
        type:String,
        required:true
    },
    emergencyContact:{
        type:String,
        required:true
    },
    photo:{
        type:String,
        required:true
    },
    status:{
        type:String,
        required:true
    },
    
    
    gymPlans:[
        gymPlanSchema
    ],

    fees:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"fees"
        }
    ]

    ,

    mealPlan:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"meal"
    },

    // attendance:[
    //     {
    //         type:mongoose.Schema.Types.ObjectId,
    //         ref:"Attendance"
    //     }

    // ]
    

})





const Member=mongoose.model("Member",memberSchema)


export default Member