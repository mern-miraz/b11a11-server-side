const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const verifyToken = require("../middleware/verifyToken");

module.exports = (enrollmentCollection, courseCollection) => {
  // GET enrollments (by email or by courseId)
  router.get("/", verifyToken, async (req, res) => {
    try {
      const { email, courseId } = req.query;
      let query = {};
      if (email) query.email = email;
      if (courseId) query.courseId = courseId;
      const enrollments = await enrollmentCollection.find(query).toArray();
      res.json(enrollments);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // GET enrolled courses with full course details for a user
  router.get("/my-courses", verifyToken, async (req, res) => {
    try {
      const { email } = req.query;
      if (!email) return res.status(400).json({ message: "Email required" });

      const enrollments = await enrollmentCollection
        .find({ email })
        .toArray();

      const courseIds = enrollments.map((e) => {
        try {
          return new ObjectId(e.courseId);
        } catch {
          return null;
        }
      }).filter(Boolean);

      const courses = await courseCollection
        .find({ _id: { $in: courseIds } })
        .toArray();

      // Merge enrollment _id into course for removal reference
      const result = courses.map((course) => {
        const enrollment = enrollments.find(
          (e) => e.courseId === course._id.toString()
        );
        return { ...course, enrollmentId: enrollment?._id };
      });

      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // POST enroll in a course (private)
  router.post("/", verifyToken, async (req, res) => {
    try {
      const { email, courseId } = req.body;
      if (!email || !courseId) {
        return res.status(400).json({ message: "Email and courseId required" });
      }

      // Check if already enrolled
      const existing = await enrollmentCollection.findOne({ email, courseId });
      if (existing) {
        // Toggle: remove enrollment
        await enrollmentCollection.deleteOne({ email, courseId });
        // Decrement enrollCount
        if (ObjectId.isValid(courseId)) {
          await courseCollection.updateOne(
            { _id: new ObjectId(courseId) },
            { $inc: { enrollCount: -1 } }
          );
        }
        return res.json({ message: "Enrollment removed", action: "removed" });
      }

      // Check max 3 courses per user
      const userEnrollments = await enrollmentCollection.countDocuments({
        email,
      });
      if (userEnrollments >= 3) {
        return res
          .status(400)
          .json({ message: "You can enroll in a maximum of 3 courses." });
      }

      // Check seat availability
      if (ObjectId.isValid(courseId)) {
        const course = await courseCollection.findOne({
          _id: new ObjectId(courseId),
        });
        if (course && course.seats !== undefined) {
          if (course.enrollCount >= course.seats) {
            return res.status(400).json({ message: "No seats available." });
          }
        }
      }

      // Enroll
      const enrollData = {
        email,
        courseId,
        enrolledAt: new Date(),
      };
      const result = await enrollmentCollection.insertOne(enrollData);

      // Increment enrollCount
      if (ObjectId.isValid(courseId)) {
        await courseCollection.updateOne(
          { _id: new ObjectId(courseId) },
          { $inc: { enrollCount: 1 } }
        );
      }

      res.status(201).json({ ...result, action: "enrolled" });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  // DELETE remove enrollment (private)
  router.delete("/:id", verifyToken, async (req, res) => {
    try {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid enrollment ID" });
      }
      const enrollment = await enrollmentCollection.findOne({
        _id: new ObjectId(id),
      });
      if (!enrollment) {
        return res.status(404).json({ message: "Enrollment not found" });
      }
      await enrollmentCollection.deleteOne({ _id: new ObjectId(id) });
      // Decrement enrollCount
      if (ObjectId.isValid(enrollment.courseId)) {
        await courseCollection.updateOne(
          { _id: new ObjectId(enrollment.courseId) },
          { $inc: { enrollCount: -1 } }
        );
      }
      res.json({ message: "Enrollment removed" });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });

  return router;
};
