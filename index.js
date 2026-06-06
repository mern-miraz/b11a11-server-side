const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const coursesRoutes = require("./routes/courses");
const enrollmentsRoutes = require("./routes/enrollments");

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://courses-teal-chi.vercel.app",
    ],
    credentials: false,
  }),
);

const uri =
  process.env.NODE_ENV === "production"
    ? `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.1jcz2bl.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
    : `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-ihgtwgg-shard-00-00.1jcz2bl.mongodb.net:27017,ac-ihgtwgg-shard-00-01.1jcz2bl.mongodb.net:27017,ac-ihgtwgg-shard-00-02.1jcz2bl.mongodb.net:27017/?ssl=true&replicaSet=atlas-jb96jr-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri);
let db = null;

async function connectDB() {
  if (db) return db;
  await client.connect();
  db = client.db("course-management");
  console.log("✅ Connected to MongoDB!");
  return db;
}

app.get("/", (req, res) => {
  res.send("CourseNest server is running ✅");
});

app.use("/auth", authRoutes);

app.use("/courses", async (req, res, next) => {
  try {
    const database = await connectDB();
    const courseCollection = database.collection("courses");
    const enrollmentCollection = database.collection("enrollments");
    return coursesRoutes(courseCollection, enrollmentCollection)(
      req,
      res,
      next,
    );
  } catch (err) {
    res.status(500).json({ message: "DB error: " + err.message });
  }
});

app.use("/enrollments", async (req, res, next) => {
  try {
    const database = await connectDB();
    const enrollmentCollection = database.collection("enrollments");
    const courseCollection = database.collection("courses");
    return enrollmentsRoutes(enrollmentCollection, courseCollection)(
      req,
      res,
      next,
    );
  } catch (err) {
    res.status(500).json({ message: "DB error: " + err.message });
  }
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

if (process.env.NODE_ENV !== "production") {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
}

module.exports = app;
