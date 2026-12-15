
    // fullName:{
    //     type:String,
    //     required:true
    // },
    // mobileNumber:{
    //     type:String,
    //     required:true
    // },
    // designation:{
    //     type:String,
    //     required:true
    // },
    // email:{
    //     type:String,
    //     required:true
    // },
    // aadharNumber:{
    //     type:String,
    //     required:true
    // },
    // status:{
    //     type:String,
    //     required:true
    // },
    // address:{
    //     type:String,
    //     required:true
    // },
    // city:{
    //     type:String,
    //     required:true
    // },
    // state:{
    //     type:String,
    //     required:true
    // },
    // zipcode:{
    //     type:String,
    //     required:true
    // },
    // password:{
    //     type:String,
    //     required:true
    // }

import User from "./user.model.js"


export const createStaff=async(req,res)=>{
    console.log("control is inside createStaff")
    const {fullName,mobileNumber,designation,email,aadharNumber,status,address,city,state,zipCode,password}=req.body

    console.log(fullName)
    console.log(mobileNumber)
    console.log(designation)
    console.log(email)
    console.log(aadharNumber)
    console.log(status)
    console.log(address)
    console.log(city)
    console.log(state)
    console.log(zipCode)
    console.log(password)

    const user=await User.create({
        fullName,
        mobileNumber,
        designation,
        email,
        aadharNumber,
        status,
        address,
        city,
        state,
        zipCode,
        password

    })

    console.log(user)
}



export const getAllStaff=async(req,res)=>{
    console.log("control is inside getAllStaff")
    const userList=await User.find()
    
}