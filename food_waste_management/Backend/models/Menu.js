const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({

date:{
type:Date,
required:true
},

meal_type:{
type:String,
enum:["breakfast","lunch","dinner"]
},

items:[
{
name:String,
image:String
}
]

});

module.exports = mongoose.model("Menu",menuSchema);