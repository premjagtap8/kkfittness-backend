

import Meal from "./meal.model.js"
import Member from "../member/member.model.js"

export const createMeal=async(req,res)=>{
    console.log("control is inside the createMeal")

    const {breakFast,midMorningSnack,lunch,eveningSnack,dinner,supplements,notes,selectedId,title}=req.body

    console.log("selectedId is printed below")

    console.log(selectedId)



    const meal=await Meal.create({
        title,
        breakFast,
        midMorningSnack,
        lunch,
        eveningSnack,
        dinner,
        supplements,
        notes

    })

    console.log(meal)

   const updatedMember=await Member.findByIdAndUpdate(selectedId,{mealPlan:meal._id},{new:true})

   console.log(updatedMember)


}


export const getAllMeals=async(req,res)=>{
    console.log("control is inside getAllMeals")

    const mealList=await Meal.find()
    console.log(mealList)
}