document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");
  const studentsList = document.getElementById("students-list");
  const studentSearchForm = document.getElementById("student-search-form");
  const studentSearchInput = document.getElementById("student-search");
  const studentProfileForm = document.getElementById("student-profile-form");
  const studentMessageDiv = document.getElementById("student-message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft =
          details.max_participants - details.participants.length;

        // Create participants HTML with delete icons instead of bullet points
        const participantsHTML =
          details.participants.length > 0
            ? `<div class="participants-section">
              <h5>Participants:</h5>
              <ul class="participants-list">
                ${details.participants
                  .map(
                    (email) =>
                      `<li><span class="participant-email">${email}</span><button class="delete-btn" data-activity="${name}" data-email="${email}">❌</button></li>`
                  )
                  .join("")}
              </ul>
            </div>`
            : `<p><em>No participants yet</em></p>`;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
          <div class="participants-container">
            ${participantsHTML}
          </div>
        `;

        activitiesList.appendChild(activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });

      // Add event listeners to delete buttons
      document.querySelectorAll(".delete-btn").forEach((button) => {
        button.addEventListener("click", handleUnregister);
      });
    } catch (error) {
      activitiesList.innerHTML =
        "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle unregister functionality
  async function handleUnregister(event) {
    const button = event.target;
    const activity = button.getAttribute("data-activity");
    const email = button.getAttribute("data-email");

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(
          activity
        )}/unregister?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";

        // Refresh activities list to show updated participants
        fetchActivities();
        fetchStudents(studentSearchInput.value);
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to unregister. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error unregistering:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(
          activity
        )}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();

        // Refresh activities list to show updated participants
        fetchActivities();
        fetchStudents(studentSearchInput.value);
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  async function fetchStudents(search = "") {
    try {
      const response = await fetch(
        `/students?search=${encodeURIComponent(search)}`
      );
      if (!response.ok) {
        throw new Error("Failed to load student profiles");
      }

      const students = await response.json();
      studentsList.replaceChildren();

      if (students.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No students found.";
        studentsList.appendChild(emptyMessage);
        return;
      }

      students.forEach((student) => {
        const card = document.createElement("article");
        card.className = "student-card";

        const name = document.createElement("h4");
        name.textContent = student.name || "Name not provided";
        card.appendChild(name);

        const id = document.createElement("p");
        id.textContent = `Student ID: ${student.id}`;
        card.appendChild(id);

        const email = document.createElement("p");
        email.textContent = `Email: ${student.email}`;
        card.appendChild(email);

        const grade = document.createElement("p");
        grade.textContent = `Grade or class: ${student.grade || "Not provided"}`;
        card.appendChild(grade);

        const activities = document.createElement("p");
        activities.textContent = `Activities: ${
          student.activities.length > 0
            ? student.activities.join(", ")
            : "None"
        }`;
        card.appendChild(activities);

        studentsList.appendChild(card);
      });
    } catch (error) {
      studentsList.textContent =
        "Failed to load student profiles. Please try again later.";
      console.error("Error fetching student profiles:", error);
    }
  }

  studentSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    fetchStudents(studentSearchInput.value);
  });

  studentProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const profile = {
      name: document.getElementById("student-name").value,
      email: document.getElementById("student-email").value,
      grade: document.getElementById("student-grade").value,
    };

    try {
      const response = await fetch("/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to save student profile");
      }

      studentMessageDiv.textContent = result.message;
      studentMessageDiv.className = "success";
      studentProfileForm.reset();
      await fetchStudents(studentSearchInput.value);
    } catch (error) {
      studentMessageDiv.textContent =
        error.message || "Failed to save student profile. Please try again.";
      studentMessageDiv.className = "error";
      console.error("Error saving student profile:", error);
    }

    studentMessageDiv.classList.remove("hidden");
    setTimeout(() => {
      studentMessageDiv.classList.add("hidden");
    }, 5000);
  });

  // Initialize app
  fetchActivities();
  fetchStudents();
});
