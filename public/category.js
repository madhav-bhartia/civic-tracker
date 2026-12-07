document.addEventListener("DOMContentLoaded", function () {
    const cards = document.querySelectorAll(".card");
    const searchInput = document.getElementById("category-search");
    const noResults = document.getElementById("no-results");
    const requirements = document.getElementById("requirements");
    const requirementsTitle = document.getElementById("requirements-title");
    const requirementsList = document.getElementById("requirements-list");
    const proceedLink = document.getElementById("continue-link");
    const priorityBadge = document.getElementById("priority-badge");
    const priorityRadios = document.querySelectorAll('input[name="priority"]');

    let selectedCard = null;

    const information = {
        pothole: ["Road name", "Area or sector", "6-digit PIN code", "Description of damage", "Photo (optional)"],
        streetlight: ["Street or pole location", "Pole ID (example: ST-1042)", "6-digit PIN code", "Description of issue", "Photo (optional)"]
    };

    function selectCard(card) {
        selectedCard = card;

        cards.forEach(function (item) {
            item.classList.remove("active");
            item.removeAttribute("aria-current");
        });
        card.classList.add("active");
        card.setAttribute("aria-current", "true");

        requirementsTitle.textContent = card.dataset.category + " - Required Information";
        requirementsList.innerHTML = "";

        information[card.dataset.type].forEach(function (detail) {
            const listItem = document.createElement("li");
            listItem.textContent = detail;
            requirementsList.appendChild(listItem);
        });

        proceedLink.href = card.getAttribute("href");
        requirements.hidden = false;
    }

    cards.forEach(function (card) {
        card.addEventListener("click", function (event) {
            event.preventDefault();
            selectCard(card);
        });
    });

    searchInput.addEventListener("input", function () {
        const text = searchInput.value.trim().toLowerCase();
        let numberVisible = 0;

        cards.forEach(function (card) {
            const matches = card.textContent.toLowerCase().includes(text);
            card.hidden = !matches;
            if (matches) numberVisible++;
        });
        noResults.hidden = numberVisible > 0;

        if (selectedCard && selectedCard.hidden) {
            selectedCard.classList.remove("active");
            selectedCard.removeAttribute("aria-current");
            selectedCard = null;
            requirements.hidden = true;
        }
    });

    priorityRadios.forEach(function (radio) {
        radio.addEventListener("change", function () {
            if (radio.checked) {
                if (radio.value === "High") {
                    priorityBadge.textContent = "High Priority";
                } else {
                    priorityBadge.textContent = radio.value;
                }
                priorityBadge.className = "priority-badge priority-" + radio.value.toLowerCase();
            }
        });
    });

    proceedLink.addEventListener("click", function (event) {
        if (!selectedCard) {
            event.preventDefault();
            return;
        }

        const priority = document.querySelector('input[name="priority"]:checked').value;
        const choice = {
            type: selectedCard.dataset.type,
            priority: priority,
            timestamp: Date.now()
        };

        sessionStorage.setItem("selected_category", JSON.stringify(choice));
    });

    try {
        const user = JSON.parse(localStorage.getItem("civic_current_user"));
        const accountLink = document.getElementById("account-link");
        if (user && user.name && accountLink) {
            accountLink.textContent = user.name;
        }
    } catch (e) {}
});
