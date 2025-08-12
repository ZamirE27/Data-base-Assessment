
// State
let clients = [];
let editingId = null;

// References
const clientTable = document.getElementById("clientTable");
const clientTableBody = document.getElementById("tableBody");
const btnShowTable = document.getElementById("showTable");
const btnCreate = document.getElementById("btnCreate");
const CSVButton = document.getElementById("CSVButton");
const clientForm = document.getElementById("clientForm");
const formModal = new bootstrap.Modal(document.getElementById("formModal"));

// References for form inputs (for easier access)
const formInputs = {
    name: document.querySelector("#clientForm [name='name']"),
    last_name: document.querySelector("#clientForm [name='last_name']"),
    dni: document.querySelector("#clientForm [name='dni']"),
    phone_number: document.querySelector("#clientForm [name='phone_number']"),
    email: document.querySelector("#clientForm [name='email']"),
    address: document.querySelector("#clientForm [name='address']"),

};


// Load clients from API
async function loadClients() {
    try {
        const res = await fetch("http://localhost:3001/client");
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        clients = await res.json();
        renderTable();
    } catch (err) {
        console.error("Error loading clients:", err);
    }
}

// Save client (Create or Update)
clientForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const clientData = {
        name: formInputs.name.value,
        last_name: formInputs.last_name.value,
        dni: formInputs.dni.value,
        phone_number: formInputs.phone_number.value,
        email: formInputs.email.value,
        address: formInputs.address.value,
    };

    try {
        if (editingId) {
            // UPDATE operation
            const res = await fetch(`http://localhost:3001/client/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(clientData),
            });
            if (!res.ok) throw new Error("Error updating client");
        } else {
            // CREATE operation
            const res = await fetch("http://localhost:3001/clients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(clientData),
            });
            if (!res.ok) throw new Error("Error creating client");
        }
        await loadClients();
        formModal.hide();
    } catch (err) {
        console.error(err);
        alert('Error loading client');
    }
});

// Edit client (function is globally accessible via 'window')
window.editClient = function (id) {
    const clt = clients.find((e) => e.client_id === id);
    if (clt) {
        editingId = id;
        document.getElementById("modalTitle").textContent = "Edit Client";
        formInputs.name.value = clt.name;
        formInputs.last_name.value = clt.last_name;
        formInputs.dni.value = clt.dni;
        formInputs.phone_number.value = clt.phone_number;
        formInputs.email.value = clt.email;
        formInputs.address.value = clt.address;
        formModal.show();
    }
};

// Delete client (function is globally accessible via 'window')
window.deleteClient = async function (id) {
    if (!confirm("Are you sure you want to delete this client?")) return;
    try {
        const res = await fetch(`http://localhost:3001/client/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) throw new Error("Error deleting client");
        await loadClients();
        alert('Client succesfully deleted.');
    } catch (err) {
        console.error(err);
        alert('Error deleting the client.');
    }
};



// Render table
function renderTable() {
    clientTableBody.innerHTML = "";
    clients.forEach((clt) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${clt.name}</td>
            <td>${clt.last_name}</td>
            <td>${clt.dni || ""}</td>
            <td>${clt.phone_number}</td>
            <td>${clt.email || ""}</td>
            <td>${clt.address || ""}</td>
            <td>
                <button class="btn btn-warning btn-sm" onclick="editClient(${clt.client_id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteClient(${clt.client_id})">Delete</button>
            </td>
        `;
        clientTableBody.appendChild(tr);
    });
}

// Event listener for "Show Table" button
btnShowTable.addEventListener("click", () => {
    clientTable.classList.remove("d-none");
    btnCreate.classList.remove("d-none");
    btnShowTable.classList.add("d-none");
    loadClients(); // Load data when the table is shown
});

// Event listener for "Create New" button
btnCreate.addEventListener("click", () => {
    editingId = null;
    clientForm.reset();
    document.getElementById("modalTitle").textContent = "Create New Client";
    formModal.show();
});

// Event listener for "execute CSV" button
CSVButton.addEventListener('click', () => {
    uploadData();
});

// Function to upload CSV data
async function uploadData() {
    // we are giving the feedback and changing the button text to loading..
    CSVButton.disabled = true;
    CSVButton.textContent = 'Loading...';
    
    try {
        const res = await fetch('http://localhost:3001/uploadCSV', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        });

        const data = await res.json();
        
        if (res.ok) {
            // if the CSV is successfully uploaded, we reload the data and render it
            alert('Data successfully uploaded from the CSV');
            await loadClients(); 
        } else {
            // handling the server errors it migth get
            throw new Error(data.error || 'ERROR to load the CSV data');
        }
    } catch (err) {
        
        console.error('ERROR in the CSV load:', err);
        alert('ERROR in the CSV load: ' + err.message);
    } finally {
        // we reset the button to his original status
        CSVButton.disabled = false;
        CSVButton.textContent = 'Execute CSV';
    }
}