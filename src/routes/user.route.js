import { Router } from "express";
import { registerUser, loginUser, logoutUser, refreshAccessToken, changePassword, getCurrentUser } from "../controllers/user.controller.js";
import verifyJWT from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/register")
    .post(
        // it becomes responsible for parsing multipart form data.
        // it adds the parsed files to req.files object
        upload.fields([
            {
                name: 'avatar',
                maxCount: 1
            },
            {
                name: "coverImage",
                maxCount: 1
            }
        ]),
        registerUser
        );

router.route("/login").post(loginUser)

// SECURED routes

router.route("/logout").post(verifyJWT, logoutUser)

router.route("/refreshAccessToken").post(refreshAccessToken)

router.route("/changePassword").post(verifyJWT, changePassword)

router.route("/profile").get(verifyJWT, getCurrentUser)

export default router;