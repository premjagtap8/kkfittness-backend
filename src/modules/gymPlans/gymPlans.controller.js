
import GymPlans from "./gymPlans.models.js"



export const createGymPlan=async(req,res)=>{
    const {planName,duration,price,discountedPrice,description,status}=req.body
    console.log("control is inside createGymPlan")
    const newPlans=await GymPlans.create({planName,duration,price,discountedPrice,description,status})

    console.log(newPlans)
    res.status(201).json({success:true,message:"GymPlan added successfully",data:newPlans})


}



export const getAllGymPlans=async(req,res)=>{
    console.log("control is inside getAllGymPlans")
    const allGymPlans=await GymPlans.find()
    console.log(allGymPlans)
    res.status(200).json({success:true,message:"GymPlans fetched successfully",data:allGymPlans})

}