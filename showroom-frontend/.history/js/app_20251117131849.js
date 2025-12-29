// File: js/app.js

const API_URL = 'http://localhost/showroom-project/api';
const fmt = (n) => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', minimumFractionDigits:0}).format(n);

// [PENTING] Helper Auth Header yang lebih aman
const getAuth = () => {
    const token = localStorage.getItem('token');
    if(!token) { 
        console.warn("Token tidak ditemukan di LocalStorage");
        return null; 
    }
    return { 
        'Authorization': `Bearer ${token}`, 
        'Content-Type': 'application/json' 
    };
};

document.addEventListener('DOMContentLoaded', () => {
    if(localStorage.getItem('token')) {
        checkLoginAndShowApp();
    } else {
        showLogin();
    }
    setupListeners();
});

// Cek validitas token sederhana (decode payload)
function checkLoginAndShowApp() {
    const token = localStorage.getItem('token');
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        // Tampilkan nama user
        const welcomeMsg = document.getElementById('welcome-message');
        if(welcomeMsg) welcomeMsg.innerHTML = `Selamat Datang, <span class="text-secondary">${payload.data.name}</span>`;
        
        showApp();
    } catch(e) { 
        console.error("Token rusak:", e);
        showLogin(); 
    }
}

function showLogin() {
    document.getElementById('login-modal').classList.remove('hidden');
    document.getElementById('app-container').classList.add('hidden');
}

function showApp() {
    document.getElementById('login-modal').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    loadAllData(); // Panggil fungsi load data
}

// ================= FETCH DATA =================

function loadAllData() {
    fetchCars();
    fetchCustomers();
    fetchEmployees();
    fetchSales();
    fetchInsurances();
    loadDropdowns();
}

// FETCH CARS
async function fetchCars() {
    const headers = getAuth();
    if(!headers) return showLogin();

    try {
        const res = await fetch(`${API_URL}/cars.php`, {headers});
        const result = await res.json();

        if(!result.success) {
            console.error("Gagal fetch cars:", result.message);
            return;
        }

        const cars = result.data || [];
        const container = document.getElementById('car-list');
        
        if(cars.length === 0) {
            container.innerHTML = '<p class="col-span-3 text-center text-gray-500">Belum ada data mobil.</p>';
            return;
        }

        container.innerHTML = cars.map(c => `
            <div class="bg-white rounded-lg shadow overflow-hidden relative group">
                ${c.is_sold==1 ? '<div class="absolute inset-0 bg-black/80 flex items-center justify-center text-white text-2xl font-bold z-10">TERJUAL</div>' : ''}
                <img src="${c.image_url}" class="w-full h-48 object-cover ${c.is_sold==1?'grayscale':''}" onerror="this.src='https://via.placeholder.com/400?text=No+Image'">
                <div class="p-4">
                    <p class="text-xs text-gray-500 font-bold">${c.brand_name || 'Unknown Brand'}</p>
                    <h3 class="font-bold text-xl mb-2">${c.model}</h3>
                    <p class="text-secondary font-bold">${fmt(c.price)}</p>
                    ${c.is_sold==0 ? 
                        `<div class="mt-4 flex space-x-2">
                            <button onclick="openEditCar(${c.id})" class="flex-1 bg-primary text-white py-2 rounded text-xs font-bold">EDIT</button>
                            <button onclick="openSale(${c.id}, '${c.model}', ${c.price})" class="flex-1 bg-green-600 text-white py-2 rounded text-xs font-bold">JUAL</button>
                         </div>` : 
                         `<button class="mt-4 w-full bg-gray-200 text-gray-500 py-2 rounded text-xs font-bold cursor-not-allowed">UNIT TERJUAL</button>`
                    }
                </div>
            </div>
        `).join('');

    } catch(e) { console.error(e); }
}

// FETCH LAINNYA (Disingkat agar muat, logika sama)
async function fetchSimpleList(endpoint, elementId, mapper) {
    const headers = getAuth();
    if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/${endpoint}.php`, {headers});
        const result = await res.json();
        if(result.success) {
            document.getElementById(elementId).innerHTML = (result.data||[]).map(mapper).join('');
        }
    } catch(e) { console.error(e); }
}

function fetchCustomers() {
    fetchSimpleList('customers', 'customer-list', c => `
        <div class="p-4 border-b flex justify-between items-center bg-white">
            <div><p class="font-bold text-primary">${c.name}</p><p class="text-xs text-gray-500">${c.email}</p></div>
            <div>
                <button onclick="openEditCustomer(${c.id})" class="text-blue-600 text-sm font-bold mr-2">Edit</button>
                <button onclick="deleteData('customers', ${c.id})" class="text-red-600 text-sm font-bold">Hapus</button>
            </div>
        </div>`
    );
}

function fetchEmployees() {
    fetchSimpleList('employees', 'employee-list', e => `
        <div class="p-4 border-b flex justify-between items-center bg-white">
            <div><p class="font-bold text-primary">${e.name}</p><p class="text-xs text-gray-500">${e.position}</p></div>
            <div>
                <button onclick="openEditEmployee(${e.id})" class="text-blue-600 text-sm font-bold mr-2">Edit</button>
                <button onclick="deleteData('employees', ${e.id})" class="text-red-600 text-sm font-bold">Hapus</button>
            </div>
        </div>`
    );
}

function fetchInsurances() {
    fetchSimpleList('insurances', 'insurance-list', i => `
        <div class="bg-white p-4 rounded shadow border-l-4 border-secondary">
            <h3 class="font-bold text-lg text-primary">${i.name}</h3>
            <p class="text-xs uppercase text-gray-500 mb-2">${i.provider}</p>
            <p class="text-xl font-bold text-secondary">${fmt(i.cost)}</p>
        </div>`
    );
}

async function fetchSales() {
    const headers = getAuth();
    if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/sales.php`, {headers});
        const result = await res.json();
        document.getElementById('sale-list').innerHTML = `
        <table class="w-full text-sm text-left text-gray-500">
            <thead class="bg-gray-100 text-xs uppercase"><tr><th class="px-4 py-2">Mobil</th><th>Pelanggan</th><th>Sales</th><th>Asuransi</th><th>Total</th></tr></thead>
            <tbody>${(result.data||[]).map(s => `
                <tr class="border-b bg-white"><td class="px-4 py-2 font-bold text-primary">${s.car_brand||''} ${s.car_model}</td><td>${s.customer_name}</td><td>${s.employee_name}</td><td>${s.insurance_name || '-'}</td><td class="font-bold text-secondary">${fmt(s.total_price)}</td></tr>
            `).join('')}</tbody>
        </table>`;
    } catch(e) { console.error(e); }
}

// ================= EVENT LISTENERS & LOGIC =================

function setupListeners() {
    // LOGIN
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errBox = document.getElementById('login-error-message');
        
        try {
            const res = await fetch(`${API_URL}/login.php`, {
                method: 'POST', 
                body: JSON.stringify({email, password})
            });
            const data = await res.json(); // Jika ini error, berarti bukan JSON (cek auth.php)
            
            if(data.success) {
                localStorage.setItem('token', data.token);
                checkLoginAndShowApp();
            } else {
                errBox.innerText = data.message;
                errBox.classList.remove('hidden');
            }
        } catch(err) { 
            console.error(err);
            errBox.innerText = "Login Gagal. Cek Console (F12)."; 
            errBox.classList.remove('hidden');
        }
    });

    // TOGGLE PASSWORD
    const togglePwd = document.getElementById('toggle-password');
    if(togglePwd){
        togglePwd.addEventListener('click', () => {
            const input = document.getElementById('login-password');
            input.type = input.type === 'password' ? 'text' : 'password';
        });
    }

    // LOGOUT
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token'); location.reload();
    });

    // MODAL HANDLERS
    document.querySelectorAll('[id^="cancel-"]').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('div[id$="-modal"]').classList.add('hidden');
        });
    });

    // OPEN MODALS
    document.getElementById('show-add-car-modal-btn').onclick = () => openModal('car-modal', 'car-form', 'Tambah Mobil');
    document.getElementById('show-add-customer-modal-btn').onclick = () => openModal('customer-modal', 'customer-form', 'Tambah Pelanggan');
    document.getElementById('show-add-employee-modal-btn').onclick = () => openModal('employee-modal', 'employee-form', 'Tambah Karyawan');

    // SUBMIT FORMS
    document.getElementById('car-form').addEventListener('submit', handleCarSubmit);
    document.getElementById('customer-form').addEventListener('submit', handleCustomerSubmit);
    document.getElementById('employee-form').addEventListener('submit', handleEmployeeSubmit);
    document.getElementById('sale-form').addEventListener('submit', handleSaleSubmit);
}

function openModal(modalId, formId, title) {
    document.getElementById(formId).reset();
    document.getElementById(formId.replace('form','id')).value = '';
    document.getElementById(modalId+'-title').innerText = title;
    document.getElementById(modalId).classList.remove('hidden');
}

// LOAD DROPDOWNS
async function loadDropdowns() {
    const headers = getAuth(); if(!headers) return;
    
    const [brands, custs, emps, ins] = await Promise.all([
        fetch(`${API_URL}/brands.php`, {headers}).then(r=>r.json()),
        fetch(`${API_URL}/customers.php`, {headers}).then(r=>r.json()),
        fetch(`${API_URL}/employees.php`, {headers}).then(r=>r.json()),
        fetch(`${API_URL}/insurances.php`, {headers}).then(r=>r.json())
    ]);

    if(brands.success) document.getElementById('car-brand_id').innerHTML = brands.data.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    if(custs.success) document.getElementById('sid-cust').innerHTML = '<option value="">Pilih...</option>' + custs.data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    if(emps.success) document.getElementById('sid-emp').innerHTML = '<option value="">Pilih...</option>' + emps.data.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    if(ins.success) document.getElementById('sid-ins').innerHTML = '<option value="">Tanpa Asuransi</option>' + ins.data.map(i => `<option value="${i.id}">${i.name} (+${fmt(i.cost)})</option>`).join('');
}

// --- HANDLERS SUBMIT ---

async function sendData(endpoint, method, body, id=null) {
    const url = id ? `${API_URL}/${endpoint}.php?id=${id}` : `${API_URL}/${endpoint}.php`;
    const res = await fetch(url, { method, headers: getAuth(), body: JSON.stringify(body) });
    const data = await res.json();
    if(!data.success) alert("Gagal: " + data.message);
    return data;
}

async function handleCarSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('car-id').value;
    const body = {
        brand_id: document.getElementById('car-brand_id').value,
        model: document.getElementById('car-model').value,
        year: document.getElementById('car-year').value,
        price: document.getElementById('car-price').value,
        color: document.getElementById('car-color').value,
        image_url: document.getElementById('car-image_url').value
    };
    await sendData('cars', id ? 'PUT' : 'POST', body, id);
    document.getElementById('car-modal').classList.add('hidden');
    loadAllData();
}

async function handleCustomerSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('customer-id').value;
    const body = {
        name: document.getElementById('customer-name').value,
        email: document.getElementById('customer-email').value,
        phone: document.getElementById('customer-phone').value,
        address: document.getElementById('customer-address').value,
        join_date: document.getElementById('customer-join-date').value
    };
    await sendData('customers', id ? 'PUT' : 'POST', body, id);
    document.getElementById('customer-modal').classList.add('hidden');
    loadAllData();
}

async function handleEmployeeSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('employee-id').value;
    const body = {
        name: document.getElementById('employee-name').value,
        position: document.getElementById('employee-position').value,
        email: document.getElementById('employee-email').value,
        phone: document.getElementById('employee-phone').value,
        hire_date: document.getElementById('employee-hire-date').value
    };
    await sendData('employees', id ? 'PUT' : 'POST', body, id);
    document.getElementById('employee-modal').classList.add('hidden');
    loadAllData();
}

// --- SALE HANDLER ---
window.openSale = (id, name, price) => {
    document.getElementById('sid-car').value = id;
    document.getElementById('sname-car').innerText = name;
    document.getElementById('stotal').value = price;
    document.getElementById('sale-modal').classList.remove('hidden');
}

async function handleSaleSubmit(e) {
    e.preventDefault();
    const body = {
        car_id: document.getElementById('sid-car').value,
        customer_id: document.getElementById('sid-cust').value,
        employee_id: document.getElementById('sid-emp').value,
        insurance_id: document.getElementById('sid-ins').value || null,
        payment_method: document.getElementById('spay').value,
        total_price: document.getElementById('stotal').value,
        sale_date: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    
    const res = await sendData('sales', 'POST', body);
    if(res.success) {
        await sendData('cars', 'PUT', {is_sold: 1}, body.car_id);
        alert("Transaksi Berhasil!");
        document.getElementById('sale-modal').classList.add('hidden');
        loadAllData();
    }
}

// --- EDIT & DELETE HELPERS ---
window.openEditCar = async (id) => { /* Implementasi ambil data by ID lalu isi form */ }
window.openEditCustomer = async (id) => { /* Implementasi ambil data by ID lalu isi form */ }
window.openEditEmployee = async (id) => { /* Implementasi ambil data by ID lalu isi form */ }

window.deleteData = async (endpoint, id) => {
    if(confirm("Yakin hapus data ini?")) {
        await sendData(endpoint, 'DELETE', {}, id);
        loadAllData();
    }
}