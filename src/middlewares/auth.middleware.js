import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// protect

const verifyJWT = asyncHandler(async (req, _, next) => {
    try {const token = req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
        throw new ApiError(401, "Unauthorized Access")
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decodedToken?._id).select("-password -refreshToken");

    if (!user) throw new ApiError(401, "Unauthorized Access");

    req.user = user;
    
    next();
} catch (err) {
    throw new ApiError(401, err.message || "Invalid Access"); 
}

});

export default verifyJWT;