
import GymPlans from "../gymPlans/gymPlans.models.js";
import Member from "./member.model.js"

export const createMember=async(req,res)=>{

    const {fullName,phone,email,gender,dateOfBirth,address,joiningDate,medicalCondition,emergencyContact,status,gymPlans}=req.body

    console.log("file:", req.file);
console.log("body:", req.body);

    console.log("control is  inside the createMember method")
    const photo = `/uploads/members/${req.file.filename}`;



    const newMember=await Member.create({
        fullName,
        phone,
        email,
        gender,
        dateOfBirth,
        address,
        joiningDate,
        medicalCondition,
        emergencyContact,
        photo,
        status,
        gymPlans


    })

}



export const getAllMembers=async(req,res)=>{
    console.log("control is inside the getAllMembers")

    const members = await Member.find().populate("gymPlans.gymPlan");

    return res.status(200).json({status:true,message:"member fetched successfully",data:members})
}




export const updateMember=async(req,res)=>{
    console.log("control is inside the updateMember")
    console.log(req.body)
    const memberId=req.params.id;
     const {gymPlans,discount}=req.body
     console.log(gymPlans)
   const gymPlanDocument=await GymPlans.findById(gymPlans)
   
    console.log("gymplan which the user selected is description is written below")
   console.log(gymPlanDocument.description)
   console.log(discount)

   const arr=[{gymPlan:gymPlans,discount:discount,price:gymPlanDocument.price}]
   



  const updatedMember=await Member.findByIdAndUpdate(memberId,{gymPlans:arr},{new:true})

  res.status(200).json({message:"document is updated successfully"})

  
}



export const updateMemberMeal=async(req,res)=>{
    console.log("control is inside updateMemberMeal")

    const {id}=req.params

    const {mealId}=req.body

    const updatedMember=await Member.findByIdAndUpdate(id,{mealPlan:mealId},{new:true})

    console.log("member document is updated successfully")

    console.log(updatedMember)


}