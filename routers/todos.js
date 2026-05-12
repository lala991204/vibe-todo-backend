const express = require("express");
const Todo = require("../models/Todo");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ order: 1, createdAt: -1 });
    res.json(todos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "할 일 목록을 불러오지 못했습니다." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: "할 일을 찾을 수 없습니다." });
    }
    res.json(todo);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "잘못된 할 일 ID입니다." });
    }
    console.error(error);
    res.status(500).json({ message: "할 일을 불러오지 못했습니다." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { title, description, completed, dueDate, priority, order } =
      req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (completed !== undefined) updates.completed = completed;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (priority !== undefined) updates.priority = priority;
    if (order !== undefined) updates.order = order;

    const todo = await Todo.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({ message: "할 일을 찾을 수 없습니다." });
    }

    res.json(todo);
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([key, err]) => [key, err.message])
      );
      return res.status(400).json({ message: "유효성 검사 실패", errors });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ message: "잘못된 할 일 ID입니다." });
    }
    console.error(error);
    res.status(500).json({ message: "할 일을 수정하지 못했습니다." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: "할 일을 찾을 수 없습니다." });
    }
    res.json(todo);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "잘못된 할 일 ID입니다." });
    }
    console.error(error);
    res.status(500).json({ message: "할 일을 삭제하지 못했습니다." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, description, completed, dueDate, priority, order } =
      req.body;

    const todo = await Todo.create({
      title,
      description,
      completed,
      dueDate,
      priority,
      order,
    });

    res.status(201).json(todo);
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([key, err]) => [key, err.message])
      );
      return res.status(400).json({ message: "유효성 검사 실패", errors });
    }
    console.error(error);
    res.status(500).json({ message: "할 일을 저장하지 못했습니다." });
  }
});

module.exports = router;
