

import Attendance from "./attendance.model.js"


export const createAttendance=async(req,res)=>{
    console.log("control is inside createAttendance")
    const {date,status,member}=req.body

    console.log(date)
    console.log(status)
    console.log(member)


    const attendanceRecord=await Attendance.create({
        date,
        status,
        member


    })
    
    

    console.log(attendanceRecord)








}




export const getAllAttendance=async(req,res)=>{
    console.log("control is inside getAllAttendance")
}