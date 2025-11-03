// ***************** Imports ***************** //
const db = require("../../../config/index");
const bcrypt = require("bcrypt");
const sendOtpToEmail = require("../../../services/emailServices");
const response = require("../../../utils/responseHandler");
const generateToken = require("../../../utils/tokenGenerator");
const generateOtp = require("../../../utils/otpGenerator");

// ***************** Check Username Availability Controller ***************** //
module.exports.checkUsernameAvailability = async (req, res) => {
  const { username } = req.body;
  let user = "";
  const transaction = await db.sequelize.transaction();

  try {
    user = await db.um_user_master.findOne({
      where: { username },
      transaction,
    });
    if (user) {
      await transaction.rollback();
      return response(res, 309, false, "Username already taken!");
    } else {
      await transaction.commit();

      let resData = response(res, 200, true, "Username available!");
      console.log("RESPONSE DATA>>>", resData);
      return resData;
    }
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};

// ***************** User SignUp Controller ***************** //
module.exports.userSignup = async (req, res) => {
  const { username, firstName, lastName, email, password } = req.body;
  let user = "";
  const transaction = await db.sequelize.transaction();

  try {
    const checkUsernameExistence = await db.um_user_master.findOne({
      where: { username },
      transaction,
    });

    if (checkUsernameExistence) {
      await transaction.rollback();
      return response(res, 309, false, "Username already taken!");
    }

    let otp = await generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    if (!email) {
      await transaction.rollback();
      return response(res, 400, true, "EmailId is required!");
    }

    if (email) {
      user = await db.um_user_master.findOne({
        where: { email },
        transaction,
      });

      if (user) {
        await transaction.rollback();
        return response(res, 309, true, "EmailId already registered!");
      }

      const hashedPassword = await bcrypt.hash(password, 12); // Hashing password
      await db.um_user_master.create(
        {
          username,
          firstName,
          lastName,
          email,
          password: hashedPassword,
          otp,
          otpExpiry,
          status: false,
        },
        { transaction }
      );

      await sendOtpToEmail(email, otp); // Sending OTP
      await transaction.commit();
      return response(res, 201, true, "Otp sent successfully!");
    }
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};

// ***************** Send OTP Controller Controller ***************** //
module.exports.sendOtp = async (req, res) => {
  const { email } = req.body;
  let user = "";

  const transaction = await db.sequelize.transaction();

  try {
    let otp = await generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    user = await db.um_user_master.findOne({
      where: {
        email,
      },
      transaction,
    });

    if (!user) {
      await transaction.rollback();
      return response(res, 404, false, "User not found!");
    }

    if (email) {
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save({ transaction }); // Saving the OTP and expiry at DB
      await sendOtpToEmail(email, otp); // Sending OTP
      await transaction.commit();
      return response(res, 201, true, "OTP sent successfully");
    }
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};

// ***************** ReSend OTP Controller Controller ***************** //
module.exports.resendOtp = async (req, res) => {
  const { email } = req.body;
  let user = "";
  const transaction = await db.sequelize.transaction();

  try {
    let otp = await generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    user = await db.um_user_master.findOne({ where: { email }, transaction });

    if (!user) {
      await transaction.rollback();
      return response(res, 404, false, "User not found!");
    }

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save({ transaction }); // Saving the OTP and expiry at DB
    await sendOtpToEmail(email, otp); // Sending OTP
    await transaction.commit();
    return response(res, 201, true, "OTP sent successfully");
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, "Internal server error");
  }
};

// ***************** Verify OTP Controller ***************** //
module.exports.otpVerification = async (req, res) => {
  const { email, otp } = req.body;
  let user = "";
  const transaction = await db.sequelize.transaction();

  try {
    user = await db.um_user_master.findOne({ where: { email }, transaction }); // Get user details

    if (!user) {
      await transaction.rollback();
      return response(res, 404, false, "User not found!");
    }

    const currentDate = new Date(); // Get current Dates
    // Check If Otp Exist || Otp Not Matched || Otp Expired
    if (
      !user.otp ||
      String(user.otp) !== String(otp) ||
      currentDate > new Date(user.otpExpiry)
    ) {
      await transaction.rollback();
      return response(res, 400, false, "Invalid or expired otp!");
    }

    await db.um_user_master.update(
      {
        otp: null,
        otpExpiry: null,
        isEmailVerified: true,
        status: true,
      },
      { where: { id: user.id }, transaction }
    );

    await transaction.commit();
    return response(res, 201, true, "Signup successfully!");
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};

// ***************** Login With Password Controller ***************** //
module.exports.login = async (req, res) => {
  const { userData, password } = req.body;
  let user = "";
  let token = "";
  const transaction = await db.sequelize.transaction();

  try {
    user = await db.um_user_master.findOne({
      where: {
        [db.Sequelize.Op.or]: [{ email: userData }, { username: userData }],
        isDeleted: false,
        status: true,
      },
      transaction,
    });

    if (!user) {
      await transaction.rollback();
      return response(res, 404, false, "User not found!");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password); // Comparing password

    if (!isPasswordValid) {
      await transaction.rollback();
      return response(res, 400, false, "Invalid credentials!");
    }

    token = await generateToken(user.id); // Saving token
    res.cookie("auth_token", token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 365,
    });
    await transaction.commit();
    return response(res, 201, true, "Login successfully", { token, user });
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};

// ***************** Upload Profile Picture Controller ***************** //
module.exports.uploadProfilePicture = async (req, res) => {
  debugger;
  const transaction = await db.sequelize.transaction();

  try {
    // Check if file was uploaded
    if (!req.file) {
      await transaction.rollback();
      return response(res, 400, false, "Please select an image file!");
    }

    // Find user
    const user = await db.um_user_master.findOne({
      where: { id: req?.user.userId },
      transaction,
    });

    if (!user) {
      await transaction.rollback();
      return response(res, 404, false, "User not found!");
    }

    // Update user with profile picture path
    const profilePicturePath = req.file.path;

    await db.um_user_master.update(
      {
        profilePicture: profilePicturePath,
        // updatedAt: new Date(),
      },
      { where: { id: req?.user.userId }, transaction }
    );

    await transaction.commit();
    return response(res, 200, true, "Profile picture uploaded successfully!", {
      profilePicture: profilePicturePath,
    });
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};

// ***************** Get Profile Picture Controller ***************** //
module.exports.getProfilePicture = async (req, res) => {
  const userId = req?.user.userId;
  const transaction = await db.sequelize.transaction();

  try {
    const user = await db.um_user_master.findOne({
      where: { id: userId },
      attributes: ["profilePicture"],
      transaction,
    });

    if (!user) {
      await transaction.rollback();
      return response(res, 404, false, "User not found!");
    }

    if (!user.profilePicture) {
      await transaction.rollback();
      return response(res, 404, false, "Profile picture not found!");
    }

    await transaction.commit();
    return response(res, 200, true, "Profile picture retrieved successfully!", {
      profilePicture: user.profilePicture,
    });
  } catch (error) {
    console.error(error);
    await transaction.rollback();
    return response(res, 500, false, "Internal server error");
  }
};
