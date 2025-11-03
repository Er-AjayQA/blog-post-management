module.exports = (sequelize, Sequelize) => {
  const um_user_master = sequelize.define(
    "UM_USER_MASTER",
    {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      role: {
        type: Sequelize.ENUM("admin", "author"),
        allowNull: false,
        defaultValue: "author",
      },
      firstName: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      lastName: {
        type: Sequelize.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("lastName", value === "" ? null : value);
        },
      },
      username: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
        validate: {
          isEmail: true,
        },
        set(value) {
          this.setDataValue("email", value === "" ? null : value);
        },
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      user_bio: {
        type: Sequelize.TEXT,
        allowNull: true,
        set(value) {
          this.setDataValue("user_bio", value === "" ? null : value);
        },
      },
      otp: {
        type: Sequelize.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("otp", value === "" ? null : value);
        },
      },
      otpExpiry: {
        type: Sequelize.DATE,
        allowNull: true,
        set(value) {
          this.setDataValue("otpExpiry", value === "" ? null : value);
        },
      },
      profilePicture: {
        type: Sequelize.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("profilePicture", value === "" ? null : value);
        },
      },
      isLoginVerified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      isEmailVerified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      lastLogin: {
        type: Sequelize.DATE,
        allowNull: true,
        set(value) {
          this.setDataValue("lastLogin", value === "" ? null : value);
        },
      },
      agreedToTerms: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      twitterLink: {
        type: Sequelize.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("twitterLink", value === "" ? null : value);
        },
      },
      facebookLink: {
        type: Sequelize.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("facebookLink", value === "" ? null : value);
        },
      },
      instagramLink: {
        type: Sequelize.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("instagramLink", value === "" ? null : value);
        },
      },
      isDeleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      freezeTableName: true,
      indexes: [
        {
          unique: true,
          fields: ["email", "username"],
        },
      ],
    }
  );
  return um_user_master;
};
