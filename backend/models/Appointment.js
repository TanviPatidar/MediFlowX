const mongoose=require('mongoose');
const schema=new mongoose.Schema({patient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},doctor:{type:mongoose.Schema.Types.ObjectId,ref:'Doctor',required:true},date:{type:String,required:true},token:{type:Number,required:true},consultationFee:Number,platformFee:Number,totalFee:Number,status:{type:String,enum:['booked','waiting','consulting','completed','cancelled'],default:'booked'},emergency:{type:Boolean,default:false},checkedInAt:Date,consultationStartedAt:Date,consultationCompletedAt:Date,razorpayOrderId:String,razorpayPaymentId:String,demoTransactionId:String,demoPaymentMethod:String,paidAt:Date,paymentStatus:{type:String,default:'pending'}},{timestamps:true});
schema.index({doctor:1,date:1,token:1},{unique:true});
schema.index({doctor:1,date:1,patient:1},{unique:true});
schema.index({doctor:1,date:1},{unique:true,partialFilterExpression:{status:'consulting'},name:'one_active_consultation'});
module.exports=mongoose.model('Appointment',schema);
