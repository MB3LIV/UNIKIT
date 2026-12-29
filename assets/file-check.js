/*
 * A plain script, not a module, so that it also runs on file://. There, the
 * browser blocks module scripts and every button would silently do nothing.
 */
if (location.protocol === "file:") {
  document.addEventListener("DOMContentLoaded", function () {
    var notice = document.createElement("p");
    notice.setAttribute("role", "alert");
    notice.style.cssText = "position:sticky;top:0;z-index:99;margin:0;padding:1rem;background:#9b1c1c;color:#fff;font:700 1rem/1.5 sans-serif;text-align:center";
    notice.textContent = "The buttons cannot work when this page is opened as a file. Close it, then double-click start.bat in the unikit folder.";
    document.body.prepend(notice);
  });
}
