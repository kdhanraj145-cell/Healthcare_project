const port=4000

import express from 'express'
import mongoose  from 'mongoose'
import cors from "cors"
import jwt from 'jsonwebtoken'
import path from 'path'
import { fileURLToPath } from 'url'
import multer from 'multer'
import { log } from 'console'
const app=express()
app.use(cors())
app.use(express.json())


app.get('/',(req,res)=>{
    res.send("express running")
})
    
app.listen(port,()=>{
    console.log("express running")
})

mongoose.connect("mongodb+srv://dhanrajd158_user:Dhanrajkd158@cluster0.zp9wszn.mongodb.net/")
.then(()=>console.log("Db connected"))
.catch((err)=>console.log(err))

const users=mongoose.model("adminlogin",{
    username:{
        type:String
    },
    password:{
        type:String
    }
})
const __filename_=fileURLToPath(import.meta.url)

const storage=multer.diskStorage({
    destination:"products",
    filename:(req,file,cb)=>{
        return cb(null,`${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`)
    }
})
const upload=multer({storage})

app.use('/images',express.static('products'))
app.post('/upload',upload.single('formfile'),async(req,res)=>{
    try{
        if(!req.file){
            return res.json({success:false,message:"file not found"})
        }
        res.json({
            success:true,
            imageurl:`http://localhost:${port}/images/${req.file.filename}`
        })
    }
    catch(err){
        console.log(err)
    }
})
const productschema=mongoose.Schema({
    name:String,
    category:String,
    composition:String,
    image:String,
    price:String
})
const products=mongoose.model("products_data",productschema)

app.use('/addproduct',async (req,res)=>{
    try{
        const{name,
        category,
        composition,
        image,
        price}=req.body
        const user=new products(req.body)
        await user.save()
        if(!name||!category||!composition||!image||!price){
            return res.json({success:false,message:"failed"})
        }
        console.log(user)
        res.json({success:true,message:"product added"})
    }
    catch(err){
        console.log(err)
    }
})
app.post("/adduser",async(req,res)=>{
    try{
        let check=await users.findOne({username:req.body.username})
        if(check){
            res.status(400).json({success:false,message:"username already in use"})
        }
        const user=new users({
            username:req.body.username,
            password:req.body.password
        })
        user.save()
        const data={
            user:{
               id:user.id
            }
        }
        let token=jwt.sign(data,"secret_ecom")
        res.json({sucess:true,token})
    }
    catch(err){
        console.log(err)
    }
})
app.get("/getproducts",async(req,res)=>{
    try{
        let data=await products.find()
        res.json({success:true,data:data})
    }
    catch(err){
        console.log(err);
    }
})
app.post("/get_edit_data",async (req,res)=>{
    try{
        const {id}=req.body
        let data=await products.findOne({_id:id})
        if(!id){
           return res.json({success:false,message:"id missing"})
        }
        res.json({success:true,data:data})
      console.log(data)
    }
    catch(err){
        console.log(err)
    }
})
app.patch('/update_products',async(req,res)=>{
    try{
         const{id,...updatedata}=req.body
         const data=await products.findByIdAndUpdate(id,updatedata,{new:true})
         res.json({success:true,message:"update successfully"})
         console.log(data);
    }
    catch(err){
        console.log(err);   
    }
})
app.delete("/delete_products/:id",async(req,res)=>{
    try{
        const {id}=req.params
        let data=await products.findByIdAndDelete(id)
        res.json({success:true,message:"Delete successfully"})
    }
    catch(err){
        console.log(err)
    }
})
