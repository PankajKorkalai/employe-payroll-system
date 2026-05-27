// Global Configuration & API Endpoints
const API_EMPLOYEE_SERVICE = 'http://localhost:8081';
const API_ATTENDANCE_SERVICE = 'http://localhost:8083';
const API_PAYSLIP_SERVICE = 'http://localhost:8082';

// DOM Elements
const navButtons = document.querySelectorAll('.nav-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const currentTabTitle = document.getElementById('current-tab-title');
const currentTabDesc = document.getElementById('current-tab-desc');
const empCountStat = document.getElementById('stat-emp-count');
const toastContainer = document.getElementById('toast-container');

// Forms & Inputs
const employeeForm = document.getElementById('employee-form');
const attendanceForm = document.getElementById('attendance-form');
const calculateForm = document.getElementById('calculate-form');
const attEmpSelect = document.getElementById('att-emp-select');
const calcEmpSelect = document.getElementById('calc-emp-select');

// Directory Tables
const directoryEmpTableBody = document.querySelector('#directory-emp-table tbody');
const directoryAttTableBody = document.querySelector('#directory-att-table tbody');
const refreshEmpBtn = document.getElementById('refresh-emp-btn');
const refreshAttBtn = document.getElementById('refresh-att-btn');

// Payslip Elements
const payslipPlaceholder = document.getElementById('payslip-placeholder');
const payslipSheet = document.getElementById('payslip-sheet');
const printBtn = document.getElementById('print-payslip-btn');

// Initialize State
let registeredEmployees = [];

// App Startup
document.addEventListener('DOMContentLoaded', () => {
    setupTabNavigation();
    syncSystemData();
    
    // Bind Action Listeners
    employeeForm.addEventListener('submit', handleEmployeeRegistration);
    attendanceForm.addEventListener('submit', handleAttendanceLogging);
    calculateForm.addEventListener('submit', handlePayslipCalculation);
    
    refreshEmpBtn.addEventListener('click', loadEmployeesList);
    refreshAttBtn.addEventListener('click', loadAttendanceRecordsList);
    printBtn.addEventListener('click', () => window.print());
});

// 1. Sleek Navigation Handler
function setupTabNavigation() {
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            // Toggle buttons
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Toggle panels
            tabPanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === `tab-${targetTab}`) {
                    panel.classList.add('active');
                }
            });
            
            // Update Headers
            updateHeaderDetails(targetTab);
        });
    });
}

function updateHeaderDetails(tab) {
    const details = {
        employees: {
            title: "Employee Registry",
            desc: "Register new recruits and configure dynamic base salary profiles"
        },
        attendance: {
            title: "Attendance Registry",
            desc: "Record monthly logs representing working vs missing cycles"
        },
        payslip: {
            title: "Payslip Orchestration Hub",
            desc: "Run atomic calculations dynamically combining remote microservices data"
        },
        directory: {
            title: "Database Control & Synced Directory",
            desc: "Inspect localized storage data retrieved across external services"
        }
    };
    
    if (details[tab]) {
        currentTabTitle.textContent = details[tab].title;
        currentTabDesc.textContent = details[tab].desc;
    }
}

// 2. Synchronize Data Across Modules
function syncSystemData() {
    loadEmployeesList();
    loadAttendanceRecordsList();
}

async function loadEmployeesList() {
    try {
        const response = await fetch(`${API_EMPLOYEE_SERVICE}/api/employees`);
        if (!response.ok) throw new Error("Could not reach Employee Service.");
        
        registeredEmployees = await response.json();
        
        // Update stats
        empCountStat.textContent = registeredEmployees.length;
        
        // Update dropdown lists
        populateDropdowns(registeredEmployees);
        
        // Populate registry table
        populateEmployeeTable(registeredEmployees);
        
    } catch (err) {
        showToast(`Failed to load employee list: ${err.message}`, 'error');
    }
}

async function loadAttendanceRecordsList() {
    try {
        const response = await fetch(`${API_ATTENDANCE_SERVICE}/api/attendance`);
        if (!response.ok) throw new Error("Could not reach Attendance Service.");
        
        const attendanceLogs = await response.json();
        populateAttendanceTable(attendanceLogs);
        
    } catch (err) {
        showToast(`Failed to load attendance list: ${err.message}`, 'error');
    }
}

// Populate Selector Elements
function populateDropdowns(employees) {
    // Clear lists, keep default
    attEmpSelect.innerHTML = '<option value="">-- Choose Employee --</option>';
    calcEmpSelect.innerHTML = '<option value="">-- Choose Employee --</option>';
    
    employees.forEach(emp => {
        const optionHTML = `<option value="${emp.employeeId}">${emp.name} (${emp.employeeId})</option>`;
        attEmpSelect.insertAdjacentHTML('beforeend', optionHTML);
        calcEmpSelect.insertAdjacentHTML('beforeend', optionHTML);
    });
}

// Populate Employee Directory Table
function populateEmployeeTable(employees) {
    if (employees.length === 0) {
        directoryEmpTableBody.innerHTML = '<tr><td colspan="6" class="text-center italic">No employee data synchronized yet</td></tr>';
        return;
    }
    
    directoryEmpTableBody.innerHTML = '';
    employees.forEach(emp => {
        const row = `
            <tr>
                <td class="bold text-accent">${emp.employeeId}</td>
                <td>${emp.name}</td>
                <td>${emp.email}</td>
                <td>${emp.department || '-'}</td>
                <td>${emp.designation || '-'}</td>
                <td>$${emp.dailyRate.toFixed(2)}</td>
            </tr>
        `;
        directoryEmpTableBody.insertAdjacentHTML('beforeend', row);
    });
}

// Populate Attendance Registry Table
function populateAttendanceTable(records) {
    if (records.length === 0) {
        directoryAttTableBody.innerHTML = '<tr><td colspan="5" class="text-center italic">No attendance records mapped yet</td></tr>';
        return;
    }
    
    directoryAttTableBody.innerHTML = '';
    records.forEach(rec => {
        const row = `
            <tr>
                <td class="bold text-accent">${rec.employeeId}</td>
                <td>${rec.month}</td>
                <td>${rec.totalDays}</td>
                <td class="bold text-success">${rec.daysPresent}</td>
                <td class="bold text-danger">${rec.daysAbsent}</td>
            </tr>
        `;
        directoryAttTableBody.insertAdjacentHTML('beforeend', row);
    });
}

// 3. Form Submission Handlers

// A) POST Employee
async function handleEmployeeRegistration(e) {
    e.preventDefault();
    
    const payload = {
        employeeId: document.getElementById('emp-id').value.trim(),
        name: document.getElementById('emp-name').value.trim(),
        email: document.getElementById('emp-email').value.trim(),
        department: document.getElementById('emp-dept').value.trim() || null,
        designation: document.getElementById('emp-desg').value.trim() || null,
        dailyRate: parseFloat(document.getElementById('emp-rate').value)
    };
    
    try {
        const response = await fetch(`${API_EMPLOYEE_SERVICE}/api/employees`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (response.status === 491 || response.status === 409) {
            throw new Error("Employee with this ID already registered!");
        }
        
        if (!response.ok) throw new Error("Server rejected request.");
        
        const result = await response.json();
        showToast(`Successfully registered employee: ${result.name}`, 'success');
        
        // Reset form
        employeeForm.reset();
        
        // Synchronize UI
        syncSystemData();
        
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// B) POST Attendance
async function handleAttendanceLogging(e) {
    e.preventDefault();
    
    const payload = {
        employeeId: attEmpSelect.value,
        month: document.getElementById('att-month').value,
        totalDays: parseInt(document.getElementById('att-total').value),
        daysPresent: parseInt(document.getElementById('att-present').value),
        daysAbsent: parseInt(document.getElementById('att-total').value) - parseInt(document.getElementById('att-present').value)
    };
    
    try {
        const response = await fetch(`${API_ATTENDANCE_SERVICE}/api/attendance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) throw new Error("Server rejected record.");
        
        const result = await response.json();
        showToast(`Recorded attendance for ${result.employeeId} on ${result.month}`, 'success');
        
        // Reset Form
        attendanceForm.reset();
        document.getElementById('att-month').value = "2026-05";
        document.getElementById('att-total').value = "31";
        document.getElementById('att-present').value = "22";
        
        // Synchronize UI
        syncSystemData();
        
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// C) GET Orchestrated Payslip
async function handlePayslipCalculation(e) {
    e.preventDefault();
    
    const empId = calcEmpSelect.value;
    const month = document.getElementById('calc-month').value;
    
    try {
        const response = await fetch(`${API_PAYSLIP_SERVICE}/api/payslips/calculate/${empId}/${month}`);
        
        if (!response.ok) {
            const errorMsg = await response.text();
            throw new Error(errorMsg || "Failed to orchestrate calculation.");
        }
        
        const payslip = await response.json();
        
        // Render payslip parameters
        renderPayslipToSheet(payslip);
        
        // Show sheet, hide placeholder
        payslipPlaceholder.classList.add('hidden');
        payslipSheet.classList.remove('hidden');
        
        showToast(`Orchestration broker complete. Salary calculated successfully!`, 'success');
        
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// Injects variables into the beautifully styled payslip container
function renderPayslipToSheet(ps) {
    // Top meta
    document.getElementById('ps-meta-month').textContent = formatMonthString(ps.month);
    
    // Info block
    document.getElementById('ps-emp-id').textContent = ps.employeeId;
    document.getElementById('ps-emp-name').textContent = ps.name;
    document.getElementById('ps-emp-email').textContent = ps.email;
    document.getElementById('ps-emp-dept').textContent = ps.department || 'N/A';
    document.getElementById('ps-emp-desg').textContent = ps.designation || 'N/A';
    
    // Attendance
    document.getElementById('ps-att-total').textContent = ps.totalDays;
    document.getElementById('ps-att-present').textContent = ps.daysPresent;
    document.getElementById('ps-att-absent').textContent = ps.daysAbsent;
    
    // Compensation rates
    document.getElementById('ps-rate').textContent = `$${ps.dailyRate.toFixed(2)}`;
    document.getElementById('ps-factor').textContent = `${ps.daysPresent} Days @ $${ps.dailyRate.toFixed(2)} / Day`;
    
    // Accounting rows
    document.getElementById('ps-basic').textContent = `$${ps.basicSalaryEarned.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('ps-allowance').textContent = `+$${ps.allowances.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('ps-deduction').textContent = `-$${ps.deductions.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    // Final Net Salary
    document.getElementById('ps-net').textContent = `$${ps.netSalary.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Utility formatting month e.g. "2026-05" -> "MAY 2026"
function formatMonthString(monthStr) {
    if (!monthStr || !monthStr.includes('-')) return monthStr;
    const parts = monthStr.split('-');
    const year = parts[0];
    const monthIndex = parseInt(parts[1]) - 1;
    const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
    return `${months[monthIndex]} ${year}`;
}

// Universal UI Toasts
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-body">${message}</div>
    `;
    toastContainer.appendChild(toast);
    
    // Automatically fade out and remove
    setTimeout(() => {
        toast.style.animation = 'none';
        toast.offsetHeight; /* trigger reflow */
        toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-10px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}
