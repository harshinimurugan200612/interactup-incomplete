
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const STORAGE = "interactUpData";

let data = {
    streak: 0,
    lastCheckIn: "",
    connections: [],
    posts: [],
    drafts: [],
    ideas: [],
    achievements: [],
    ...(JSON.parse(localStorage.getItem(STORAGE) || "{}"))
};

function saveData() {
    localStorage.setItem(STORAGE, JSON.stringify(data));
    $("#streakCount").textContent = data.streak;
    $("#streakDisplay").textContent = data.streak;
    $("#connectionCount").textContent = data.connections.length;
    $("#postCount").textContent = data.posts.length;
}

function showMessage(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

saveData();

$("#profileBtn").onclick = () => {
    const name = prompt("Enter your name:");

    if (name) {
        localStorage.setItem("interactUpName", name);
        showMessage("Profile name saved!");
    }
};

$("#checkInBtn").onclick = () => {
    const today = new Date().toISOString().slice(0, 10);

    if (data.lastCheckIn === today) {
        showMessage("You already checked in today!");
        return;
    }

    const yesterday = new Date(Date.now() - 86400000)
        .toISOString().slice(0, 10);

    data.streak = data.lastCheckIn === yesterday
        ? data.streak + 1
        : 1;

    data.lastCheckIn = today;

    saveData();
    $("#checkInMessage").textContent = "Great! Your daily check-in is complete.";
    showMessage("Streak updated!");
};

$$(".saveEvent").forEach(button => {
    button.onclick = () => {
        button.textContent = "Saved ✓";
        showMessage("Event saved!");
    };
});

$("#addEventBtn").onclick = () => {
    const title = prompt("Enter event name:");

    if (!title) return;

    const description = prompt("Enter event description:") || "";

    const article = document.createElement("article");
    article.className = "card";

    article.innerHTML = `
        <span class="event-label">NEW EVENT</span>
        <h3>${safeText(title)}</h3>
        <p>${safeText(description)}</p>
        <button class="outline saveEvent">Save Event</button>
    `;

    article.querySelector("button").onclick = () => {
        showMessage("Event saved!");
    };

    $("#eventList").prepend(article);
    showMessage("Event added!");
};

$$(".connectBtn").forEach(button => {
    button.onclick = () => {
        const name = button.closest(".student")
            .querySelector("h3").textContent;

        if (data.connections.includes(name)) {
            showMessage("Already connected!");
            return;
        }

        data.connections.push(name);
        button.textContent = "Requested ✓";

        saveData();
        showMessage("Connection request saved!");
    };
});

$("#ideaBtn").onclick = () => {
    const title = prompt("Enter your startup idea:");

    if (!title) return;

    const problem = prompt("What problem does it solve?") || "";

    data.ideas.unshift({ title, problem });
    saveData();
    renderIdeas();

    showMessage("Startup idea added!");
};

function renderIdeas() {
    $("#ideaList").innerHTML = data.ideas.map(idea => `
        <div class="saved-item">
            <strong>${safeText(idea.title)}</strong>
            <p>${safeText(idea.problem)}</p>
        </div>
    `).join("");
}

renderIdeas();

$("#achievementBtn").onclick = () => {
    const achievement = prompt("Enter achievement or certificate name:");

    if (!achievement) return;

    data.achievements.unshift(achievement);
    saveData();
    renderAchievements();

    showMessage("Achievement added!");
};

function renderAchievements() {
    $("#achievementList").innerHTML = data.achievements.map(item => `
        <div class="saved-item">${safeText(item)}</div>
    `).join("");
}

renderAchievements();

let selectedNetwork = "knowledge";

const networkNames = {
    friends: "Make Friends",
    knowledge: "Share Knowledge",
    teams: "Find Teammates"
};

$$(".networkBtn").forEach(button => {
    button.onclick = () => {
        selectedNetwork = button.dataset.type;

        $("#networkTitle").textContent = networkNames[selectedNetwork];

        const descriptions = {
            friends: "Introduce yourself and meet students from other colleges.",
            knowledge: "Discuss technologies, projects and ideas.",
            teams: "Describe your project and the teammates you need."
        };

        $("#networkDescription").textContent =
            descriptions[selectedNetwork];

        $("#communityInput").focus();
    };
});

$("#communityForm").onsubmit = event => {
    event.preventDefault();

    const content = $("#communityInput").value.trim();

    if (!content) return;

    data.posts.unshift({
        type: selectedNetwork,
        content,
        date: new Date().toLocaleString()
    });

    saveData();
    renderPosts();

    $("#communityInput").value = "";
    showMessage("Community post added!");
};

function renderPosts() {
    $("#communityFeed").innerHTML = data.posts.map(post => `
        <div class="feed-item">
            <strong>${networkNames[post.type]}</strong>
            <p>${safeText(post.content)}</p>
            <small>${safeText(post.date)}</small>
        </div>
    `).join("");
}

renderPosts();

$("#linkedinForm").onsubmit = event => {
    event.preventDefault();

    const title = $("#linkedinTitle").value.trim() ||
        "Untitled LinkedIn Post";

    const content = $("#linkedinText").value.trim();

    if (!content) return;

    data.drafts.unshift({
        id: Date.now(),
        title,
        content
    });

    saveData();
    renderDrafts();

    $("#linkedinTitle").value = "";
    $("#linkedinText").value = "";

    showMessage("LinkedIn draft saved!");
};

$("#copyPostBtn").onclick = async () => {
    const content = $("#linkedinText").value.trim();

    if (!content) {
        showMessage("Write your post first!");
        return;
    }

    try {
        await navigator.clipboard.writeText(content);
        showMessage("Post copied!");
    } catch {
        showMessage("Clipboard access is unavailable.");
    }
};

function renderDrafts() {
    $("#draftList").innerHTML = data.drafts.map(draft => `
        <div class="draft">
            <strong>${safeText(draft.title)}</strong>
            <p>${safeText(draft.content)}</p>
            <button class="outline" data-copy="${draft.id}">Copy</button>
            <button class="outline" data-delete="${draft.id}">Delete</button>
        </div>
    `).join("");

    $$("[data-copy]").forEach(button => {
        button.onclick = async () => {
            const draft = data.drafts.find(
                item => item.id == button.dataset.copy
            );

            try {
                await navigator.clipboard.writeText(draft.content);
                showMessage("Draft copied!");
            } catch {
                showMessage("Clipboard access is unavailable.");
            }
        };
    });

    $$("[data-delete]").forEach(button => {
        button.onclick = () => {
            data.drafts = data.drafts.filter(
                item => item.id != button.dataset.delete
            );

            saveData();
            renderDrafts();
            showMessage("Draft deleted!");
        };
    });
}

renderDrafts();
