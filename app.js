/* Agent Engineering Course — Shared JavaScript
 * Dependency-free, progressive enhancement, safe localStorage access.
 */

(function () {
  "use strict";

  var KEYS = {
    theme: "aec-theme",
    checks: "aec-checks",
    completed: "aec-completed",
    lastLesson: "aec-last-lesson",
    assessment: "aec-assessment"
  };

  var COURSE_LESSONS = [
    { id: "b1", code: "B1", level: "beginner", title: "Meet the Approach: Agents, Verification, and Taste", path: "lessons/beginner-01.html" },
    { id: "b2", code: "B2", level: "beginner", title: "Align Intent First: Restate in Your Own Words", path: "lessons/beginner-02.html" },
    { id: "b3", code: "B3", level: "beginner", title: "Verification Is the Entrypoint", path: "lessons/beginner-03.html" },
    { id: "b4", code: "B4", level: "beginner", title: "Empirical Proof: Evidence Over \"It Works\"", path: "lessons/beginner-04.html" },
    { id: "i1", code: "I1", level: "intermediate", title: "Delusional Prompts + Hard Verification", path: "lessons/intermediate-01.html" },
    { id: "i2", code: "I2", level: "intermediate", title: "Vocabulary Is Capability & /reframe", path: "lessons/intermediate-02.html" },
    { id: "i3", code: "I3", level: "intermediate", title: "The Three Elemental Skills (Overview)", path: "lessons/intermediate-03.html" },
    { id: "i4", code: "I4", level: "intermediate", title: "In Depth: /design-principles", path: "lessons/intermediate-04.html" },
    { id: "i5", code: "I5", level: "intermediate", title: "In Depth: /project-goals", path: "lessons/intermediate-05.html" },
    { id: "i6", code: "I6", level: "intermediate", title: "In Depth: /empirical-research", path: "lessons/intermediate-06.html" },
    { id: "a1", code: "A1", level: "advanced", title: "Inverse Pyramid of Trust & Shift Left", path: "lessons/advanced-01.html" },
    { id: "a2", code: "A2", level: "advanced", title: "Growing Constraints: The /correct Ladder", path: "lessons/advanced-02.html" },
    { id: "a3", code: "A3", level: "advanced", title: "No Comments, No Prose & Quick Fixes", path: "lessons/advanced-03.html" },
    { id: "e1", code: "E1", level: "expert", title: "Layered Checks: Determinism First", path: "lessons/expert-01.html" },
    { id: "e2", code: "E2", level: "expert", title: "Evals, Combining the 3 Skills & Capstone", path: "lessons/expert-02.html" }
  ];

  var LEVEL_NEXT = {
    beginner: { label: "Intermediate: I1 — Delusional Prompts", href: "lessons/intermediate-01.html" },
    intermediate: { label: "Advanced: A1 — Inverse Pyramid & Shift Left", href: "lessons/advanced-01.html" },
    advanced: { label: "Expert: E1 — Layered Checks", href: "lessons/expert-01.html" },
    expert: { label: "Sources & Further Reading", href: "sources.html" }
  };

  function readStorage(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function readRawStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function writeRawStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      // Ignore storage errors (private mode, disabled storage, etc.)
    }
  }

  function announce(message) {
    var region = document.getElementById("live-announcer");
    if (!region) return;
    region.textContent = "";
    window.setTimeout(function () {
      region.textContent = message;
    }, 30);
  }

  /* ----------------------------------------
   * Theme Toggle (light / dark + system)
   * ---------------------------------------- */
  function getActiveTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function updateThemeButton(btn) {
    if (!btn) return;
    var active = getActiveTheme();
    var isDark = active === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    btn.textContent = isDark ? "Light mode" : "Dark mode";
  }

  function initThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var stored = readRawStorage(KEYS.theme);
    if (stored === "dark" || stored === "light") {
      document.documentElement.setAttribute("data-theme", stored);
    }
    updateThemeButton(btn);

    btn.addEventListener("click", function () {
      var next = getActiveTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      writeRawStorage(KEYS.theme, next);
      updateThemeButton(btn);
      announce("Switched to " + next + " mode.");
    });

    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () {
        if (!readRawStorage(KEYS.theme)) {
          updateThemeButton(btn);
        }
      };
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", onChange);
      }
    }
  }

  /* ----------------------------------------
   * Copy Buttons with Clipboard Fallback
   * ---------------------------------------- */
  function fallbackCopyText(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function markCopied(btn, label) {
    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = btn.textContent.trim();
    }
    btn.textContent = "Copied";
    btn.setAttribute("data-copied", "true");
    announce("Copied " + label + " to clipboard.");
    if (btn._copyTimer) {
      window.clearTimeout(btn._copyTimer);
    }
    btn._copyTimer = window.setTimeout(function () {
      btn.textContent = btn.dataset.originalLabel;
      btn.removeAttribute("data-copied");
    }, 2000);
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll(".copy-btn");
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-copy-target");
        var targetEl = targetId ? document.getElementById(targetId) : null;
        if (!targetEl) {
          var block = btn.closest(".template-block");
          targetEl = block ? block.querySelector("code") : null;
        }
        if (!targetEl) return;

        var text = targetEl.textContent.trim();
        var blockWrap = btn.closest(".template-block");
        var titleEl = blockWrap ? blockWrap.querySelector(".template-title") : null;
        var label = titleEl ? titleEl.textContent.trim() : "template";

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(
            function () {
              markCopied(btn, label);
            },
            function () {
              if (fallbackCopyText(text)) {
                markCopied(btn, label);
              } else {
                announce("Copy failed. Please select and copy the text manually.");
              }
            }
          );
        } else {
          if (fallbackCopyText(text)) {
            markCopied(btn, label);
          } else {
            announce("Copy failed. Please select and copy the text manually.");
          }
        }
      });
    });
  }

  /* ----------------------------------------
   * Lesson Checklists & Completion
   * ---------------------------------------- */
  function initLessonPage() {
    var main = document.querySelector("main[data-lesson-id]");
    if (!main) return;

    var lessonId = main.getAttribute("data-lesson-id");
    writeRawStorage(KEYS.lastLesson, lessonId);

    var checks = readStorage(KEYS.checks, {});
    var completed = readStorage(KEYS.completed, {});
    var checkboxes = main.querySelectorAll('input[type="checkbox"][data-check-id]');
    var statusEl = document.getElementById("checklist-status");
    var completeBtn = document.getElementById("toggle-lesson-complete");

    function updateCompleteButton() {
      if (!completeBtn) return;
      var done = Boolean(completed[lessonId]);
      completeBtn.setAttribute("aria-pressed", String(done));
      completeBtn.textContent = done ? "Completed — undo" : "Mark lesson complete";
      if (done) {
        completeBtn.classList.remove("btn-primary");
      } else {
        completeBtn.classList.add("btn-primary");
      }
    }

    function updateChecklistStatus() {
      var total = checkboxes.length;
      var checkedCount = 0;
      checkboxes.forEach(function (box) {
        if (box.checked) checkedCount += 1;
      });
      if (statusEl) {
        statusEl.textContent = checkedCount + " of " + total + " completed";
      }
      return { checkedCount: checkedCount, total: total };
    }

    checkboxes.forEach(function (box) {
      var id = box.getAttribute("data-check-id");
      if (checks[id]) {
        box.checked = true;
      }
      box.addEventListener("change", function () {
        checks[id] = box.checked;
        writeStorage(KEYS.checks, checks);
        var counts = updateChecklistStatus();
        if (counts.total > 0 && counts.checkedCount === counts.total) {
          completed[lessonId] = true;
          writeStorage(KEYS.completed, completed);
          updateCompleteButton();
          announce("All checklist items completed. Lesson marked complete.");
        }
      });
    });

    if (completeBtn) {
      completeBtn.addEventListener("click", function () {
        if (completed[lessonId]) {
          delete completed[lessonId];
          announce("Lesson marked incomplete.");
        } else {
          completed[lessonId] = true;
          announce("Lesson marked complete.");
        }
        writeStorage(KEYS.completed, completed);
        updateCompleteButton();
      });
    }

    updateChecklistStatus();
    updateCompleteButton();
  }

  /* ----------------------------------------
   * Home Page Progress & Continue Link
   * ---------------------------------------- */
  function initHomeProgress() {
    var progressSection = document.getElementById("course-progress");
    if (!progressSection) return;

    var completed = readStorage(KEYS.completed, {});
    var lastLessonId = readRawStorage(KEYS.lastLesson);
    var total = COURSE_LESSONS.length;
    var doneCount = 0;

    var byLevel = {
      beginner: { done: 0, total: 0 },
      intermediate: { done: 0, total: 0 },
      advanced: { done: 0, total: 0 },
      expert: { done: 0, total: 0 }
    };

    var firstUncompleted = null;

    COURSE_LESSONS.forEach(function (lesson) {
      byLevel[lesson.level].total += 1;
      var isDone = Boolean(completed[lesson.id]);
      if (isDone) {
        doneCount += 1;
        byLevel[lesson.level].done += 1;
      } else if (!firstUncompleted) {
        firstUncompleted = lesson;
      }

      var card = document.querySelector('.lesson-card[data-lesson-id="' + lesson.id + '"]');
      if (card) {
        var badge = card.querySelector(".card-complete-badge");
        if (isDone) {
          card.classList.add("is-complete");
          if (badge) badge.hidden = false;
        } else {
          card.classList.remove("is-complete");
          if (badge) badge.hidden = true;
        }
      }
    });

    var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    var countEl = document.getElementById("progress-count");
    var barEl = document.getElementById("progress-bar");
    var trackEl = document.getElementById("progress-track");

    if (countEl) {
      countEl.textContent = doneCount + " of " + total + " lessons completed (" + pct + "%)";
    }
    if (barEl) {
      barEl.style.width = pct + "%";
    }
    if (trackEl) {
      trackEl.setAttribute("aria-valuenow", String(pct));
    }

    ["beginner", "intermediate", "advanced", "expert"].forEach(function (lvl) {
      var stat = document.getElementById("stat-" + lvl);
      if (stat) {
        stat.textContent = byLevel[lvl].done + "/" + byLevel[lvl].total;
      }
    });

    var cta = document.getElementById("continue-cta");
    var note = document.getElementById("continue-note");
    if (cta) {
      var lastObj = COURSE_LESSONS.find(function (l) {
        return l.id === lastLessonId;
      });
      if (doneCount === total) {
        cta.setAttribute("href", "assessment.html");
        cta.textContent = "Take the Self-Assessment";
        if (note) note.textContent = "You completed all 15 lessons. Test your mastery next.";
      } else if (lastObj && !completed[lastObj.id]) {
        cta.setAttribute("href", lastObj.path);
        cta.textContent = "Continue " + lastObj.code + ": " + lastObj.title;
        if (note) note.textContent = "Pick up where you left off.";
      } else if (firstUncompleted && doneCount > 0) {
        cta.setAttribute("href", firstUncompleted.path);
        cta.textContent = "Continue to " + firstUncompleted.code + ": " + firstUncompleted.title;
        if (note) note.textContent = "Next uncompleted lesson in order.";
      } else {
        cta.setAttribute("href", COURSE_LESSONS[0].path);
        cta.textContent = "Start Lesson B1";
        if (note) note.textContent = "Progress is saved privately in this browser.";
      }
    }
  }

  /* ----------------------------------------
   * Glossary Filter
   * ---------------------------------------- */
  function initGlossaryFilter() {
    var input = document.getElementById("glossary-filter");
    if (!input) return;
    var entries = document.querySelectorAll(".glossary-entry");
    var countEl = document.getElementById("glossary-count");

    function applyFilter() {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      entries.forEach(function (entry) {
        var text = entry.textContent.toLowerCase();
        var match = !q || text.indexOf(q) !== -1;
        entry.hidden = !match;
        if (match) shown += 1;
      });
      if (countEl) {
        countEl.textContent = "Showing " + shown + " of " + entries.length + " terms";
      }
    }

    input.addEventListener("input", applyFilter);
    applyFilter();
  }

  /* ----------------------------------------
   * Self-Assessment (all 4 levels)
   * ---------------------------------------- */
  function initAssessment() {
    var form = document.getElementById("assessment-form");
    if (!form) return;

    var state = readStorage(KEYS.assessment, { answers: {}, submitted: false });
    if (!state || typeof state !== "object") {
      state = { answers: {}, submitted: false };
    }
    if (!state.answers || typeof state.answers !== "object") {
      state.answers = {};
    }

    var questions = form.querySelectorAll("fieldset[data-question-id]");
    var summaryBox = document.getElementById("assessment-summary");
    var overallEl = document.getElementById("assessment-overall");
    var scoreGrid = document.getElementById("assessment-score-grid");
    var gradeBtn = document.getElementById("grade-assessment");
    var resetBtn = document.getElementById("reset-assessment");

    // Restore saved radio selections
    questions.forEach(function (q) {
      var qId = q.getAttribute("data-question-id");
      var saved = state.answers[qId];
      if (saved) {
        var radio = q.querySelector('input[type="radio"][value="' + saved + '"]');
        if (radio) radio.checked = true;
      }

      q.querySelectorAll('input[type="radio"]').forEach(function (radio) {
        radio.addEventListener("change", function () {
          state.answers[qId] = radio.value;
          writeStorage(KEYS.assessment, state);
        });
      });
    });

    function renderResults() {
      var totalScore = 0;
      var totalQuestions = questions.length;
      var levels = {
        beginner: { label: "Beginner", score: 0, total: 0, firstMissed: null },
        intermediate: { label: "Intermediate", score: 0, total: 0, firstMissed: null },
        advanced: { label: "Advanced", score: 0, total: 0, firstMissed: null },
        expert: { label: "Expert", score: 0, total: 0, firstMissed: null }
      };

      questions.forEach(function (q) {
        var qId = q.getAttribute("data-question-id");
        var level = q.getAttribute("data-level");
        var correct = q.getAttribute("data-correct");
        var explanation = q.getAttribute("data-explanation") || "";
        var lessonHref = q.getAttribute("data-lesson-href") || "";
        var lessonLabel = q.getAttribute("data-lesson-label") || "";
        var feedbackEl = q.querySelector(".question-feedback");
        var chosen = state.answers[qId] || "";

        if (levels[level]) levels[level].total += 1;

        var isCorrect = chosen === correct;
        if (isCorrect) {
          totalScore += 1;
          if (levels[level]) levels[level].score += 1;
        } else if (levels[level] && !levels[level].firstMissed) {
          levels[level].firstMissed = { href: lessonHref, label: lessonLabel };
        }

        if (feedbackEl) {
          feedbackEl.hidden = false;
          feedbackEl.classList.remove("is-correct", "is-incorrect");
          feedbackEl.classList.add(isCorrect ? "is-correct" : "is-incorrect");

          feedbackEl.textContent = "";
          var prefix = document.createElement("strong");
          prefix.textContent = isCorrect
            ? "Correct. "
            : chosen
              ? "Not quite. "
              : "Unanswered. ";
          feedbackEl.appendChild(prefix);

          var expText = document.createTextNode(explanation + " ");
          feedbackEl.appendChild(expText);

          if (!isCorrect && lessonHref) {
            var reviewLink = document.createElement("a");
            reviewLink.setAttribute("href", lessonHref);
            reviewLink.textContent = "Review " + lessonLabel;
            feedbackEl.appendChild(reviewLink);
          }
        }
      });

      if (overallEl) {
        overallEl.textContent = "Overall score: " + totalScore + " / " + totalQuestions;
      }

      if (scoreGrid) {
        scoreGrid.textContent = "";
        ["beginner", "intermediate", "advanced", "expert"].forEach(function (lvlKey) {
          var lvl = levels[lvlKey];
          var box = document.createElement("div");
          box.className = "score-box";

          var title = document.createElement("div");
          title.className = "small muted";
          title.textContent = lvl.label;
          box.appendChild(title);

          var val = document.createElement("div");
          val.className = "score-value";
          val.textContent = lvl.score + " / " + lvl.total;
          box.appendChild(val);

          var verdict = document.createElement("div");
          verdict.className = "small";
          verdict.textContent =
            lvl.score >= 3 ? "Ready to move ahead." : "Review suggested.";
          box.appendChild(verdict);

          var nextWrap = document.createElement("div");
          nextWrap.className = "small";
          nextWrap.style.marginTop = "0.35rem";
          var link = document.createElement("a");
          if (lvl.firstMissed && lvl.score < 4) {
            link.setAttribute("href", lvl.firstMissed.href);
            link.textContent = "Next: " + lvl.firstMissed.label;
          } else {
            link.setAttribute("href", LEVEL_NEXT[lvlKey].href);
            link.textContent = "Next: " + LEVEL_NEXT[lvlKey].label;
          }
          nextWrap.appendChild(link);
          box.appendChild(nextWrap);

          scoreGrid.appendChild(box);
        });
      }

      if (summaryBox) {
        summaryBox.hidden = false;
      }

      return { totalScore: totalScore, totalQuestions: totalQuestions };
    }

    if (gradeBtn) {
      gradeBtn.addEventListener("click", function () {
        state.submitted = true;
        writeStorage(KEYS.assessment, state);
        var res = renderResults();
        announce(
          "Assessment scored: " +
            res.totalScore +
            " out of " +
            res.totalQuestions +
            ". Review suggested lessons below."
        );
        if (summaryBox && typeof summaryBox.scrollIntoView === "function") {
          summaryBox.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state = { answers: {}, submitted: false };
        removeStorage(KEYS.assessment);
        form.reset();
        questions.forEach(function (q) {
          var fb = q.querySelector(".question-feedback");
          if (fb) {
            fb.hidden = true;
            fb.textContent = "";
          }
        });
        if (summaryBox) summaryBox.hidden = true;
        announce("All assessment answers cleared.");
      });
    }

    if (state.submitted) {
      renderResults();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initCopyButtons();
    initLessonPage();
    initHomeProgress();
    initGlossaryFilter();
    initAssessment();
  });
})();
