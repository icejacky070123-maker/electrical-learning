import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const output = "dist";
const files = [
  "_worker.js", "index.html", "course.html", "lesson.html", "practical.html",
  "quiz.html", "manifest.webmanifest", "sw.js", "assets/css/style.css",
  "assets/img/favicon.svg", "assets/img/icon-192.png", "assets/img/icon-512.png",
  "assets/js/app.js", "assets/js/course.js", "assets/js/data.js", "assets/js/home.js",
  "assets/js/lesson.js", "assets/js/practical.js", "assets/js/questions.js",
  "assets/js/quiz.js"
];

// A fresh output directory prevents a locked build from reusing older course files.
await mkdir(output);
await writeFile(join(output, "_routes.json"), JSON.stringify({
  version: 1,
  include: ["/*"],
  exclude: []
}));
if (process.env.PUBLISH_COURSES !== "1") {
  await writeFile(join(output, "maintenance.html"), "<!doctype html><meta charset=utf-8><title>电工学堂</title><p>站点准备中。</p>");
  await copyFile("_worker.js", join(output, "_worker.js"));
} else {
  for (const file of files) {
    const destination = join(output, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(file, destination);
  }
}
