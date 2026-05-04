import Product from "../models/product.model.js"

export const createProduct = async(req, res) => {
    try {
        const data = req.body;
        const newProduct = new Product(data)
        await newProduct.save();
        return res.status(201).json({
            message: "Product create successfully",
            success: false,
            data: newProduct,
        })  
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })  
    }
} 


export const getAllProduct = async(req, res) => {
    try {
        const {page = 1, limit = 10, search} = req.query
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        const filter = {}
        if(search)
        {
            filter.$or = [
                {id: {$regex: search, $options: "i"}},
                {productName: {$regex: search, $options: "i"}},
            ]
        }
        const pipeline = [
            {$match : filter},
            {$sort: {created: -1}},
        ]

        if(limitNum > 0)
        {
            pipeline.push({$skip: (page - 1) * limitNum})
            pipeline.push({$limit: limitNum})
        }

        pipeline.push({
            $project: {
                _id: 0,
                id: 1,
                productName: 1,
                productPrice: 1,
                productDetails: 1,
                productRating: 1,
                createdAt: 1,
                updatedAt: 1,
            }
        })
        const product = await Product.aggregate(pipeline)
        const totalProducts = await Product.countDocuments(filter)
        if(product.length === 0)
        {
            return res.status(200).json({
                message: "Product fetched successfully",
                success: true,
                data: [],
                totalProducts: 0,
                currentPage: pageNum,
                totalPages: 0,
            })
        }
        return res.status(200).json({
                message: "Product fetched successfully",
                success: true,
                data: product,
                totalProducts: totalProducts,
                currentPage: pageNum,
                totalPages: limitNum > 0 ? Math.ceil(totalProducts / limitNum) : 1,
            })  
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        }) 
    }
}


export const getAllProductById = async(req, res) => {
    try {
        const {id} = req.params
        const product = await Product.findOne({id}).select("id productName productPrice productDetails productRating")
        if(!product)
        {
            return res.status(400).json({
                message: "Product not found",
                success: false
            })
        }
        return res.status(200).json({
            message: "Product fetched successfully",
            success: true,
            data: product,
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })   
    }
} 


export const updateProduct = async(req, res) => {
    try {
        const {id} = req.params
        const updatedData = req.body
        const product = await Product.findOneAndUpdate({id}, updatedData, {new: true})
        if(!product)
        {
            return res.status(400).json({
                message: "Unbale to update product",
                success: false,
            })
        }
        return res.status(200).json({
            message: "Product updated successfully",
            success: true,
            data: product
        }) 
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        })  
    }
} 

export const deleteProduct = async(req, res) => {
    try {
        const {id} = req.params
        const product = await Product.findOneAndDelete({id})
        if(!product)
        {
            return res.status(400).json({
                message: "Unable to delete product",
                success: false
            })
        }
        return res.status(200).json({
            message: `${product?.productName} deleted successfully`,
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