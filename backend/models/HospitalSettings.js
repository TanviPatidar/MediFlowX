const mongoose=require('mongoose');
module.exports=mongoose.model('HospitalSettings',new mongoose.Schema({_id:String,hospitalName:{type:String,required:true,maxlength:100},contact:{type:String,maxlength:100},platformFee:{type:Number,min:0,max:10000,default:20}},{timestamps:true}));
