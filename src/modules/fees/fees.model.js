

import mongoose from "mongoose"



const feesSchema=new mongoose.Schema({

    gymPlan:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"GymPlans"
    },
   totalAmount:{
    type:Number
   },
   paidAmount:{
    type:Number
   },
   paymentMode:{
    type:String,
    required:true
   },
   dueDate:{
    type:String,
    required:true
   },
   notes:{
    type:String,
    required:true
   }




})



const Fees=mongoose.model("Fees",feesSchema)


export default Fees