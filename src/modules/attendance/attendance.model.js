


import mongoose from "mongoose"


const attendanceSchema=new mongoose.Schema({

    date:{
        type:String,
        required:true
    },
    status:{
        type:String,
        required:true
    },
    member:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Member",
        required:true
    }
   
})



const Attendance=mongoose.model("Attendance",attendanceSchema)



export default Attendance