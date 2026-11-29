// ==========================================
// STUDENT NAVIGATOR - MAIN JAVASCRIPT
// ==========================================

// Page titles
const titles = {
    dashboard: "Overview",
    assistant: "AI Study Assistant",
    career: "Career Navigator",
    abroad: "Study Abroad",
    ielts: "English Practice",
    goals: "My Goals",
    profile: "My Profile"
};

// ==========================================
// NAVIGATION
// ==========================================

function navigate(id) {
    document.querySelectorAll(".page").forEach(p =>
        p.classList.toggle("active", p.id === id)
    );

    document.querySelectorAll(".nav button").forEach(b =>
        b.classList.toggle("active", b.dataset.page === id)
    );

    const crumb = document.getElementById("crumb");
    if (crumb) crumb.textContent = titles[id] || id;

    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.classList.remove("open");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav button[data-page]").forEach(b =>
    b.addEventListener("click", () => navigate(b.dataset.page))
);

function toggleMenu() {
    document.getElementById("sidebar").classList.toggle("open");
}

// ==========================================
// AI STUDY ASSISTANT - GEMINI API
// ==========================================

function setTopic(t) {
    document.getElementById("studyTopic").value = t;
    navigate("assistant");
}

async function makeStudyPlan() {
    const topic = document.getElementById("studyTopic").value.trim();
    const level = document.getElementById("studyLevel").value;
    const result = document.getElementById("studyResult");

    if (!topic) {
        alert("Enter a topic first.");
        return;
    }

    result.innerHTML = "<div class='resultbox'>Generating your AI study plan... Please wait.</div>";

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/study-plan",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    topic: topic,
                    level: level
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI request failed.");
        }

        result.innerHTML = `
            <div class="resultbox">
                <b>AI Study Plan: ${escapeHTML(topic)}</b>
                <p class="muted">Your level: ${escapeHTML(level)}</p>
                <div style="white-space: pre-wrap; line-height: 1.7;">
                    ${escapeHTML(data.plan || "No study plan was returned.")}
                </div>
                <small class="muted">Generated using Gemini AI.</small>
            </div>
        `;

    } catch (error) {
        result.innerHTML = `
            <div class="resultbox">
                <b>Unable to generate study plan</b>
                <p>${escapeHTML(error.message)}</p>
                <small>Make sure your Flask backend is running on port 5000.</small>
            </div>
        `;
        console.error("Study plan error:", error);
    }
}

// ==========================================
// CAREER NAVIGATOR
// ==========================================

function careerPick(btn, name) {
    document.querySelectorAll("#careerChoices button")
        .forEach(b => b.classList.remove("selected"));

    btn.classList.add("selected");

    const data = {
        "AI & Machine Learning": [
            "Build programming foundations, then learn Python and basic statistics.",
            "Explore data handling and introductory machine-learning concepts.",
            "Create a small project using a public dataset."
        ],

        "Software Development": [
            "Strengthen one programming language and core data structures.",
            "Learn Git, debugging, testing and basic software design.",
            "Build and document a small application."
        ],

        "Data & Analytics": [
            "Practise spreadsheets, SQL and data cleaning.",
            "Learn descriptive statistics and data visualization.",
            "Analyse a small public dataset and explain your findings."
        ],

        "Cybersecurity": [
            "Learn networking, operating-system and programming fundamentals.",
            "Study security principles in legal practice labs only.",
            "Document a defensive security learning project."
        ],

        "UI/UX & Product": [
            "Study user research, accessibility and interaction design.",
            "Practise wireframing and prototyping.",
            "Build a small case study explaining design decisions."
        ]
    }[name];

    if (!data) return;

    document.getElementById("careerResult").innerHTML = `
        <b>${escapeHTML(name)} — exploration path</b>
        <ol>
            ${data.map(x => `<li>${escapeHTML(x)}</li>`).join("")}
        </ol>
    `;
}

// ==========================================
// STUDY ABROAD GUIDE
// ==========================================

function abroadPlan() {
    const country = document.getElementById("country").value;
    const level = document.getElementById("studyType").value;
    const subject = document.getElementById("subject").value || "your subject of interest";

    document.getElementById("abroadResult").innerHTML = `
        <div class="resultbox">
            <b>Research plan: ${escapeHTML(country)} · ${escapeHTML(level)}</b>
            <p class="muted">Area: ${escapeHTML(subject)}</p>
            <ol>
                <li>List universities offering relevant programmes.</li>
                <li>Check official academic entry requirements.</li>
                <li>Compare tuition, living costs and verified funding options.</li>
                <li>Check official English-language requirements.</li>
                <li>Review the destination's official student visa information.</li>
                <li>Record deadlines and required documents.</li>
            </ol>
            <small class="muted">
                This is a general checklist, not an admissions or visa assessment.
            </small>
        </div>
    `;
}

// ==========================================
// ENGLISH PRACTICE
// ==========================================

function vocab(btn, ok) {
    document.querySelectorAll("#vocabChoices button")
        .forEach(b => b.classList.remove("selected"));

    btn.classList.add("selected");

    document.getElementById("vocabFeedback").textContent =
        ok
            ? "Correct. Concise means brief and clear."
            : "Not quite. Try the option that means brief and clear.";
}

function countWords() {
    const text = document.getElementById("writing").value.trim();
    const count = text ? text.split(/\s+/).length : 0;

    document.getElementById("wordCount").textContent =
        `Your response contains ${count} words. Try writing 3–5 complete sentences.`;
}

// ==========================================
// GOALS - LOCAL STORAGE
// ==========================================

function saveGoals() {
    const goals = [
        ...document.querySelectorAll("#goalList .task")
    ].map(el => ({
        text: el.querySelector("span").textContent,
        done: el.querySelector("input").checked
    }));

    localStorage.setItem(
        "studentNavigatorGoals",
        JSON.stringify(goals)
    );
}

function renderGoal(text, done = false) {
    const element = document.createElement("label");
    element.className = "task";

    if (done) {
        element.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = done;

    checkbox.addEventListener("change", () =>
        updateTasks(checkbox)
    );

    const span = document.createElement("span");
    span.textContent = text;

    element.append(checkbox, span);

    document.getElementById("goalList").append(element);
}

function addGoal() {
    const input = document.getElementById("goalInput");
    const value = input.value.trim();

    if (!value) {
        alert("Enter a goal first.");
        return;
    }

    renderGoal(value);
    input.value = "";

    updateStats();
}

function updateTasks(checkbox) {
    checkbox.parentElement.classList.toggle(
        "done",
        checkbox.checked
    );

    updateStats();
}

function updateStats() {
    const all = [
        ...document.querySelectorAll("#goalList input")
    ];

    document.getElementById("taskCount").textContent =
        all.filter(x => x.checked).length;

    document.getElementById("goalCount").textContent =
        Math.max(3, all.length);

    saveGoals();
}

function loadGoals() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("studentNavigatorGoals") || "[]"
        );

        saved.forEach(goal => {
            if (goal && typeof goal.text === "string") {
                renderGoal(goal.text, Boolean(goal.done));
            }
        });

    } catch (error) {
        console.error("Could not load saved goals:", error);
    }

    updateStats();
}

// ==========================================
// SECURITY HELPER
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

// ==========================================
// BACKEND CONNECTION CHECK
// ==========================================

async function checkBackendConnection() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/health"
        );

        if (!response.ok) {
            throw new Error("Backend request failed");
        }

        const data = await response.json();

        console.log("Backend connected:", data.message);

    } catch (error) {
        console.error("Backend connection failed:", error);
    }
}

// ==========================================
// PROFILE EDITOR - LOCAL STORAGE
// ==========================================

const defaultProfile = {
    name: "Raian Adib",
    email: "",
    university: "East West University",
    department: "Computer Science & Engineering",
    level: "Beginner",
    interests: "Artificial Intelligence, Software Development, English",
    focus: "Building practical projects and strengthening CSE fundamentals"
};

let originalProfile = {};

function getProfile() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("studentNavigatorProfile") || "{}"
        );

        return {
            ...defaultProfile,
            ...saved
        };
    } catch (error) {
        console.error("Could not load profile:", error);
        return { ...defaultProfile };
    }
}

function displayProfile() {
    const profile = getProfile();

    document.getElementById("profileName").value = profile.name;
    document.getElementById("profileEmail").value = profile.email;
    document.getElementById("profileUniversity").value = profile.university;
    document.getElementById("profileDepartment").value = profile.department;
    document.getElementById("profileLevel").value = profile.level;
    document.getElementById("profileInterests").value = profile.interests;
    document.getElementById("profileFocus").value = profile.focus;

    document.getElementById("profileDisplayName").textContent = profile.name;
    document.getElementById("profileDisplayDepartment").textContent =
        profile.department + " student";

    const initials = profile.name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("") || "ST";

    document.getElementById("profileAvatar").textContent = initials;

    const sidebarName = document.querySelector(".sidebar-bottom .profile b");
    if (sidebarName) sidebarName.textContent = profile.name;

    const sidebarAvatar = document.querySelector(".sidebar-bottom .avatar");
    if (sidebarAvatar) sidebarAvatar.textContent = initials;

    const topAvatar = document.querySelector(".topbar .topright .avatar");
    if (topAvatar) topAvatar.textContent = initials;
}

function enableProfileEdit() {
    originalProfile = getProfile();

    const fields = document.querySelectorAll(
        "#profile .profile-fields input, #profile .profile-fields select, #profile .profile-fields textarea"
    );

    fields.forEach(field => field.disabled = false);

    document.getElementById("editProfileBtn").hidden = true;
    document.getElementById("saveProfileBtn").hidden = false;
    document.getElementById("cancelProfileBtn").hidden = false;
}

function saveProfile() {
    const profile = {
        name: document.getElementById("profileName").value.trim(),
        email: document.getElementById("profileEmail").value.trim(),
        university: document.getElementById("profileUniversity").value.trim(),
        department: document.getElementById("profileDepartment").value.trim(),
        level: document.getElementById("profileLevel").value,
        interests: document.getElementById("profileInterests").value.trim(),
        focus: document.getElementById("profileFocus").value.trim()
    };

    if (!profile.name || !profile.email || !profile.university ||
        !profile.department) {
        alert("Please complete your name, email, university and department.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
        alert("Please enter a valid email address.");
        return;
    }

    try {
        localStorage.setItem(
            "studentNavigatorProfile",
            JSON.stringify(profile)
        );

        displayProfile();
        disableProfileEdit();
        alert("Profile updated successfully!");

    } catch (error) {
        alert("Unable to save your profile in this browser.");
        console.error(error);
    }
}

function cancelProfileEdit() {
    displayProfile();
    disableProfileEdit();
}

function disableProfileEdit() {
    const fields = document.querySelectorAll(
        "#profile .profile-fields input, #profile .profile-fields select, #profile .profile-fields textarea"
    );

    fields.forEach(field => field.disabled = true);

    document.getElementById("editProfileBtn").hidden = false;
    document.getElementById("saveProfileBtn").hidden = true;
    document.getElementById("cancelProfileBtn").hidden = true;
}

// ==========================================
// START APPLICATION
// ==========================================

loadGoals();
displayProfile();
checkBackendConnection();
