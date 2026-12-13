const mongoose=require('mongoose');
const medicine=new mongoose.Schema({name:{type:String,required:true,trim:true,maxlength:200},dosage:{type:String,required:true,trim:true,maxlength:200},duration:{type:String,required:true,trim:true,maxlength:200},instructions:{type:String,trim:true,maxlength:500}},{_id:false});
const schema=new mongoose.Schema({appointment:{type:mongoose.Schema.Types.ObjectId,ref:'Appointment',required:true,unique:true},patient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},doctor:{type:mongoose.Schema.Types.ObjectId,ref:'Doctor',required:true},diagnosis:{type:String,required:true,trim:true,maxlength:2000},notes:{type:String,trim:true,maxlength:4000},medicines:[medicine]},{timestamps:true});
module.exports=mongoose.model('HealthRecord',schema);
