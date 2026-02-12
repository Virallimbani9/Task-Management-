const Task = require("../models/task.model");
const logger = require("../utils/logger");

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assignedTo } = req.body;

    if (!title || !title.trim()) {
      logger.warn("Task creation failed - missing title");
      return res.status(400).json({
        success: false,
        message: "Task title is required"
      });
    }

    const taskData = {
      title: title.trim(),
      description: description?.trim(),
      status: status || "pending",
      priority: priority || "medium",
      dueDate: dueDate || null,
      createdBy: req.user.id,
      assignedTo: assignedTo || req.user.id
    };

    if (dueDate && new Date(dueDate) < new Date()) {
      logger.warn("Task creation failed - due date in past");
      return res.status(400).json({
        success: false,
        message: "Due date cannot be in the past"
      });
    }

    const task = await Task.create(taskData);

    await task.populate("assignedTo", "name email");
    await task.populate("createdBy", "name email");

    logger.info(`Task created: ${task._id}`);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });

  } catch (error) {
    logger.error({
      message: "Task creation failed",
      error: error.message,
      stack: error.stack,
      userId: req.user.id
    });
    next(error);
  }
};

exports.getTasks = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      assignedTo,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

    const [tasks, totalCount] = await Promise.all([
      Task.find(filter)
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Task.countDocuments(filter)
    ]);

    logger.info(`Tasks fetched: ${tasks.length} tasks found`);

    res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: {
        tasks,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / parseInt(limit)),
          totalItems: totalCount,
          itemsPerPage: parseInt(limit),
          hasNext: parseInt(page) < Math.ceil(totalCount / parseInt(limit)),
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    logger.error({
      message: "Fetching tasks failed",
      error: error.message,
      stack: error.stack,
      userId: req.user.id,
      query: req.query
    });

    next(error);
  }
};

exports.getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .lean();

    if (!task) {
      logger.warn(`Task not found: ${id}`);
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      data: task
    });

  } catch (error) {
    logger.error({
      message: "Fetching task failed",
      error: error.message,
      stack: error.stack,
      taskId: req.params.id,
      userId: req.user.id
    });

    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      logger.warn(`Update failed - task not found: ${id}`);
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    if (updates.dueDate && new Date(updates.dueDate) < new Date()) {
      logger.warn(`Task update failed - due date in past: ${id}`);
      return res.status(400).json({
        success: false,
        message: "Due date cannot be in the past"
      });
    }

    delete updates._id;
    delete updates.createdBy;
    delete updates.createdAt;

    const task = await Task.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    )
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    logger.info(`Task updated successfully: ${task._id}`);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task
    });

  } catch (error) {
    logger.error({
      message: "Task update failed",
      error: error.message,
      stack: error.stack,
      taskId: req.params.id,
      userId: req.user.id,
      updates: req.body
    });

    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      logger.warn(`Delete failed - task not found: ${id}`);
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    await Task.findByIdAndDelete(id);

    logger.info(`Task deleted successfully: ${id}`);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: { id }
    });

  } catch (error) {
    logger.error({
      message: "Task delete failed",
      error: error.message,
      stack: error.stack,
      taskId: req.params.id,
      userId: req.user.id
    });
    next(error);
  }
};
