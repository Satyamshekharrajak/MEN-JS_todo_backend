const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const encode = require("bcrypt");
const app = express();
const { z } = require("zod");
const { userModel, todoModel } = require("./db");
const JWT_SEC = "XXXXXXXXXXXX";

const port = 3001;

mongoose.connect(
  "mongodb+srv://XXuserNameXX:XXXPasswordXXX@datacluster0.t4rywey.mongodb.net/todo_app",
);

app.use(express.json());
app.use(cors({ url: "https://hoppscotch.io/" }));

app.post("/signup", async (req, res) => {
  const sterlizeData = z.object({
    name: z.string().min(3).max(10),
    email: z.string().email(),
    password: z
      .string()
      .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/),
  });
  const dataparser = sterlizeData.safeParse(req.body);
  if (!dataparser.success) {
    return res.status(401).json({
      msg: "Invalid formate",
      errors: dataparser.error,
    });
  }

  const { name, email, password } = dataparser.data;
  const hashedpass = await encode.hash(password, 5);
  try {
    await userModel.create({
      name: name,
      email: email,
      password: hashedpass,
    });
    return res.status(200).json({ msg: "Your are signup successfully..." });
  } catch {
    return res.status(500).json({ msg: "The server is not responing..." });
  }
});

app.post("/signin", async (req, res) => {
  const dataSanitizerSchema = z.object({
    email: z.string().email(),
    password: z
      .string()
      .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/),
  });
  const dataSanitizing = dataSanitizerSchema.safeParse(req.body);
  if (!dataSanitizing.success) {
    return res.status(401).json({
      msg: "Invalid Cradinsials",
    });
  }
  const { email, password } = dataSanitizing.data;

  const user = await userModel.findOne({
    email: email,
  });
  const passwordCheck = await encode.compare(password, user.password);

  if (passwordCheck) {
    return res.status(200).json({ token: jwt.sign(user.id, JWT_SEC) });
  } else {
    return res.status(401).json({ msg: "Invalid cred" });
  }
});

function tokenMiddleware(req, res, next) {
  const token = req.headers.token;
  try {
    const unpacktoken = jwt.verify(token, JWT_SEC);
    req.headers.token = unpacktoken;
    next();
  } catch {
    return res.status(401).json({
      msg: "Plese Signin Again...",
    });
  }
}
app.use(tokenMiddleware);

app.post("/todo", async (req, res) => {
  const sanitizingSchema = z.object({
    todo: z.string().max(1000),
    is_done: z.boolean(),
  });
  const dataSanitizer = sanitizingSchema.safeParse(req.body);
  if (!dataSanitizer.success) {
    return res.status(401).json({
      msg: "invalid formate",
      err: dataSanitizer.error,
    });
  }
  const { todo, is_done } = dataSanitizer.data;
  await todoModel.create({
    userId: req.headers.token,
    todo: todo,
    is_done: is_done,
  });
  return res.status(200).json({ msg: "Todo Saved..." });
});

app.get("/todo", async (req, res) => {
  const data = await todoModel.find({
    userId: req.headers.token,
  });
  console.log(data[0].id.length);
  return res.json(data);
});

app.put("/todo", async (req, res) => {
  const dataSanitizerSchema = z.object({
    editTodoId: z.string().min(24).max(24),
    todo: z.string(),
    is_done: z.boolean(),
  });
  const dataSanitizer = dataSanitizerSchema.safeParse(req.body);
  if (!dataSanitizer.success) {
    console.log(dataSanitizer.error);
    res.status(401).json({
      msg: "Can't edit the todo please try Again after sometime...",
    });
  }

  const { editTodoId, todo, is_done } = dataSanitizer.data;

  const edit = await todoModel
    .find({ _id: editTodoId })
    .updateOne({ todo: todo, is_done: is_done });
  res.json({ msg: "The todo has been updated.." });
});

app.delete("/todo", async (req, res) => {
  const dataSanitizerSchema = z.object({
    delId: z.string().max(24).min(24),
  });
  const dataSanitizing = dataSanitizerSchema.safeParse(req.body);

  if (!dataSanitizing.success) {
    console.log(dataSanitizing.error);
    return res.status(401).json({
      msg: "Can't delete the data at this moment please try again after some time...",
    });
  }
  const { delId } = dataSanitizing.data;
  const deldata = await todoModel.findByIdAndDelete({ _id: delId });
  return res.status(200).json({ msg: "Deleted Successfully..." });
});
app.listen(port, () => {
  console.log("The server is running on the port: ", port);
});
