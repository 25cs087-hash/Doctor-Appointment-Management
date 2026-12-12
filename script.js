// LOAD DATA FROM BROWSER STORAGE

let doctors = JSON.parse(localStorage.getItem("doctors")) || [];
let patients = JSON.parse(localStorage.getItem("patients")) || [];
let appointments = JSON.parse(localStorage.getItem("appointments")) || [];


// SAVE DATA

function saveData() {

    localStorage.setItem("doctors", JSON.stringify(doctors));
    localStorage.setItem("patients", JSON.stringify(patients));
    localStorage.setItem("appointments", JSON.stringify(appointments));

    updateDashboard();
}


// GENERATE UNIQUE IDs

function generateID(prefix) {

    return prefix + Date.now().toString(36).toUpperCase()
           + Math.random().toString(36).slice(2, 6).toUpperCase();

}


// NAVIGATION

function showSection(sectionID) {

    document.querySelectorAll("main section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionID).classList.remove("hidden");

    if (sectionID === "appointments") {
        updateDropdowns();
        displayAppointments();
    }

    updateDashboard();

}


// ADD DOCTOR

function addDoctor() {

    const name = document.getElementById("doctorName").value.trim();
    const specialization = document.getElementById("specialization").value.trim();

    if (!name || !specialization) {
        alert("Please enter all doctor details.");
        return;
    }

    doctors.push({

        id: generateID("D"),
        name: name,
        specialization: specialization

    });

    saveData();

    document.getElementById("doctorName").value = "";
    document.getElementById("specialization").value = "";

    displayDoctors();

    alert("Doctor added successfully!");

}


// DISPLAY DOCTORS

function displayDoctors() {

    const list = document.getElementById("doctorList");

    if (doctors.length === 0) {
        list.innerHTML = "<p>No doctors registered.</p>";
        return;
    }

    list.innerHTML = `
        <table>
            <tr>
                <th>Doctor ID</th>
                <th>Name</th>
                <th>Specialization</th>
            </tr>

            ${doctors.map(d => `
                <tr>
                    <td>${escapeHTML(d.id)}</td>
                    <td>${escapeHTML(d.name)}</td>
                    <td>${escapeHTML(d.specialization)}</td>
                </tr>
            `).join("")}
        </table>
    `;

}


// ADD PATIENT

function addPatient() {

    const name = document.getElementById("patientName").value.trim();
    const age = Number(document.getElementById("patientAge").value);

    if (!name || !Number.isInteger(age) || age < 1 || age > 120) {
        alert("Enter a valid patient name and age.");
        return;
    }

    patients.push({

        id: generateID("P"),
        name: name,
        age: age

    });

    saveData();

    document.getElementById("patientName").value = "";
    document.getElementById("patientAge").value = "";

    displayPatients();
    updateDropdowns();

    alert("Patient registered successfully!");

}


// DISPLAY PATIENTS

function displayPatients() {

    const list = document.getElementById("patientList");

    if (patients.length === 0) {
        list.innerHTML = "<p>No patients registered.</p>";
        return;
    }

    list.innerHTML = `
        <table>
            <tr>
                <th>Patient ID</th>
                <th>Name</th>
                <th>Age</th>
            </tr>

            ${patients.map(p => `
                <tr>
                    <td>${escapeHTML(p.id)}</td>
                    <td>${escapeHTML(p.name)}</td>
                    <td>${p.age}</td>
                </tr>
            `).join("")}
        </table>
    `;

}


// UPDATE DROPDOWNS

function updateDropdowns() {

    const patientSelect = document.getElementById("appointmentPatient");
    const doctorSelect = document.getElementById("appointmentDoctor");

    patientSelect.innerHTML = '<option value="">Select Patient</option>';

    doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

    patients.forEach(p => {

        patientSelect.innerHTML += `
            <option value="${escapeHTML(p.id)}">
                ${escapeHTML(p.name)} (${escapeHTML(p.id)})
            </option>
        `;

    });

    doctors.forEach(d => {

        doctorSelect.innerHTML += `
            <option value="${escapeHTML(d.id)}">
                ${escapeHTML(d.name)} - ${escapeHTML(d.specialization)}
            </option>
        `;

    });

}


// BOOK APPOINTMENT

function bookAppointment() {

    const patientID = document.getElementById("appointmentPatient").value;
    const doctorID = document.getElementById("appointmentDoctor").value;
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;

    if (!patientID || !doctorID || !date || !time) {
        alert("Please fill all appointment details.");
        return;
    }

    const patient = patients.find(p => p.id === patientID);
    const doctor = doctors.find(d => d.id === doctorID);

    if (!patient || !doctor) {
        alert("Invalid patient or doctor.");
        return;
    }

    const selectedDateTime = new Date(`${date}T${time}`);

    if (Number.isNaN(selectedDateTime.getTime()) ||
        selectedDateTime <= new Date()) {
        alert("Please select a future appointment date and time.");
        return;
    }

    const conflict = appointments.some(a =>
        a.doctorID === doctorID &&
        a.date === date &&
        a.time === time &&
        a.status === "Booked"
    );

    if (conflict) {
        alert("This doctor's time slot is already booked.");
        return;
    }

    const referenceID = generateID("APT");

    appointments.push({

        id: referenceID,
        patientID: patientID,
        doctorID: doctorID,
        date: date,
        time: time,
        status: "Booked"

    });

    saveData();

    displayAppointments();

    alert("Appointment booked successfully!\nReference ID: " + referenceID);

}


// DISPLAY APPOINTMENTS

function displayAppointments(records = appointments) {

    const list = document.getElementById("appointmentList");

    if (records.length === 0) {
        list.innerHTML = "<p>No appointments found.</p>";
        return;
    }

    list.innerHTML = `
        <table>
            <tr>
                <th>Reference ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
            </tr>

            ${records.map(a => {

                const p = patients.find(x => x.id === a.patientID);
                const d = doctors.find(x => x.id === a.doctorID);

                return `
                    <tr>
                        <td>${escapeHTML(a.id)}</td>
                        <td>${p ? escapeHTML(p.name) : "Unknown"}</td>
                        <td>${d ? escapeHTML(d.name) : "Unknown"}</td>
                        <td>${d ? escapeHTML(d.specialization) : "Unknown"}</td>
                        <td>${escapeHTML(a.date)}</td>
                        <td>${escapeHTML(a.time)}</td>
                        <td>${escapeHTML(a.status)}</td>
                        <td>
                            ${a.status === "Booked" ?
                            `<button class="cancel"
                            onclick="cancelAppointment('${escapeHTML(a.id)}')">
                            Cancel</button>` : "-"}
                        </td>
                    </tr>
                `;

            }).join("")}

        </table>
    `;

}


// SEARCH APPOINTMENTS

function searchAppointment() {

    const query = document.getElementById("searchInput")
                  .value.trim().toLowerCase();

    if (!query) {
        alert("Enter a reference ID or patient name.");
        return;
    }

    const results = appointments.filter(a => {

        const patient = patients.find(p => p.id === a.patientID);

        return a.id.toLowerCase().includes(query) ||
               (patient && patient.name.toLowerCase().includes(query));

    });

    displayAppointments(results);

}


// CANCEL APPOINTMENT

function cancelAppointment(id) {

    const appointment = appointments.find(a => a.id === id);

    if (!appointment || appointment.status !== "Booked") {
        return;
    }

    if (!confirm("Are you sure you want to cancel this appointment?")) {
        return;
    }

    appointment.status = "Cancelled";

    saveData();

    displayAppointments();

    alert("Appointment cancelled successfully.");

}


// DASHBOARD

function updateDashboard() {

    document.getElementById("doctorCount").textContent = doctors.length;

    document.getElementById("patientCount").textContent = patients.length;

    document.getElementById("appointmentCount").textContent =
        appointments.filter(a => a.status === "Booked").length;

}


// PREVENT HTML INJECTION

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


// INITIALIZE APPLICATION

function initialize() {

    displayDoctors();
    displayPatients();
    updateDropdowns();
    updateDashboard();

    const dateInput = document.getElementById("appointmentDate");

    const today = new Date();
    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    dateInput.min = localDate;

}

initialize();
