const mongoose = require("mongoose");

const SEOUL_TZ = "Asia/Seoul";

/** @param {Date | string | null | undefined} value */
function formatKoreaDateTime(value) {
  if (value == null) return value;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const wall = d.toLocaleString("sv-SE", { timeZone: SEOUL_TZ });
  const [ymd, hms] = wall.split(" ");
  if (!hms) return `${ymd}T00:00:00+09:00`;
  return `${ymd}T${hms}+09:00`;
}

function koreaTimestampTransform(_doc, ret) {
  if (ret.createdAt != null) ret.createdAt = formatKoreaDateTime(ret.createdAt);
  if (ret.updatedAt != null) ret.updatedAt = formatKoreaDateTime(ret.updatedAt);
  if (ret.dueDate != null) ret.dueDate = formatKoreaDateTime(ret.dueDate);
  return ret;
}

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "제목은 필수입니다."],
      trim: true,
      maxlength: [500, "제목은 500자 이하여야 합니다."],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, "설명은 5000자 이하여야 합니다."],
      default: "",
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: {
        values: ["상", "중", "하"],
        message: "난이도(priority)는 상, 중, 하 중 하나여야 합니다.",
      },
      default: "중",
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "todos",
    toJSON: { transform: koreaTimestampTransform },
    toObject: { transform: koreaTimestampTransform },
  }
);

todoSchema.index({ completed: 1, createdAt: -1 });
todoSchema.index({ order: 1 });

module.exports = todoSchema;
