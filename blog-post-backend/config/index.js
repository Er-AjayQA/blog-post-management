// ********* Imports ********* //
const dbConfig = require("./db.config");
const Sequelize = require("sequelize");

// ********* DB Config ********* //
const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  pool: {
    max: dbConfig.pool.max,
    min: dbConfig.pool.min,
    acquire: dbConfig.pool.acquire,
    idle: dbConfig.pool.idle,
  },
});

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// ********* Models & Relations ********* //
db.um_user_master = require("../api/userManagement/model/user.model")(
  sequelize,
  Sequelize
);

// ********* Exports ********* //
module.exports = db;
