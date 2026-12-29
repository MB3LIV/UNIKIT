/**
 * Behaviour shared by the two department demos. It shows how a page works with
 * UniKit: listen for a component's event, then call another component.
 */
import "../unikit.js";

/* Research and People have no section on this page: open their dialogs. */
document.querySelector("uni-nav").addEventListener("nav-select", (event) => {
  const target = document.querySelector(event.detail.href);
  // On a small screen the menu closes once something is chosen.
  event.currentTarget.removeAttribute("open");
  if (target?.localName !== "uni-modal") return;
  event.preventDefault();
  target.show();
});

/* A course card opens a dialog, filled from the same JSON as the full table. */
const courseDialog = document.querySelector("#course-details");
const coursesUrl = document.body.dataset.courses;
let coursesRequest;

/** Downloads the course file once, or again if the last attempt failed. */
function loadCourses() {
  coursesRequest ??= fetch(coursesUrl).then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  });
  coursesRequest.catch(() => (coursesRequest = undefined));
  return coursesRequest;
}

document.querySelector(".demo-cards").addEventListener("course-select", async (event) => {
  const { code, title } = event.detail;
  const fields = courseDialog.querySelectorAll("[data-field]");
  courseDialog.setAttribute("heading", `${code}: ${title}`);
  courseDialog.querySelector("uni-tabs").selected = 0;
  fields.forEach((field) => (field.textContent = "Loading…"));
  courseDialog.show();

  let details = {};
  try {
    details = (await loadCourses()).details[code] ?? {};
  } catch {
    // Keep the empty object, so the message below appears instead.
  }
  fields.forEach((field) => {
    field.textContent = details[field.dataset.field] ?? "Details are not available right now.";
  });
});
