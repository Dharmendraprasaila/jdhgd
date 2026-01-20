const form = document.getElementById('surveyForm');
const statusMessage = document.getElementById('statusMessage');
const rangeInput = document.getElementById('experience');
const rangeValue = document.getElementById('experienceValue');
const downloadBtn = document.getElementById('downloadBtn');

const STORAGE_KEY = 'devx_survey_data';

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    loadFormData();
    updateRangeValue();
});

// --- Event Listeners ---

// Update range value display
rangeInput.addEventListener('input', updateRangeValue);

// Auto-save on any input change
form.addEventListener('input', (e) => {
    saveFormDataLocal();
    updateRangeValue(); // Ensure label matches
});

// Handle Save as JSON
downloadBtn.addEventListener('click', downloadJSON);

// Handle Submit
form.addEventListener('submit', (e) => {
    e.preventDefault();

    // In a real app, you'd POST here.
    // For this demo, we'll simulate a successful submission.

    showStatus('Survey submitted successfully! (Local demo)', 'success');

    // Optional: clear storage after submit? 
    // localStorage.removeItem(STORAGE_KEY);
    // form.reset();
});

// --- Functions ---

function updateRangeValue() {
    rangeValue.textContent = `${rangeInput.value} years`;
}

function getFormData() {
    const formData = new FormData(form);
    const data = {
        languages: []
    };

    for (let [key, value] of formData.entries()) {
        if (key === 'languages') {
            data.languages.push(value);
        } else {
            data[key] = value;
        }
    }

    return data;
}

function saveFormDataLocal() {
    const data = getFormData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    updateJsonDisplay(data);
}

function updateJsonDisplay(data) {
    const output = document.getElementById('jsonOutput');
    if (output) {
        output.textContent = JSON.stringify(data, null, 2);
    }
}

function loadFormData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        updateJsonDisplay(getFormData()); // Show empty/default state
        return;
    }

    try {
        const data = JSON.parse(saved);
        updateJsonDisplay(data); // Show loaded state

        // Populate fields
        for (const key in data) {
            if (key === 'languages') continue; // Handle array separately

            const field = form.elements[key];
            if (field) {
                field.value = data[key];
            }
        }

        // Handle checkboxes
        if (data.languages && Array.isArray(data.languages)) {
            const checkboxes = document.querySelectorAll('input[name="languages"]');
            checkboxes.forEach(cb => {
                cb.checked = data.languages.includes(cb.value);
            });
        }

    } catch (e) {
        console.error('Error loading form data', e);
    }
}

function downloadJSON() {
    const data = getFormData();
    // Add timestamp
    data.exportedAt = new Date().toISOString();

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `survey_data_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();

    // Cleanup
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showStatus('Data downloaded to storage!', 'success');
}

function showStatus(msg, type) {
    statusMessage.textContent = msg;
    statusMessage.style.color = type === 'success' ? 'var(--success)' : 'var(--danger)';
    statusMessage.classList.add('visible');

    setTimeout(() => {
        statusMessage.classList.remove('visible');
    }, 3000);
}
