// KONFIGURASI
const API_URL = 'http://localhost/showroom-project/api';

// FORMATTER RUPIAH
const fmt = (n) => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', minimumFractionDigits:0}).format(n);

// AUTH HEADER HELPER
const getAuth = () => {
    const token = localStorage.getItem('token');
    if(!token) { 
        console.warn("Token tidak ditemukan, memaksa logout.");
        return null; 
    }
    return { 
        'Authorization': `Bearer ${token}`, 
        'Content-Type': 'application/json' 
    };
};

// EVENT LISTENER UTAMA
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    
    // Cek Login
    if(token) {
        try {
            // Decode token sederhana untuk ambil nama user
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            
            document.getElementById('welcome-message').innerHTML = `Selamat Datang, <span class="text-secondary">${payload.data.name}</span>`;
            showApp(); // Tampilkan Dashboard
        } catch(e) {
            console.error("Token Invalid:", e);
            logout();
        }
    } else {
        showLogin();
    }

    setupEventListeners();
});

function showLogin() {
    document.getElementById('login-modal').classList.remove('hidden');
    document.getElementById('app-container').classList.add('hidden');
}

function showApp() {
    document.getElementById('login-modal').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    loadAllData(); // MUAT SEMUA DATA
}

function logout() {
    localStorage.removeItem('token');
    location.reload();
}

// ==========================================
// 1. LOAD SEMUA DATA
// ==========================================
function loadAllData() {
    console.log("Memulai memuat data...");
    fetchCars();
    fetchCustomers();
    fetchEmployees();
    fetchInsurances();
    fetchSales();
    loadDropdowns();
}

// ==========================================
// 2. FUNGSI FETCH & RENDER (SATU PER SATU)
// ==========================================

// --- CARS ---
async function fetchCars() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/cars.php`, {headers});
        const json = await res.json();
        
        if(json.success) {
            const container = document.getElementById('car-list');
            if(json.data.length === 0) {
                container.innerHTML = '<p class="text-gray-500">Belum ada data mobil.</p>';
                return;
            }
            container.innerHTML = json.data.map(c => `
                <div class="bg-white rounded-lg shadow overflow-hidden relative group transition hover:-translate-y-1">
                    ${c.is_sold == 1 ? '<div class="absolute inset-0 bg-black/80 flex items-center justify-center text-white text-2xl font-bold z-10">TERJUAL</div>' : ''}
                    <img src="${c.image_url}" class="w-full h-48 object-cover ${c.is_sold==1?'grayscale':''}" onerror="this.src='https://via.placeholder.com/400'">
                    <div class="p-4">
                        <p class="text-xs text-gray-500 font-bold uppercase">${c.brand_name}</p>
                        <h3 class="font-bold text-xl mb-2">${c.model}</h3>
                        <p class="text-secondary font-bold">${fmt(c.price)}</p>
                        ${c.is_sold == 0 ? 
                            `<div class="mt-4 flex space-x-2">
                                <button onclick="openEditCar(${c.id})" class="flex-1 bg-primary text-white py-2 rounded text-xs font-bold">EDIT</button>
                                <button onclick="openSaleModal(${c.id}, '${c.model}', ${c.price})" class="flex-1 bg-green-600 text-white py-2 rounded text-xs font-bold">JUAL</button>
                             </div>` : 
                             `<button class="mt-4 w-full bg-gray-200 text-gray-500 py-2 rounded text-xs font-bold cursor-not-allowed">UNIT TERJUAL</button>`
                        }
                    </div>
                </div>
            `).join('');
        }
    } catch(e) { console.error("Error fetch cars:", e); }
}

// --- CUSTOMERS ---
async function fetchCustomers() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/customers.php`, {headers});
        const json = await res.json();
        if(json.success) {
            document.getElementById('customer-list').innerHTML = json.data.map(c => `
                <div class="p-4 border-b bg-white flex justify-between items-center">
                    <div>
                        <p class="font-bold text-primary">${c.name}</p>
                        <p class="text-xs text-gray-500">${c.email} | ${c.phone}</p>
                    </div>
                    <div>
                        <button onclick="openEditCustomer(${c.id})" class="text-blue-600 font-bold text-sm mr-2">Edit</button>
                        <button onclick="deleteData('customers', ${c.id})" class="text-red-600 font-bold text-sm">Hapus</button>
                    </div>
                </div>
            `).join('');
        }
    } catch(e) { console.error("Error fetch customers:", e); }
}

// --- EMPLOYEES ---
async function fetchEmployees() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/employees.php`, {headers});
        const json = await res.json();
        if(json.success) {
            document.getElementById('employee-list').innerHTML = json.data.map(e => `
                <div class="p-4 border-b bg-white flex justify-between items-center">
                    <div>
                        <p class="font-bold text-primary">${e.name}</p>
                        <p class="text-xs text-gray-500">${e.position} | ${e.email}</p>
                    </div>
                    <div>
                        <button onclick="openEditEmployee(${e.id})" class="text-blue-600 font-bold text-sm mr-2">Edit</button>
                        <button onclick="deleteData('employees', ${e.id})" class="text-red-600 font-bold text-sm">Hapus</button>
                    </div>
                </div>
            `).join('');
        }
    } catch(e) { console.error("Error fetch employees:", e); }
}

// --- INSURANCES ---
async function fetchInsurances() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/insurances.php`, {headers});
        const json = await res.json();
        if(json.success) {
            document.getElementById('insurance-list').innerHTML = json.data.map(i => `
                <div class="bg-white p-4 rounded shadow border-l-4 border-secondary">
                    <h3 class="font-bold text-lg text-primary">${i.name}</h3>
                    <p class="text-xs uppercase text-gray-500 mb-2">${i.provider}</p>
                    <p class="text-xl font-bold text-secondary">${fmt(i.cost)}</p>
                </div>
            `).join('');
        }
    } catch(e) { console.error("Error fetch insurances:", e); }
}

// --- SALES ---
async function fetchSales() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/sales.php`, {headers});
        const json = await res.json();
        if(json.success) {
            document.getElementById('sale-list').innerHTML = `
            <table class="w-full text-sm text-left text-gray-500">
                <thead class="bg-gray-100 text-xs uppercase"><tr><th class="px-4 py-2">Mobil</th><th>Pelanggan</th><th>Sales</th><th>Asuransi</th><th>Total</th></tr></thead>
                <tbody>${json.data.map(s => `
                    <tr class="border-b bg-white">
                        <td class="px-4 py-2 font-bold text-primary">${s.car_brand || ''} ${s.car_model || '(Dihapus)'}</td>
                        <td class="px-4 py-2">${s.customer_name}</td>
                        <td class="px-4 py-2">${s.employee_name}</td>
                        <td class="px-4 py-2 text-blue-600">${s.insurance_name || '-'}</td>
                        <td class="px-4 py-2 font-bold text-secondary">${fmt(s.total_price)}</td>
                    </tr>
                `).join('')}</tbody>
            </table>`;
        }
    } catch(e) { console.error("Error fetch sales:", e); }
}

// ==========================================
// 3. DROPDOWNS & MODAL LOGIC
// ==========================================

async function loadDropdowns() {
    const headers = getAuth(); if(!headers) return;
    try {
        // Gunakan Promise.all agar paralel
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
        
    } catch(e) { console.error("Gagal load dropdowns:", e); }
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errBox = document.getElementById('login-error-message');

        try {
            const res = await fetch(`${API_URL}/login.php`, {
                method: 'POST', body: JSON.stringify({email, password})
            });
            const data = await res.json();
            if(data.success) {
                localStorage.setItem('token', data.token);
                location.reload();
            } else {
                errBox.innerText = data.message;
                errBox.classList.remove('hidden');
            }
        } catch(err) { 
            errBox.innerText = "Server Error / Koneksi Gagal"; 
            errBox.classList.remove('hidden'); 
        }
    });

    // Toggle Password
    const togglePwd = document.getElementById('toggle-password');
    if(togglePwd) {
        togglePwd.addEventListener('click', () => {
            const input = document.getElementById('login-password');
            input.type = input.type === 'password' ? 'text' : 'password';
        });
    }

    // Logout
    document.getElementById('logout-btn').addEventListener('click', logout);

    // Tombol Buka Modal (Tambah Data)
    document.getElementById('show-add-car-modal-btn').onclick = () => openModal('car-modal', 'car-form', 'Tambah Mobil');
    document.getElementById('show-add-customer-modal-btn').onclick = () => openModal('customer-modal', 'customer-form', 'Tambah Pelanggan');
    document.getElementById('show-add-employee-modal-btn').onclick = () => openModal('employee-modal', 'employee-form', 'Tambah Karyawan');

    // Tombol Tutup Modal (Cancel)
    document.querySelectorAll('[id^="cancel-"]').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('div[id$="-modal"]').classList.add('hidden');
        });
    });

    // Submit Forms
    document.getElementById('car-form').addEventListener('submit', handleCarSubmit);
    document.getElementById('customer-form').addEventListener('submit', handleCustomerSubmit);
    document.getElementById('employee-form').addEventListener('submit', handleEmployeeSubmit);
    document.getElementById('sale-form').addEventListener('submit', handleSaleSubmit);
}

// ==========================================
// 4. FORM HANDLERS & ACTIONS
// ==========================================

function openModal(modalId, formId, title) {
    document.getElementById(formId).reset();
    document.getElementById(formId.replace('form','id')).value = '';
    document.getElementById(modalId+'-title').innerText = title;
    document.getElementById(modalId).classList.remove('hidden');
}

// --- HELPER EDIT (IMPLEMENTASI LENGKAP) ---
window.openEditCar = async (id) => {
    const res = await fetch(`${API_URL}/cars.php?id=${id}`, {headers: getAuth()});
    const data = (await res.json()).data;
    document.getElementById('car-id').value = data.id;
    document.getElementById('car-brand_id').value = data.brand_id;
    document.getElementById('car-model').value = data.model;
    document.getElementById('car-year').value = data.year;
    document.getElementById('car-price').value = data.price;
    document.getElementById('car-color').value = data.color;
    document.getElementById('car-image_url').value = data.image_url;
    
    document.getElementById('car-modal-title').innerText = 'Edit Mobil';
    document.getElementById('car-modal').classList.remove('hidden');
}

window.openEditCustomer = async (id) => {
    const res = await fetch(`${API_URL}/customers.php?id=${id}`, {headers: getAuth()});
    const data = (await res.json()).data;
    document.getElementById('customer-id').value = data.id;
    document.getElementById('customer-name').value = data.name;
    document.getElementById('customer-email').value = data.email;
    document.getElementById('customer-phone').value = data.phone;
    document.getElementById('customer-address').value = data.address;
    document.getElementById('customer-join-date').value = data.join_date;

    document.getElementById('customer-modal-title').innerText = 'Edit Pelanggan';
    document.getElementById('customer-modal').classList.remove('hidden');
}

window.openEditEmployee = async (id) => {
    const res = await fetch(`${API_URL}/employees.php?id=${id}`, {headers: getAuth()});
    const data = (await res.json()).data;
    document.getElementById('employee-id').value = data.id;
    document.getElementById('employee-name').value = data.name;
    document.getElementById('employee-position').value = data.position;
    document.getElementById('employee-email').value = data.email;
    document.getElementById('employee-phone').value = data.phone;
    document.getElementById('employee-hire-date').value = data.hire_date;

    document.getElementById('employee-modal-title').innerText = 'Edit Karyawan';
    document.getElementById('employee-modal').classList.remove('hidden');
}

// --- HELPER DELETE ---
window.deleteData = async (endpoint, id) => {
    if(confirm("Yakin hapus data ini?")) {
        const res = await fetch(`${API_URL}/${endpoint}.php?id=${id}`, {method: 'DELETE', headers: getAuth()});
        const json = await res.json();
        if(json.success) loadAllData(); else alert(json.message);
    }
}

// --- SALE HANDLERS ---
window.openSaleModal = (id, name, price) => {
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
        insurance_id: document.getElementById('sid-ins').value,
        payment_method: document.getElementById('spay').value,
        total_price: document.getElementById('stotal').value,
        sale_date: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    
    const res = await fetch(`${API_URL}/sales.php`, {method: 'POST', headers: getAuth(), body: JSON.stringify(body)});
    const json = await res.json();
    if(json.success) {
        // Update car status
        await fetch(`${API_URL}/cars.php?id=${body.car_id}`, {method: 'PUT', headers: getAuth(), body: JSON.stringify({is_sold: 1})});
        alert("Transaksi Sukses!");
        document.getElementById('sale-modal').classList.add('hidden');
        loadAllData();
    } else {
        alert("Gagal: " + json.message);
    }
}

// --- SUBMIT HANDLERS UMUM ---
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
}

async function sendData(endpoint, method, body, id=null) {
    const url = id ? `${API_URL}/${endpoint}.php?id=${id}` : `${API_URL}/${endpoint}.php`;
    const res = await fetch(url, {method: method, headers: getAuth(), body: JSON.stringify(body)});
    const json = await res.json();
    if(json.success) loadAllData(); else alert(json.message);
}