import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async(req, res) => {
    try {
        const data = req.body
        const existingUser = await User.findOne({userPhone: data.userPhone});
        if(existingUser)
        {
            return res.status(409).json({
                message: "User already exist",
                success: true,
            })
        }
        const newUser = new User(data)
        await newUser.save();
        return res.status(201).json({
            message: "User created successfully",
            success: true,
            data: newUser
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })   
    }
} 

export const loginUser = async(req, res) => {
    try {
        const {userPhone, password} = req.body;
        const user = await User.findOne({userPhone});
        if(!user)
        {
            return res.status(404).json({
                message: "User Not found",
                success: false,
            })
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch)
        {
            return res.status(400).json({
                message: "Incorrect Password",
                success: false,
            })
        }
        const token = jwt.sign({id: user.id, role: user.role}, process.env.SECRET_KEY, {expiresIn: "1h"});
        return res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 1000
        }).status(200).json({
            message: "User logged in successfully",
            success: true,
            data: user
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })
        
    }
} 

export const getAllUser = async(req, res) => {
    try {
        const {page = 1, limit = 10, search} = req.query
        const pageNum = parseInt(page);
        const limiNum = parseInt(limit);
        const filter = {}
            if(search)
            {
                filter.$or = [
                    {userName: {$regex: search , $options: "i"}},
                    {userEmail: {$regex: search, $options: "i"}},
                    {userPhone: {$regex: search, $options: "i"}},
                    {id: {$regex: search, $options: "i"}},
                ];
            }

            const pipeline = [
                {$match: filter},
                {$sort: {createdAt: -1}},

            ]

            if(limiNum > 0)
            {
                pipeline.push({$skip: (pageNum -1) * limiNum })
                pipeline.push({$limit: limiNum})
            }

            pipeline.push({
                $project: {
                    _id: 0,
                    id: 1,
                    userName: 1,
                    userEmail: 1,
                    userPhone: 1,
                    address: 1,
                    role: 1,
                }
            });
            const users = await User.aggregate(pipeline);
            const totalUsers = await User.countDocuments(filter);
            if(users.length === 0)
            {
                return res.status(200).json({
                    message: "No data found",
                    success: true,
                    data: [],
                    totalUsers: 0,
                    currentPage: pageNum,
                    totalPage: 0,
                })
            }
             return res.status(200).json({
                    message: "User fetched successfully",
                    success: true,
                    data: users,
                    totalUsers: totalUsers,
                    currentPage: pageNum,
                    totalPage: limiNum > 0 ? Math.ceil(totalUsers / limiNum ) : 1
                    })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        })  
    }
}

export const getAllUserById = async(req, res) => {
    try {        
        
    } catch (error) {
        
    }
}


export const updateUser = async(req, res) => {
    try {
        const { id } = req.params
        const updatedData = req.body
        if(updatedData.password)
        {
        const salt = await bcrypt.genSalt(10);
        updatedData.password = await bcrypt.hash(updatedData.password, salt);
    }
        const user = await User.findOneAndUpdate({id}, updatedData, {new: true});
        if(!user)
        {
            return res.status(400).json({
                message: "Unbale to update",
                success: false,
            })
        }
        return res.status(200).json({
            message: "User updated successfully",
            success: true,
            data: user
        }) 
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        }) 
    }
}


export const deleteUser = async(req, res) => {
    try {
        const { id } = req.params
        const user = await User.findOneAndDelete({id});
        if(!user)
        {
            return res.status(400).json({
                message: "unable to delete",
                status: false,
            })
        }
        return res.status(200).json({
            message: `${user?.userName} Deleted successfully`,
            success: true,
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        })  
    }
}