// Javascript for Elvis Tour Ticket Order Pages
document.addEventListener("DOMContentLoaded", () => {
    const ticketForm = document.getElementById("ticket-form");
    const ordersTable = document.getElementById("orders-table");
    if (ticketForm) {
        initBookingPage();
    }

    if (ordersTable) {
        initTicketsPage();
    }
});
// Section 1 - initialization of order selection page (index.html)
function initBookingPage() {
    // Section 1A - Order form initialization
    const nameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("email");
    const concertSelect = document.getElementById("concert-select");
    const ticketCountInput = document.getElementById("ticket-count");
    const seatingMap = document.getElementById("seating-map");
    const checkboxes = document.querySelectorAll(".addon-chk");
    const form = document.getElementById("ticket-form");

    let selectedSeats = [];
    // Section 1B.a - Seating map initialization and listeners
    const rows = ["A", "B", "C", "D"];
    rows.forEach(row => {
        for (let num = 1; num <= 5; num++) {
            const seatId = `${row}${num}`;
            const button = document.createElement("button");
            button.type = "button";
            button.className = "seat-button";
            button.textContent = seatId;
            button.dataset.seat = seatId;

            button.addEventListener("click", () => handleSeatClick(button, seatId));
            seatingMap.appendChild(button);
        }
    });
        // Section 1B.b - Toggle seat buttons within ticket quantity range
    function handleSeatClick(button, seatId) {
        const maxTickets = parseInt(ticketCountInput.value, 10) || 1;

        if (selectedSeats.includes(seatId)) {
            selectedSeats = selectedSeats.filter(s => s !== seatId);
            button.classList.remove("selected");
            }
        else {
            if (selectedSeats.length >= maxTickets) {
                if (maxTickets === 1) {
                    alert("You selected 1 ticket. Increase ticket quantity to pick more seats."); }
                else {
                    alert(`You selected ${maxTickets} tickets. Increase ticket quantity to pick more seats.`); }
                return;
                }
            selectedSeats.push(seatId);
            button.classList.add("selected");
            }
        updateLiveSummary();
    }
    // Section 1C - Listener for validating correct amount of tickets for amount of seats
    ticketCountInput.addEventListener("change", () => {
        let maxTickets = parseInt(ticketCountInput.value, 10) || 1;
        if (maxTickets < 1) maxTickets = 1;
        if (maxTickets > 10) maxTickets = 10;
        ticketCountInput.value = maxTickets;

        const seatLabel = maxTickets === 1 ? "seat" : "seats";
        document.getElementById("seats-needed").textContent = `${maxTickets} ${seatLabel}`;

        while (selectedSeats.length > maxTickets) {
            const removedSeat = selectedSeats.pop();
            const button = document.querySelector(`.seat-button[data-seat="${removedSeat}"]`);
            if (button) button.classList.remove("selected");
        }
        updateLiveSummary();
    });
    // Section 1D - Order summary updater
    function updateLiveSummary() {
        document.getElementById("sum-name").textContent = nameInput.value.trim() || "Not entered";
        document.getElementById("sum-email").textContent = emailInput.value.trim() || "Not entered";
        
        if (concertSelect.value) {
            const [date, city, venue] = concertSelect.value.split("|");
            document.getElementById("sum-concert").textContent = `${date} — ${city} (${venue})`;
        } else {
            document.getElementById("sum-concert").textContent = "None selected";
        }

        document.getElementById("sum-qty").textContent = ticketCountInput.value;
        document.getElementById("sum-seats").textContent = selectedSeats.length > 0 
            ? selectedSeats.join(", ") 
            : "None";

        const checkedItems = Array.from(checkboxes)
            .filter(chk => chk.checked)
            .map(chk => chk.value);
        document.getElementById("sum-addons").textContent = checkedItems.length > 0 
            ? checkedItems.join(", ") 
            : "None";
    }
    // Section 1E - Check localstorage and disable unavailable seats
    function updateUnavailableSeats() {
        const allSeatButtons = document.querySelectorAll(".seat-button");
        allSeatButtons.forEach(button => {
            button.disabled = false;
            button.classList.remove("taken");
        });

        if (!concertSelect.value) return;

        const [selectedDate] = concertSelect.value.split("|");

        const existingOrders = JSON.parse(localStorage.getItem("elvisTicketOrders")) || [];
        const takenSeats = [];

        existingOrders.forEach(order => {
            if (order.date === selectedDate){
                takenSeats.push(...order.seats);
            }
        });
        allSeatButtons.forEach(button => {
            const seatID = button.dataset.seat;

            if (takenSeats.includes(seatID)) {
                button.disabled = true;
                button.classList.add("taken");

                if (selectedSeats.includes(seatID)) {
                    selectedSeats = selectedSeats.filter(s => s !== seatID);
                    button.classList.remove("selected");
                }
            }
        });

        updateLiveSummary();
    }
    // Section 1F - Order selection listeners
    nameInput.addEventListener("input", updateLiveSummary);
    emailInput.addEventListener("input", updateLiveSummary);
    concertSelect.addEventListener("change", () => {
            updateUnavailableSeats();
            updateLiveSummary();
        });

    checkboxes.forEach(chk => chk.addEventListener("change", updateLiveSummary));
        // Section 1G - Alerts for incorrect user inputs and selections
    function validateForm() {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const concert = concertSelect.value;
        const requiredSeats = parseInt(ticketCountInput.value, 10);

        if (name === "") {
            alert("Please enter your full name.");
            nameInput.focus();
            return false;
            }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email === "" || !emailPattern.test(email)) {
            alert("Please enter a valid email address (e.g., fan@graceland.com).");
            emailInput.focus();
            return false;
        }

        if (concert === "") {
            alert("Please select a concert date and city.");
            concertSelect.focus();
            return false;
        }

        if (isNaN(requiredSeats) || requiredSeats < 1 || requiredSeats > 10) {
            alert("Please enter a valid number of tickets between 1 and 10.");
            ticketCountInput.focus();
            return false;
        }

        if (selectedSeats.length !== requiredSeats && requiredSeats === 1) {
                alert(`Please select exactly ${requiredSeats} seat on the seating map before submitting.`);
                return false;
            }
        if (selectedSeats.length !== requiredSeats && requiredSeats > 1) {
            alert(`Please select exactly ${requiredSeats} seats on the seating map before submitting.`);
            return false;
        }
        return true;
    }
    // Section 1H - Handle form submission and save order to localstorage
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm()) {
            return;
        }

        const requiredSeats = parseInt(ticketCountInput.value, 10);
        const [concertDate, concertCity, concertVenue] = concertSelect.value.split("|");
        
        const perks = Array.from(checkboxes)
            .filter(chk => chk.checked && chk.dataset.type === "perk")
            .map(chk => chk.value);
            
        const merch = Array.from(checkboxes)
            .filter(chk => chk.checked && chk.dataset.type === "merch")
            .map(chk => chk.value);

        const newOrder = {
            id: Date.now(),
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            date: concertDate,
            city: `${concertCity} (${concertVenue})`,
            ticketCount: requiredSeats,
            seats: [...selectedSeats],
            perks: perks.length > 0 ? perks.join(", ") : "None",
            merch: merch.length > 0 ? merch.join(", ") : "None"
        };

        const existingOrders = JSON.parse(localStorage.getItem("elvisTicketOrders")) || [];

        const takenSeats = [];
        existingOrders.forEach(order => {
            if (order.date === concertDate) {
                takenSeats.push(...order.seats);
            }
        });

        const conflictingSeats = selectedSeats.filter(seat => takenSeats.includes(seat));

        if (conflictingSeats.length > 0) {
                alert(`Sorry, the chosen seats ${conflictingSeats.join(", ")} are already taken. Please pick different seats.`);
                updateUnavailableSeats();
                return;
            }
        
        let lastOrderNumber = parseInt(localStorage.getItem("elvisLastOrderNumber"), 10) || 0;
        let nextOrderNumber = lastOrderNumber + 1;

        localStorage.setItem("elvisLastOrderNumber", nextOrderNumber);

        newOrder.orderNumber = nextOrderNumber;

        existingOrders.push(newOrder);
        localStorage.setItem("elvisTicketOrders", JSON.stringify(existingOrders));

        window.location.href = "tickets.html";
    });
    // Section 1I - Update seat availability when orders are submitted or cancelled in other browser tabs
    window.addEventListener("storage", (e) => {
        if (e.key === "elvisTicketOrders") {
            updateUnavailableSeats();
        }
    });
    updateUnavailableSeats();
}
// Section 2 - Initialization of submitted order summary page (tickets.html)
function initTicketsPage() {
    // Section 2A - html ID retrievals
    const tbody = document.getElementById("orders-tbody");
    const totalCell = document.getElementById("total-tickets-cell");
    const printButton = document.getElementById("print-button");
    const clearAllButton = document.getElementById("clear-all-buttons");
    const sortButtons = document.querySelectorAll(".sort-button");
    let activeSort = null;

    sortButtons.forEach(button => {
        button.addEventListener("click", () => {
            const direction = activeSort && activeSort.key === button.dataset.sortKey
                ? activeSort.direction * -1
                : 1;
            activeSort = { key: button.dataset.sortKey, direction };
            sortButtons.forEach(sortButton => {
                const isActive = sortButton === button;
                const arrow = isActive ? (direction === 1 ? "↑" : "↓") : "↕";
                sortButton.textContent = `${sortButton.textContent.replace(/[↑↓↕]$/, "").trim()} ${arrow}`;
                sortButton.setAttribute("aria-label", `Sort by ${sortButton.textContent.replace(/[↑↓↕]$/, "").trim()} ${isActive ? (direction === 1 ? "ascending" : "descending") : ""}`.trim());
                sortButton.closest("th").setAttribute("aria-sort", isActive
                    ? (direction === 1 ? "ascending" : "descending")
                    : "none");
            });
            renderTable();
        });
    });

    // Section 2B - Table information localstorage retrieval and rendering
    function renderTable() {
        const orders = JSON.parse(localStorage.getItem("elvisTicketOrders")) || [];
        const bannerHeading = document.getElementById("banner-heading");
        const bannerMessage = document.getElementById("banner-message");
        tbody.innerHTML = "";
        let totalTickets = 0;
        // Section 2B.a - Check for if there are any submitted orders
        if (orders.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">No ticket orders found. Visit the Choose Ticket Purchase page to place an order!</td></tr>`;
            totalCell.innerHTML = "<strong>0</strong>";
            clearAllButton.style.display = "none";

            bannerHeading.textContent = "No Active Orders";
            bannerMessage.textContent = "You haven't placed any orders yet. Visit the Choose Ticket Purchase page to place an order.";
            return;
        }

        clearAllButton.style.display = "inline-block";

        const latestOrder = orders[orders.length - 1];
        bannerHeading.textContent = `Order #${latestOrder.orderNumber} Confirmed`;
        bannerMessage.textContent = `Thank you for your order! Here is a summary of your purchase. If you wish to cancel, select the "Cancel Order" option below.`;
        
            // Section 2B.b - Populate table order information, calculate total quantity of tickets, and make order #, name, and date columns sortable
        const displayedOrders = orders.map((order, index) => ({ order, index }));
        if (activeSort) {
            displayedOrders.sort((a, b) => {
                let comparison;
                if (activeSort.key === "customer") {
                    comparison = `${a.order.name} ${a.order.email}`.localeCompare(
                        `${b.order.name} ${b.order.email}`,
                        undefined,
                        { sensitivity: "base", numeric: true }
                    );
                } else if (activeSort.key === "date") {
                    const toTimestamp = value => {
                        const [month, day, year] = value.split("-").map(Number);
                        return new Date(year, month - 1, day).getTime();
                    };
                    comparison = toTimestamp(a.order.date) - toTimestamp(b.order.date);
                } else if (buttonSortType(activeSort.key) === "number") {
                    comparison = a.order[activeSort.key] - b.order[activeSort.key];
                } else {
                    comparison = String(a.order[activeSort.key]).localeCompare(
                        String(b.order[activeSort.key]),
                        undefined,
                        { sensitivity: "base", numeric: true }
                    );
                }
                return comparison * activeSort.direction;
            });
        }

        displayedOrders.forEach(({ order, index }) => {
            totalTickets += order.ticketCount;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${order.orderNumber}</td>
                <td><strong>${order.name}</strong><br><small>${order.email}</small></td>
                <td>${order.date}</td>
                <td>${order.city}</td>
                <td>${order.ticketCount}</td>
                <td>${order.seats.join(", ")}</td>
                <td>${order.perks}</td>
                <td>${order.merch}</td>
                <td>
                ${totalTickets >= 1
                ? `<button type="button" class="action-button danger-button cancel-row-button" data-index="${index}">Cancel Order</button>`
                : ``}
                </td>`;
            tbody.appendChild(tr);
        });

        totalCell.innerHTML = `<strong>${totalTickets}</strong>`;

        document.querySelectorAll(".cancel-row-button").forEach(button => {
            button.addEventListener("click", (e) => {
                const idx = parseInt(e.target.dataset.index, 10);
                requestCancellation(idx);
            });
        });
    }

    function buttonSortType(key) {
        return Array.from(sortButtons).find(button => button.dataset.sortKey === key).dataset.sortType;
    }
    // Section 2C - Listener for print button
    printButton.addEventListener("click", () => {
        window.print();
    });
    // Section 2D - Function for individual order cancellation request
    function requestCancellation(index) {
        const orders = JSON.parse(localStorage.getItem("elvisTicketOrders")) || [];
        const targetOrder = orders[index];
        
        if (confirm(`Submit cancellation request for ${targetOrder.name}'s order (${targetOrder.ticketCount} tickets)?`)) {
            orders.splice(index, 1);
            localStorage.setItem("elvisTicketOrders", JSON.stringify(orders));
            renderTable();
            alert("Cancellation request processed. The order has been removed.");
        }
    }
    // Section 2E - Cancel all orders button click event
    clearAllButton.addEventListener("click", () => {
        const orders = JSON.parse(localStorage.getItem("elvisTicketOrders")) || [];
        if (orders.length === 0) return;

        if (confirm("Submit cancellation request for ALL orders?")) {
            localStorage.removeItem("elvisTicketOrders");
            localStorage.removeItem("elvisLastOrderNumber");
            renderTable();
            alert("All ticket orders have been cancelled.");
        }
    });
    // Section 2F - Initialize table after loading page
    renderTable();
    }