// File: js/app.js (Perbaikan Kalkulasi Total Visual)

const API_URL = 'http://localhost/showroom-project/api';
const fmt = (n) => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', minimumFractionDigits:0}).format(n);

const getAuth = () => {
    const token = localStorage.getItem('token');
    if(!token) { 
        console.warn("Token tidak ditemukan, memaksa logout.");
        logout(); return null; 
    }
    return { 
        'Authorization': `Bearer ${token}`, 
        'Content-Type': 'application/json' 
    };
};

document.addEventListener('DOMContentLoaded', () => {
    checkLogin();
    setupEventListeners();
});

function checkLogin() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            document.getElementById('welcome-message').innerHTML = `Selamat Datang, <span class="text-secondary">${payload.data.name}</span>`;
            showApp();
        } catch(e) { console.error("Token rusak:", e); showLogin(); }
    } else { showLogin(); }
}

function showLogin() {
    document.getElementById('login-modal').classList.remove('hidden');
    document.getElementById('app-container').classList.add('hidden');
}

function showApp() {
    document.getElementById('login-modal').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    loadAllData();
}

function logout() {
    localStorage.removeItem('token');
    location.reload();
}

function loadAllData() {
    console.log("Memulai memuat semua data...");
    fetchCars();
    fetchCustomers();
    fetchEmployees();
    fetchInsurances();
    fetchSales();
    loadDropdowns();
}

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
            console.error("Error Login:", err);
            errBox.innerText = "Gagal terhubung ke server. Pastikan XAMPP berjalan."; 
            errBox.classList.remove('hidden'); 
        }
    });

    // Toggle Password
    const togglePwd = document.getElementById('toggle-password');
    const pwdInput = document.getElementById('login-password');
    const eyeIcon = document.getElementById('eye-icon');
    if(togglePwd) {
        togglePwd.addEventListener('click', () => {
            const type = pwdInput.getAttribute('type') === 'password' ? 'text' : 'password';
            pwdInput.setAttribute('type', type);
            if(type === 'text') {
                eyeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />';
                togglePwd.classList.add('text-secondary');
            } else {
                eyeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />';
                togglePwd.classList.remove('text-secondary');
            }
        });
    }

    // Logout
    document.getElementById('logout-btn').addEventListener('click', logout);

    // Buka Modal (Tambah Data)
    document.getElementById('show-add-car-modal-btn').onclick = () => openModal('car-modal', 'car-form', 'Tambah Mobil');
    document.getElementById('show-add-customer-modal-btn').onclick = () => openModal('customer-modal', 'customer-form', 'Tambah Pelanggan');
    document.getElementById('show-add-employee-modal-btn').onclick = () => openModal('employee-modal', 'employee-form', 'Tambah Karyawan');

    // Tombol Tutup Modal (Cancel)
    document.querySelectorAll('[id^="cancel-"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('div[id$="-modal"]').classList.add('hidden');
        });
    });

    // Submit Forms
    document.getElementById('car-form').addEventListener('submit', handleCarSubmit);
    document.getElementById('customer-form').addEventListener('submit', handleCustomerSubmit);
    document.getElementById('employee-form').addEventListener('submit', handleEmployeeSubmit);
    document.getElementById('sale-form').addEventListener('submit', handleSaleSubmit);

    // [PERBAIKAN] Tambahkan Event Listener ke Dropdown Asuransi
    document.getElementById('sid-ins').addEventListener('change', updateSaleTotal);
}

// [BARU] Fungsi untuk update total harga di modal secara visual
function updateSaleTotal() {
    const saleForm = document.getElementById('sale-form');
    // Ambil harga dasar mobil (kita simpan di form saat membuka modal)
    const basePrice = parseFloat(saleForm.dataset.basePrice || 0);

    const insuranceSelect = document.getElementById('sid-ins');
    const selectedOption = insuranceSelect.options[insuranceSelect.selectedIndex];
    // Ambil biaya asuransi dari 'data-cost'
    const insuranceCost = parseFloat(selectedOption.dataset.cost || 0);

    const newTotal = basePrice + insuranceCost;
    document.getElementById('stotal').value = newTotal;
}

// ==========================================
// FUNGSI FETCH & RENDER (LENGKAP)
// ==========================================

// --- CARS ---
async function fetchCars() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/cars.php`, {headers});
        const json = await res.json();
        if(json.success) {
            const container = document.getElementById('car-list');
            if(!json.data || json.data.length === 0) {
                container.innerHTML = '<p class="col-span-3 text-center text-gray-500">Belum ada data mobil.</p>';
                return;
            }
            container.innerHTML = json.data.map(c => `
                <div class="bg-white rounded-lg shadow-lg overflow-hidden relative group transition hover:-translate-y-1">
                    ${c.is_sold == 1 ? '<div class="absolute inset-0 bg-black/80 flex items-center justify-center text-white text-2xl font-bold z-10 border-4 border-white m-4 tracking-widest">TERJUAL</div>' : ''}
                    <img src="${c.image_url}" class="w-full h-56 object-cover ${c.is_sold==1?'grayscale':''}" onerror="this.src='https://via.placeholder.com/400'">
                    <div class="p-5">
                        <p class="text-xs text-gray-500 font-bold uppercase mb-1">${c.brand_name || 'Tanpa Merek'}</p>
                        <h3 class="font-bold text-xl text-primary mb-2 truncate">${c.model}</h3>
                        <p class="text-secondary font-bold text-lg">${fmt(c.price)}</p>
                        ${c.is_sold == 0 ? 
                            `<div class="mt-4 flex space-x-2">
                                <button onclick="openEditCar(${c.id})" class="flex-1 bg-primary text-white py-2 rounded text-xs font-bold hover:bg-blue-900">EDIT</button>
                                <button onclick="openSaleModal(${c.id}, '${c.brand_name} ${c.model}', ${c.price})" class="flex-1 bg-green-600 text-white py-2 rounded text-xs font-bold hover:bg-green-700">JUAL</button>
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
            document.getElementById('customer-list').innerHTML = renderTable(
                json.data || [], 
                ['Nama', 'Email', 'Telepon', 'Aksi'], 
                (c) => `
                    <td class="px-6 py-4 font-bold text-primary">${c.name}</td>
                    <td class="px-6 py-4 text-gray-600">${c.email}</td>
                    <td class="px-6 py-4">${c.phone}</td>
                    <td class="px-6 py-4 text-right">
                        <button onclick="openEditCustomer(${c.id})" class="text-blue-600 font-bold mr-3">Edit</button>
                        <button onclick="deleteData('customers', ${c.id})" class="text-red-600 font-bold">Hapus</button>
                    </td>
                `
            );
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
            document.getElementById('employee-list').innerHTML = renderTable(
                json.data || [], 
                ['Nama', 'Posisi', 'Email', 'Aksi'], 
                (e) => `
                    <td class="px-6 py-4 font-bold text-primary">${e.name}</td>
                    <td class="px-6 py-4"><span class="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">${e.position}</span></td>
                    <td class="px-6 py-4 text-gray-600">${e.email}</td>
                    <td class="px-6 py-4 text-right">
                        <button onclick="openEditEmployee(${e.id})" class="text-blue-600 font-bold mr-3">Edit</button>
                        <button onclick="deleteData('employees', ${e.id})" class="text-red-600 font-bold">Hapus</button>
                    </td>
                `
            );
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
            document.getElementById('insurance-list').innerHTML = (json.data || []).map(i => `
                <div class="bg-white p-5 rounded-lg shadow border-t-4 border-secondary">
                    <h3 class="font-bold text-lg text-primary">${i.name}</h3>
                    <p class="text-xs uppercase text-gray-500 mb-2">${i.provider}</p>
                    <p class="text-2xl font-bold text-secondary">${fmt(i.cost)}</p>
                </div>
            `).join('');
        }
    } catch(e) { console.error("Error fetch insurances:", e); }
}

// --- SALES (FIXED) ---
async function fetchSales() {
    const headers = getAuth(); if(!headers) return;
    try {
        const res = await fetch(`${API_URL}/sales.php`, {headers});
        const json = await res.json();
        
        if(json.success) {
            const salesData = json.data || [];
            document.getElementById('sale-list').innerHTML = renderTable(
                salesData,
                ['Mobil', 'Pelanggan', 'Sales', 'Asuransi', 'Total'],
                (s) => `
                    <td class="px-6 py-4 font-bold text-primary">
                        ${s.brand_name || ''} ${s.car_model || '<span class="text-red-500 italic">(Unit Dihapus)</span>'}
                    </td>
                    <td class="px-6 py-4">
                        ${s.customer_name || '<span class="text-red-500 text-xs italic">Terhapus</span>'}
                    </td>
                    <td class="px-6 py-4">
                        ${s.employee_name || '<span class="text-red-500 text-xs italic">Terhapus</span>'}
                    </td>
                    <td class="px-6 py-4 text-blue-600">
                        ${s.insurance_name || '-'}
                    </td>
                    <td class="px-6 py-4 font-bold text-secondary">
                        ${fmt(s.total_price)}
                    </td>
                `
            );
        }
    } catch(e) { 
        console.error("Error fetch sales:", e); 
        document.getElementById('sale-list').innerHTML = `<p class="text-red-500 p-4">Gagal memuat riwayat transaksi.</p>`;
    }
}

// ==========================================
// 4. MODAL & FORM LOGIC
// ==========================================

async function loadDropdowns() {
    const headers = getAuth(); if(!headers) return;
    try {
        const [brands, custs, emps, ins] = await Promise.all([
            fetch(`${API_URL}/brands.php`, {headers}).then(r=>r.json()),
            fetch(`${API_URL}/customers.php`, {headers}).then(r=>r.json()),
            fetch(`${API_URL}/employees.php`, {headers}).then(r=>r.json()),
            fetch(`${API_URL}/insurances.php`, {headers}).then(r=>r.json())
        ]);

        if(brands.success) document.getElementById('car-brand_id').innerHTML = brands.data.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
        if(custs.success) document.getElementById('sid-cust').innerHTML = '<option value="">Pilih...</option>' + custs.data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        if(emps.success) document.getElementById('sid-emp').innerHTML = '<option value="">Pilih...</option>' + emps.data.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
        
        // [PERBAIKAN] Tambahkan data-cost ke opsi asuransi
        if(ins.success) document.getElementById('sid-ins').innerHTML = '<option value="" data-cost="0">Tanpa Asuransi</option>' + ins.data.map(i => 
            `<option value="${i.id}" data-cost="${i.cost}">${i.name} (+${fmt(i.cost)})</option>`
        ).join('');
        
    } catch(e) { console.error("Gagal load dropdowns:", e); }
}

// --- Open/Close Modals ---
function openModal(modalId, formId, title) {
    document.getElementById(formId).reset();
    document.getElementById(formId.replace('form','id')).value = '';
    document.getElementById(modalId+'-title').innerText = title;
    document.getElementById(modalId).classList.remove('hidden');
}

window.openSaleModal = (id, name, price) => {
    document.getElementById('sale-form').reset();
    document.getElementById('sid-car').value = id;
    document.getElementById('sname-car').innerText = name;
    
    // [PERBAIKAN] Simpan harga dasar mobil di form
    document.getElementById('sale-form').dataset.basePrice = price;
    // Set total awal = harga mobil
    document.getElementById('stotal').value = price; 
    
    document.getElementById('sale-modal').classList.remove('hidden');
}

// --- Edit Handlers ---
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

// --- Submit Handlers ---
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

async function handleSaleSubmit(e) {
    e.preventDefault();
    const body = {
        car_id: document.getElementById('sid-car').value,
        customer_id: document.getElementById('sid-cust').value,
        employee_id: document.getElementById('sid-emp').value,
        insurance_id: document.getElementById('sid-ins').value || null,
        payment_method: document.getElementById('spay').value,
        // [PERBAIKAN] Kirim total yang sudah di-update di form
        total_price: document.getElementById('stotal').value, 
        sale_date: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    
    if(!body.customer_id || !body.employee_id) {
        alert("Harap pilih Pelanggan dan Sales.");
        return;
    }
    
    const res = await sendData('sales', 'POST', body);
    if(res.success) {
        // Update status mobil jadi terjual
        await sendData('cars', 'PUT', {is_sold: 1}, body.car_id);
        alert("Transaksi Sukses!");
        document.getElementById('sale-modal').classList.add('hidden');
    }
}

// ==========================================
// 5. HELPER GENERIC (KIRIM & HAPUS DATA)
// ==========================================

async function sendData(endpoint, method, body, id=null) {
    const url = id ? `${API_URL}/${endpoint}.php?id=${id}` : `${API_URL}/${endpoint}.php`;
    try {
        const res = await fetch(url, {method, headers: getAuth(), body: JSON.stringify(body)});
        const json = await res.json();
        if(!json.success) alert("Gagal: " + json.message);
        loadAllData(); // Refresh semua data setelah aksi
        return json;
    } catch(e) {
        console.error(`Gagal sendData ke ${endpoint}:`, e);
    }
}

window.deleteData = async (endpoint, id) => {
    if(confirm("Yakin hapus data ini? (Data penjualan terkait mungkin mencegah penghapusan)")) {
        try {
            const res = await fetch(`${API_URL}/${endpoint}.php?id=${id}`, {method: 'DELETE', headers: getAuth()});
            const json = await res.json();
            if(!json.success) alert("Gagal: " + json.message);
            loadAllData(); // Refresh semua
        } catch(e) {
            console.error(`Gagal deleteData ${endpoint}:`, e);
        }
    }
}

// Helper Render Tabel
function renderTable(data, headers, rowMapper) {
    if(!data || !data.length) return '<p class="p-6 text-gray-500 text-center">Belum ada data.</p>';
    return `
    <div class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-500">
            <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                <tr>${headers.map(h => `<th class="px-6 py-3">${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
                ${data.map(item => `<tr class="bg-white border-b hover:bg-gray-50">${rowMapper(item)}</tr>`).join('')}
            </tbody>
        </table>
    </div>`;
}