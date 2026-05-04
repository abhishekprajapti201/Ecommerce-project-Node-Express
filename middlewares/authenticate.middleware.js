import jwt from "jsonwebtoken"

export const authenticate = (req, res, next) => {
    try {
        const token = req.cookies?.token
        if(!token)
        {
            return res.status(404).json({
                message: "No token found",
                success: false,
            })
        }
        const verify = jwt.verify(token, process.env.SECRET_KEY);
        req.user = verify;
        next();
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message,
        })
        
    }
}

export const authorize = (...roles) => {
    return (req, res, next) => {
        if(!roles.includes(req.user.role))
        {
            return res.status(401).json({
                message: "Access Denied: UnAuthorized access",
                success: false
            })
        }
        next();
    }
}