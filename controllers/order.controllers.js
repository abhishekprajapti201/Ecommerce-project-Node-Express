import {v4 as uuidv4} from "uuid";
import Order from "../models/order.model.js";
import User from "../models/user.model.js";
import Product from "../models/product.model.js";


export const createOrder = async(req, res) => {
    try {
        const data = req.body
        const orderedBy = req.user?.id 
        const user = await User.findOne({id: orderedBy});
        if(!user)
        {
            return res.status(404).json({messsage: "User Not found"})
        }
        const products = await Product.find({ id: { $in: data.productId } });
        if (products.length === 0) {
            return res.status(404).json({
                message: "No products found with given IDs",
                success: false,
            });
        }
        const amount = products.reduce((sum, product, index) => {
            const quantity = data.orderQuantity[index] || 1; 
            return sum + Number(product.productPrice) * quantity;
        }, 0);
        const roundOffAmount = Math.round(amount * 100);
        const newOrder = new Order({
            ...data,
            orderedBy,
            amountInPaisa: roundOffAmount,
            
        })
        await newOrder.save()
        return res.status(201).json({
            message: "Order created successfully",
            data: {
                newOrder, 
                user,
                products,
            },
            success: true
        })    
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })    
    }
}

export const getAllOrder = async(req, res) => {
    try {
        const {page = 1, limit = 10, search} = req.query
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const filter = {}
        const pipeline = [
            {$match: filter},
            {$sort: {createdAt: -1}},
            {
                $lookup: {
                    from: "users",
                    localField: "orderedBy",
                    foreignField: "id",
                    as: "userDetails"
                }
            },
            {
                $unwind: {path: "$userDetails", preserveNullAndEmptyArrays: true}
            },
            {
                $lookup: {
                    from: "products",
                    localField: "productId",
                    foreignField: "id",
                    as: "productDetails"
                }
            },
            
        ]
        if(limitNum > 0)
        {
            pipeline.push({$skip: (pageNum -1 ) * limitNum});
            pipeline.push({$limit: limit});
        }
        pipeline.push({
            $project: {
                _id: 0,
                id: 1,
                orderedBy: 1,
                productDetails: 1,
                userDetails: 1,
                orderStatus: 1,
                orderQuantity: 1
            }
        })
        const order = await Order.aggregate(pipeline);
        const totalOrders = await Order.countDocuments(filter);
        if(totalOrders === 0)
        {
            return res.status(200).json({
                message: "No Order found",
                success: true,
                data: [],
                totalOrders: 0,
                currentPage: pageNum,
                totalPages: 0,
            })
        }
         return res.status(200).json({
                message: "Order fetched successfully",
                success: true,
                data: order,
                totalOrders: totalOrders,
                currentPage: pageNum,
                totalPages: limitNum > 0 ? Math.ceil(totalOrders / limitNum) : 1,
            })   
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        })   
    }
} 

export const getOrderById = async(req, res) => {
    try {
        const {id} = req.params
        const order = await Order.findOne({id})
        if(!order)
        {
            return res.status(404).json({
                message: "Order Not found",
                success: false
        })
        }
        const pipeline = [
            {$match: {id}},
            {
                $lookup: {
                    from: "users",
                    localField: "orderedBy",
                    foreignField: "id",
                    as: "userDetails"
                }
            },
            {
                $unwind: {path: "$userDetails", preserveNullAndEmptyArrays: true}
            },
            {
                $lookup: {
                    from: "products",
                    localField: "productId",
                    foreignField: "id",
                    as: "productDetails"
                }
            },
        ]

        pipeline.push({
            $project: {
                _id: 0,
                id: 1,
                orderedBy: 1,
                productDetails: 1,
                userDetails: 1,
                orderStatus: 1,
                orderQuantity: 1
            }
        })
        const orderDetails = await Order.aggregate(pipeline)
        return res.status(200).json({
            message: "Order fetched successfully",
            success: true,
            data: orderDetails,
        })
        } 
    catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        }) 
    }
}

export const updateOrder = async(req, res) => {
    try {
        const { id } = req.params
        const updatedData = req.body
        const order = await Order.findOneAndUpdate({id}, updatedData, {new: true});
        if(!order)
        {
            return res.status(404).json({message: "Order not found", success: false});
        }
        return res.status(200).json({
            message: "Order Updated successfully",
            success: true,
            data: order,
        })  
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })  
    }
}

export const deleteOrder  = async(req, res) => {
    try {
        const {id} = req.params
        const deletedOrder = await Order.findOneAndDelete({id});
        if(!deletedOrder)
        {
            return res.status(400).json({message: "Unable to delete", success: false});
        }
        return res.status(200).json({
            message: `${deletedOrder?.id} deleted successfully`,
            success: true
        })   
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })  
    }
}