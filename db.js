const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const ObjectId = mongoose.ObjectId;

const usr = new Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
});

const todo = new Schema({
  userId: ObjectId,
  todo: String,
  is_done: Boolean,
});

const userModel = mongoose.model("userModel", usr);
const todoModel = mongoose.model("todoModel", todo);

module.exports = {
  userModel: userModel,
  todoModel: todoModel,
};
