
// ==========================================
// 1. Get HTML Elements
// ==========================================

const rowData = document.getElementById("rowData");
const favoritesList = document.getElementById("favoritesList");
const emergencyList = document.getElementById("emergencyList");

const totalContacts = document.getElementById("totalContacts");
const favoritesCount = document.getElementById("favoritesCount");
const emergencyCount = document.getElementById("emergencyCount");
const contactsCount = document.getElementById("contactsCount");

const searchInput = document.getElementById("searchInput");

const contactForm = document.getElementById("contactForm");

const fullName = document.getElementById("fullName");
const phoneNumber = document.getElementById("phoneNumber");
const emailAddress = document.getElementById("emailAddress");
const address = document.getElementById("address");
const group = document.getElementById("group");
const notes = document.getElementById("notes");

const isFavorite = document.getElementById("isFavorite");
const isEmergency = document.getElementById("isEmergency");

const saveContactBtn = document.getElementById("saveContactBtn");
const updateContactBtn = document.getElementById("updateContactBtn");

const addContactBtn = document.getElementById("addContactBtn");

const modalElement = document.getElementById("addContactModal");
const modalTitle = document.getElementById("addContactModalLabel");

const photoInput = document.getElementById("photoInput");
const photoPreview = document.querySelector(".contact-photo-preview");


// ==========================================
// 2. Variables
// ==========================================

let contacts = [];

try {
    contacts = JSON.parse(localStorage.getItem("contacts")) || [];
    if (!Array.isArray(contacts)) contacts = [];
} catch {
    contacts = [];
}

let editIndex = null;
let selectedPhoto = "";

const contactModal = bootstrap.Modal.getOrCreateInstance(modalElement);


// ==========================================
// 3. Save Data in LocalStorage
// ==========================================

function saveToLocalStorage() {

    localStorage.setItem("contacts", JSON.stringify(contacts));

}


// ==========================================
// 4. HTML Security
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(char) {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];

    });

}


// ==========================================
// 5. Get Contact Initials
// ==========================================

function getInitials(name) {

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();

}


// ==========================================
// 6. Display Contacts
// ==========================================

function displayContacts(list = contacts) {

    rowData.innerHTML = "";

    if (list.length === 0) {

        rowData.innerHTML = `
            <div class="col-12">
                <p class="empty-state">No contacts found</p>
            </div>
        `;

    }

    list.forEach(function(contact) {

        const index = contacts.findIndex(c => c.id === contact.id);

        const name = escapeHTML(contact.name);
        const phone = escapeHTML(contact.phone);
        const email = escapeHTML(contact.email);
        const contactAddress = escapeHTML(contact.address);
        const contactGroup = escapeHTML(contact.group || "other");
        const safeNotes = escapeHTML(contact.notes);

        const phoneLink = contact.phone.replace(/[^\d+]/g, "");
        const emailLink = encodeURIComponent(contact.email).replace(/%40/g, "@");

        const avatar = contact.photo
            ? `<img src="${contact.photo}" alt="${name}">`
            : getInitials(contact.name);

        const card = document.createElement("div");

        card.className = "col-md-6";

        card.innerHTML = `

            <div class="contact-card">

                <div class="contact-header">

                    <div class="contact-avatar ${contact.favorite ? "favorite" : ""} ${contact.emergency ? "emergency" : ""} bg-primary">
                        ${avatar}
                    </div>

                    <div class="contact-info">
                        <h4>${name}</h4>
                    </div>

                </div>

                <div class="contact-details">

                    <div class="contact-detail phone">
                        <i class="fas fa-phone"></i>
                        <span>${phone}</span>
                    </div>

                    ${contact.email ? `
                    <div class="contact-detail email">
                        <i class="fas fa-envelope"></i>
                        <span>${email}</span>
                    </div>
                    ` : ""}

                    ${contact.address ? `
                    <div class="contact-detail address">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${contactAddress}</span>
                    </div>
                    ` : ""}

                </div>

                <div class="contact-tags">

                    <span class="tag ${contactGroup}">
                        ${contactGroup}
                    </span>

                    ${contact.emergency ? `
                        <span class="tag emergency">
                            <i class="fas fa-heartbeat"></i> Emergency
                        </span>
                    ` : ""}

                </div>

                ${safeNotes ? `<p class="contact-notes">${safeNotes}</p>` : ""}

                <div class="contact-actions">

                    <a href="tel:${phoneLink}" class="contact-action call" title="Call">
                        <i class="fas fa-phone"></i>
                    </a>

                    ${contact.email ? `
                    <a href="mailto:${emailLink}" class="contact-action email" title="Email">
                        <i class="fas fa-envelope"></i>
                    </a>
                    ` : ""}

                    <button class="contact-action favorite ${contact.favorite ? "active" : ""}"
                        data-action="favorite" data-id="${contact.id}" title="Favorite">
                        <i class="${contact.favorite ? "fas" : "far"} fa-star"></i>
                    </button>

                    <button class="contact-action emergency ${contact.emergency ? "active" : ""}"
                        data-action="emergency" data-id="${contact.id}" title="Emergency">
                        <i class="${contact.emergency ? "fas" : "far"} fa-heart"></i>
                    </button>

                    <button class="contact-action"
                        data-action="edit" data-id="${contact.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>

                    <button class="contact-action delete"
                        data-action="delete" data-id="${contact.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>

                </div>

            </div>

        `;

        rowData.appendChild(card);

    });

}


// ==========================================
// 7. Display Favorites
// ==========================================

function displayFavorites() {

    const favorites = contacts.filter(contact => contact.favorite);

    favoritesList.innerHTML = "";

    if (favorites.length === 0) {

        favoritesList.innerHTML = `
            <p class="empty-state">No favorite contacts yet</p>
        `;

        return;
    }

    favorites.forEach(function(contact) {

        const card = document.createElement("div");

        card.className = "sidebar-contact-card";

        card.innerHTML = `

            <div class="sidebar-contact-avatar" style="background:#eab308">

                ${contact.photo
                    ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
                    : getInitials(contact.name)}

            </div>

            <div class="sidebar-contact-info">

                <h5>${escapeHTML(contact.name)}</h5>

                <p>${escapeHTML(contact.phone)}</p>

            </div>

            <a href="tel:${contact.phone.replace(/[^\d+]/g, "")}"
                class="sidebar-call-btn favorites-call">

                <i class="fas fa-phone"></i>

            </a>

        `;

        favoritesList.appendChild(card);

    });

}


// ==========================================
// 8. Display Emergency Contacts
// ==========================================

function displayEmergency() {

    const emergencyContacts = contacts.filter(
        contact => contact.emergency
    );

    emergencyList.innerHTML = "";

    if (emergencyContacts.length === 0) {

        emergencyList.innerHTML = `
            <p class="empty-state">No emergency contacts yet</p>
        `;

        return;
    }

    emergencyContacts.forEach(function(contact) {

        const card = document.createElement("div");

        card.className = "sidebar-contact-card";

        card.innerHTML = `

            <div class="sidebar-contact-avatar" style="background:#ef4444">

                ${contact.photo
                    ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
                    : getInitials(contact.name)}

            </div>

            <div class="sidebar-contact-info">

                <h5>${escapeHTML(contact.name)}</h5>

                <p>${escapeHTML(contact.phone)}</p>

            </div>

            <a href="tel:${contact.phone.replace(/[^\d+]/g, "")}"
                class="sidebar-call-btn emergency-call">

                <i class="fas fa-phone"></i>

            </a>

        `;

        emergencyList.appendChild(card);

    });

}


// ==========================================
// 9. Update Dashboard
// ==========================================

function updateDashboard() {

    totalContacts.textContent = contacts.length;

    favoritesCount.textContent =
        contacts.filter(contact => contact.favorite).length;

    emergencyCount.textContent =
        contacts.filter(contact => contact.emergency).length;

    contactsCount.textContent = contacts.length;

}


// ==========================================
// 10. Update All Sections
// ==========================================

function updateUI() {

    displayContacts(getFilteredContacts());

    displayFavorites();

    displayEmergency();

    updateDashboard();

    saveToLocalStorage();

}


// ==========================================
// 11. Get Filtered Contacts
// ==========================================

function getFilteredContacts() {

    const searchValue = searchInput.value.toLowerCase().trim();

    return contacts.filter(function(contact) {

        return (
            contact.name.toLowerCase().includes(searchValue) ||
            contact.phone.toLowerCase().includes(searchValue) ||
            contact.email.toLowerCase().includes(searchValue)
        );

    });

}


// ==========================================
// 12. Search Contacts
// ==========================================

searchInput.addEventListener("input", function() {

    displayContacts(getFilteredContacts());

});


// ==========================================
// 13. Reset Form
// ==========================================

function resetForm() {

    contactForm.reset();

    editIndex = null;

    selectedPhoto = "";

    modalTitle.textContent = "Add New Contact";

    saveContactBtn.classList.remove("d-none");

    updateContactBtn.classList.add("d-none");

    photoPreview.innerHTML = `<i class="fas fa-user"></i>`;

}


// ==========================================
// 14. Open Add Contact Modal
// ==========================================

addContactBtn.addEventListener("click", function() {

    resetForm();

});


// ==========================================
// 15. Photo Preview
// ==========================================

photoInput.addEventListener("change", function() {

    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        Swal.fire("Invalid File", "Please select an image", "warning");

        photoInput.value = "";

        return;
    }

    if (file.size > 1024 * 1024) {

        Swal.fire("Image Too Large", "Image size must be less than 1 MB", "warning");

        photoInput.value = "";

        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {

        selectedPhoto = e.target.result;

        photoPreview.innerHTML = `
            <img src="${selectedPhoto}" alt="Contact Photo">
        `;

    };

    reader.readAsDataURL(file);

});


// ==========================================
// 16. Validation
// ==========================================

function validateContact() {

    const name = fullName.value.trim();

    const phone = phoneNumber.value.trim();

    const email = emailAddress.value.trim();

    const phoneRegex = /^\+?[0-9\s()-]{7,20}$/;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 3) {

        Swal.fire("Invalid Name", "Name must contain at least 3 characters", "warning");

        return false;

    }

    if (!phoneRegex.test(phone) ||
        phone.replace(/\D/g, "").length < 7 ||
        phone.replace(/\D/g, "").length > 15) {

        Swal.fire("Invalid Phone", "Please enter a valid phone number", "warning");

        return false;

    }

    if (email && !emailRegex.test(email)) {

        Swal.fire("Invalid Email", "Please enter a valid email address", "warning");

        return false;

    }

    return true;

}


// ==========================================
// 17. Get Form Data
// ==========================================

function getFormData() {

    return {

        id: editIndex !== null
            ? contacts[editIndex].id
            : Date.now().toString() + Math.random().toString(36).slice(2),

        name: fullName.value.trim(),

        phone: phoneNumber.value.trim(),

        email: emailAddress.value.trim(),

        address: address.value.trim(),

        group: group.value || "other",

        notes: notes.value.trim(),

        favorite: isFavorite.checked,

        emergency: isEmergency.checked,

        photo: selectedPhoto

    };

}


// ==========================================
// 18. Add Contact
// ==========================================

saveContactBtn.addEventListener("click", function() {

    if (!contactForm.reportValidity()) return;

    if (!validateContact()) return;

    const newContact = getFormData();

    contacts.push(newContact);

    updateUI();

    contactModal.hide();

    resetForm();

    Swal.fire({

        title: "Contact Added!",

        text: "Your contact has been added successfully.",

        icon: "success",

        timer: 1800,

        showConfirmButton: false

    });

});


// ==========================================
// 19. Edit Contact
// ==========================================

function editContact(id) {

    const index = contacts.findIndex(
        contact => contact.id === id
    );

    if (index === -1) return;

    editIndex = index;

    const contact = contacts[index];

    fullName.value = contact.name;

    phoneNumber.value = contact.phone;

    emailAddress.value = contact.email;

    address.value = contact.address;

    group.value = contact.group;

    notes.value = contact.notes;

    isFavorite.checked = contact.favorite;

    isEmergency.checked = contact.emergency;

    selectedPhoto = contact.photo || "";

    photoPreview.innerHTML = selectedPhoto
        ? `<img src="${selectedPhoto}" alt="Contact Photo">`
        : `<i class="fas fa-user"></i>`;

    modalTitle.textContent = "Update Contact";

    saveContactBtn.classList.add("d-none");

    updateContactBtn.classList.remove("d-none");

    contactModal.show();

}


// ==========================================
// 20. Update Contact
// ==========================================

updateContactBtn.addEventListener("click", function() {

    if (editIndex === null) return;

    if (!contactForm.reportValidity()) return;

    if (!validateContact()) return;

    const updatedContact = getFormData();

    contacts[editIndex] = updatedContact;

    updateUI();

    contactModal.hide();

    resetForm();

    Swal.fire({

        title: "Contact Updated!",

        text: "Your contact has been updated successfully.",

        icon: "success",

        timer: 1800,

        showConfirmButton: false

    });

});


// ==========================================
// 21. Delete Contact
// ==========================================

function deleteContact(id) {

    Swal.fire({

        title: "Are you sure?",

        text: "You won't be able to recover this contact!",

        icon: "warning",

        showCancelButton: true,

        confirmButtonColor: "#ef4444",

        cancelButtonColor: "#6366f1",

        confirmButtonText: "Yes, Delete it!",

        cancelButtonText: "Cancel"

    }).then(function(result) {

        if (result.isConfirmed) {

            contacts = contacts.filter(
                contact => contact.id !== id
            );

            updateUI();

            Swal.fire(
                "Deleted!",
                "Contact has been deleted successfully.",
                "success"
            );

        }

    });

}


// ==========================================
// 22. Toggle Favorite
// ==========================================

function toggleFavorite(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );

    if (!contact) return;

    contact.favorite = !contact.favorite;

    updateUI();

}


// ==========================================
// 23. Toggle Emergency
// ==========================================

function toggleEmergency(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );

    if (!contact) return;

    contact.emergency = !contact.emergency;

    updateUI();

}


// ==========================================
// 24. Handle Contact Buttons
// ==========================================

rowData.addEventListener("click", function(e) {

    const button = e.target.closest("[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    const action = button.dataset.action;

    if (action === "edit") {

        editContact(id);

    }

    else if (action === "delete") {

        deleteContact(id);

    }

    else if (action === "favorite") {

        toggleFavorite(id);

    }

    else if (action === "emergency") {

        toggleEmergency(id);

    }

});


// ==========================================
// 25. Initial Display
// ==========================================

updateUI();
