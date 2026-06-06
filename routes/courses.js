const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const verifyToken = require("../middleware/verifyToken");

module.exports = (courseCollection, enrollmentCollection) => {
  // GET all courses (with optional email filter for manage-courses)
  router.get("/", async (req, res) => {
    try {
      const { email, sort } = req.query;
      let query = {};
      if (email) query.addedByEmail = email;

      let cursor = courseCollection.find(query);

      if (sort === "latest") {
        cursor = cursor.sort({ createdAt: -1 }).limit(6);
      } else if (sort === "popular") {
        cursor = cursor.sort({ enrollCount: -1 }).limit(6);
      } else {
        cursor = cursor.sort({ createdAt: -1 });
      }

      const courses = await cursor.toArray();
      res.json(courses);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // GET single course by ID
  router.get("/:id", async (req, res) => {
    try {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }
      const course = await courseCollection.findOne({
        _id: new ObjectId(id),
      });
      if (!course) return res.status(404).json({ message: "Course not found" });
      res.json(course);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // POST add a course (private)
  router.post("/", verifyToken, async (req, res) => {
    try {
      const courseData = {
        ...req.body,
        enrollCount: 0,
        createdAt: new Date(),
      };
      const result = await courseCollection.insertOne(courseData);
      res.status(201).json(result);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // PUT update a course (private)
  router.put("/:id", verifyToken, async (req, res) => {
    try {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }
      const updateData = { ...req.body };
      delete updateData._id;
      const result = await courseCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // DELETE a course (private)
  router.delete("/:id", verifyToken, async (req, res) => {
    try {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }
      const result = await courseCollection.deleteOne({
        _id: new ObjectId(id),
      });
      // Also remove all enrollments for this course
      await enrollmentCollection.deleteMany({ courseId: id });
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  return router;
};
