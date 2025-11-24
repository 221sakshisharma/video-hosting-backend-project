import asyncHandler from "../utils/asyncHandler.js"
import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"
import User from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import jwt from "jsonwebtoken"

const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const existingUser = await User.findById(userId)
    const accessToken = existingUser.generateAccessToken()
    const refreshToken = existingUser.generateRefreshToken()

    existingUser.refreshToken = refreshToken
    await existingUser.save({ validateBeforeSave: false })
    return { accessToken, refreshToken }
  } catch (err) {
    throw new ApiError(500, "Error generating tokens")
  }
}

const registerUser = asyncHandler(async (req, res) => {
  // get user details from frontend
  // validate the details
  // check if user already exists
  // check for images, check for avatar
  // upload them to cloudinary
  // create user object - create entry in db
  // save the details to database
  // send a response back to frontend

  const { fullName, username, email, password } = req.body

  if (
    [fullName, username, email, password].some((field) => field?.trim() === "")
  ) {
    throw new ApiError(400, "All fields are required")
  }

  const existedUser = await User.findOne({
    $or: [{ email }, { username }],
  })

  if (existedUser)
    throw new ApiError(409, "User already exists with this email or username")

  // multer saves the files in req.files
  console.log(req.files)

  if (!req.files || Object.keys(req.files).length === 0)
    throw new ApiError(400, "Avatar image is required")

  let avatarLocalPath
  if (req.files?.avatar) {
    avatarLocalPath = req.files?.avatar[0]?.path
  }

  if (!avatarLocalPath) throw new ApiError(400, "Avatar image is required")

  let coverLocalPath = null

  if (req.files?.coverImage) {
    coverLocalPath = req.files?.coverImage[0]?.path
  }

  const avatarResponse = await uploadOnCloudinary(avatarLocalPath)
  let coverImageResponse
  if (coverLocalPath) {
    coverImageResponse = await uploadOnCloudinary(coverLocalPath)
  }

  if (!avatarResponse) {
    throw new ApiError(400, "Avatar image is required")
  }

  const newUser = await User.create({
    fullName,
    email,
    username: username.toLowerCase(),
    avatar: avatarResponse.url,
    coverImage: coverImageResponse?.url || "",
    password,
  })

  const createdUser = await User.findById(newUser._id).select(
    "-password -refreshToken"
  )

  if (!createdUser) throw new ApiError(500, "User registration failed")

  res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User registered successfully"))
})

const loginUser = asyncHandler(async (req, res) => {
  // extract amail and password from req.body
  // check if email exists in db
  // compare the password
  // if password is right, send a refresh token and access token in cookies
  // else send error response
  console.log(req.body)

  const { email, password } = req.body

  if ([email, password].some((field) => field?.trim() === ""))
    throw new ApiError(400, "All fields are required")

  const existingUser = await User.findOne({ email })
  if (!existingUser) throw new ApiError(404, "User does not exist")

  const isPasswordMatched = await existingUser.isPasswordCorrect(password)
  if (!isPasswordMatched) throw new ApiError(401, "Invalid Password")

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    existingUser._id
  )

  const options = {
    httpOnly: true,
    secure: true,
  }

  const loggedInUser = await User.findById(existingUser._id).select(
    "-password -refreshToken"
  )

  res
    .status(200)
    .cookie("refreshToken", refreshToken, options)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
        },
        "User logged in successfully"
      )
    )
})

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { refreshToken: undefined },
    },
    {
      new: true,
    }
  )

  const options = {
    httpOnly: true,
    secure: true,
  }

  return res
    .status(200)
    .clearCookie("refreshToken", options)
    .clearCookie("accessToken", options)
    .json(new ApiResponse(200, null, "User logged out successfully"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized Access")
  }

  const decodedToken = jwt.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET
  )

  const user = await User.findById(decodedToken?._id)

  if (!user || user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh Token is epired, please login again")
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  )

  const options = {
    httpOnly: true,
    secure: true,
  }

  res
    .status(200)
    .cookie("refreshToken", refreshToken, options)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiResponse(
        200,
        { accessToken },
        "Access token refreshed successfully"
      )
    )
})

const changePassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body

  const user = await User.findById(req.user._id)
  if (!user)
    return res.status(404).json(new ApiResponse(404, null, "User not found"))

  user.password = newPassword
  await user.save()

  res
    .status(200)
    .json(new ApiResponse(200, null, "Password Changed Successfully"))
})

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiRespons(200, req.user, "User Fetched Successfully")
  )
})

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changePassword,
  getCurrentUser,
}
