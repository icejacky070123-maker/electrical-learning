import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

const output = "dist";
const files = [
  "index.html", "course.html", "lesson.html", "practical.html",
  "quiz.html", "manifest.webmanifest", "sw.js", "assets/css/style.css",
  "assets/img/favicon.svg", "assets/img/icon-192.png", "assets/img/icon-512.png",
  "assets/js/app.js", "assets/js/course.js", "assets/js/data.js", "assets/js/home.js",
  "assets/js/lesson.js", "assets/js/practical.js", "assets/js/questions.js",
  "assets/js/quiz.js"
];

// Start with an empty output directory so only listed files can be published.
await mkdir(output);
for (const file of files) {
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(file, destination);
}
