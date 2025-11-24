import {v2 as cloudinary} from "cloudinary";
import fs from "fs";

cloudinary.config()

const uploadOnCloudinary = async (filePath) => {
    try {
        if (!filePath) return null;
        
        // up[load the file on clouinary
        const response = await cloudinary.uploader
        .upload(filePath, {resource_type: "auto"})

        // console.log("Cloudinary response: ", response);
        fs.unlinkSync(filePath)
        return response;
        
    } catch (error) {
        fs.unlinkSync(filePath); // delete the file from local storage as the upload on server operation got failed
        return null;
    }
}

export {uploadOnCloudinary};