

import Profile from "./Profile.model.js"


export const createProfile=async(req,res)=>{

    const {gymName,ownerName,email,phone,gstNumber,address,city,state,pinCode,password,gymLogo,subScription}=req.body


    console.log(gymName)
    console.log(ownerName)
    console.log(email)
    console.log(phone)
    console.log(address)
    console.log(city)
    console.log(gstNumber)
    console.log(state)
    console.log(pinCode)
    console.log(password)
    console.log(gymLogo)
    console.log(subScription)



    const profile=await Profile.create({
        gymName,
        ownerName,
        email,
        phone,
        address,
        city,
        gstNumber,
        state,
        pinCode,
        password,
        gymLogo,
        subScription

    })


    console.log(profile)


    res.status(200).json({success:true,message:"Profile record inserted successfully",data:profile})




    

}