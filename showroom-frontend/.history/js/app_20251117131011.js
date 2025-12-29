const API_URL = 'http://localhost/showroom-project/api';
const fmt = (n) => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', minimumFractionDigits:0}).format(n);

// Helper Auth Header
const getAuth = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : null;
};

document.addEventListener('DOMContentLoaded', () => {
    checkLogin();
    setupListeners();
});

function checkLogin() {
    const token = localStorage.getItem('token');
    if (token) {
        // Ambil nama user dari token (payload)
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            document.getElementById('welcome-message').innerHTML = `Selamat Datang, <span class="text-secondary">${payload.data.name}</span>`;
            showApp();
        } catch(e) { showLogin(); }
    } else {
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
    loadAllData();
}

function setupListeners() {
    // LOGIN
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
                checkLogin();
            } else {
                errBox.innerText = data.message;
                errBox.classList.remove('hidden');
            }
        } catch(err) { 
            errBox.innerText = "Gagal terhubung ke server."; 
            errBox.classList.remove('hidden');
        }
    });

    // TOGGLE PASSWORD (FITUR MATA)
    const togglePwd = document.getElementById('toggle-password');
    const pwdInput = document.getElementById('login-password');
    const eyeIcon = document.getElementById('eye-icon');
    if(togglePwd){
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

    // LOGOUT
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token'); location.reload();
    });

    // MODAL HANDLERS (Tutup Modal)
    document.querySelectorAll('[id^="cancel-"]').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('div[id$="-modal"]').classList.add('hidden');
        });
    });

    // BUKA MODAL TAMBAH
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
    document.getElementById(formId.replace('form','id')).value = ''; // Reset ID
    document.getElementById(modalId+'-title').innerText = title;
    document.getElementById(modalId).classList.remove('hidden');
}

// ================= DATA LOADING =================

function loadAllData() {
    const headers = getAuth();
    if(!headers) return;

    // 1. Cars
    fetch(`${API_URL}/cars.php`, {headers}).then(r=>r.json()).then(res => {
        document.getElementById('car-list').innerHTML = (res.data||[]).map(c => `
            <div class="bg-white rounded shadow overflow-hidden relative group">
                ${c.is_sold==1 ? '<div class="absolute inset-0 bg-black/80 flex items-center justify-center text-white text-2xl font-bold z-10 border-4 border-white m-4 tracking-widest">TERJUAL</div>' : ''}
                <img src="${c.image_url}" class="w-full h-48 object-cover ${c.is_sold==1?'grayscale':''}">
                <div class="p-4">
                    <p class="text-xs text-gray-500 font-bold">${c.brand_name}</p>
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
    });

    // 2. Customers
    fetch(`${API_URL}/customers.php`, {headers}).then(r=>r.json()).then(res => {
        document.getElementById('customer-list').innerHTML = renderTable(res.data||[], ['Nama', 'Email', 'Telepon', 'Aksi'], (c) => `
            <td class="px-6 py-4 font-bold text-primary">${c.name}</td>
            <td class="px-6 py-4 text-gray-600">${c.email}</td>
            <td class="px-6 py-4">${c.phone}</td>
            <td class="px-6 py-4 text-right">
                <button onclick="openEditCustomer(${c.id})" class="text-blue-600 font-bold mr-3">Edit</button>
                <button onclick="deleteData('customers', ${c.id})" class="text-red-600 font-bold">Hapus</button>
            </td>
        `);
    });

    // 3. Employees
    fetch(`${API_URL}/employees.php`, {headers}).then(r=>r.json()).then(res => {
        document.getElementById('employee-list').innerHTML = renderTable(res.data||[], ['Nama', 'Posisi', 'Email', 'Aksi'], (e) => `
            <td class="px-6 py-4 font-bold text-primary">${e.name}</td>
            <td class="px-6 py-4"><span class="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">${e.position}</span></td>
            <td class="px-6 py-4 text-gray-600">${e.email}</td>
            <td class="px-6 py-4 text-right">
                <button onclick="openEditEmployee(${e.id})" class="text-blue-600 font-bold mr-3">Edit</button>
                <button onclick="deleteData('employees', ${e.id})" class="text-red-600 font-bold">Hapus</button>
            </td>
        `);
    });

    // 4. Insurances
    fetch(`${API_URL}/insurances.php`, {headers}).then(r=>r.json()).then(res => {
        document.getElementById('insurance-list').innerHTML = (res.data||[]).map(i => `
            <div class="bg-white p-5 rounded shadow border-t-4 border-secondary">
                <h3 class="font-bold text-lg text-primary">${i.name}</h3>
                <p class="text-xs uppercase text-gray-500 mb-2">${i.provider}</p>
                <p class="text-2xl font-bold text-secondary">${fmt(i.cost)}</p>
            </div>
        `).join('');
    });

    // 5. Sales
    fetch(`${API_URL}/sales.php`, {headers}).then(r=>r.json()).then(res => {
        document.getElementById('sale-list').innerHTML = renderTable(res.data||[], ['Mobil', 'Pelanggan', 'Sales', 'Total'], (s) => `
            <td class="px-6 py-4 font-bold text-primary">${s.car_brand} ${s.car_model}</td>
            <td class="px-6 py-4">${s.customer_name}</td>
            <td class="px-6 py-4">${s.employee_name}</td>
            <td class="px-6 py-4 font-bold text-secondary">${fmt(s.total_price)}</td>
        `);
    });

    loadDropdowns(headers);
}

// ================= LOGIKA CRUD & TRANSAKSI =================

async function loadDropdowns(headers) {
    const [brands, custs, emps, ins] = await Promise.all([
        fetch(`${API_URL}/brands.php`, {headers}).then(r=>r.json()),
        fetch(`${API_URL}/customers.php`, {headers}).then(r=>r.json()),
        fetch(`${API_URL}/employees.php`, {headers}).then(r=>r.json()),
        fetch(`${API_URL}/insurances.php`, {headers}).then(r=>r.json())
    ]);

    document.getElementById('car-brand_id').innerHTML = brands.data.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    document.getElementById('sid-cust').innerHTML = '<option value="">Pilih...</option>' + custs.data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    document.getElementById('sid-emp').innerHTML = '<option value="">Pilih...</option>' + emps.data.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    document.getElementById('sid-ins').innerHTML = '<option value="">Tanpa Asuransi</option>' + ins.data.map(i => `<option value="${i.id}">${i.name} (+${fmt(i.cost)})</option>`).join('');
}

// --- CARS ---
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

window.openEditCar = async (id) => {
    const car = (await (await fetch(`${API_URL}/cars.php?id=${id}`, {headers: getAuth()})).json()).data;
    document.getElementById('car-id').value = car.id;
    document.getElementById('car-brand_id').value = car.brand_id;
    document.getElementById('car-model').value = car.model;
    document.getElementById('car-year').value = car.year;
    document.getElementById('car-price').value = car.price;
    document.getElementById('car-color').value = car.color;
    document.getElementById('car-image_url').value = car.image_url;
    document.getElementById('car-modal-title').innerText = 'Edit Mobil';
    document.getElementById('car-modal').classList.remove('hidden');
}

// --- CUSTOMERS ---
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

window.openEditCustomer = async (id) => {
    const c = (await (await fetch(`${API_URL}/customers.php?id=${id}`, {headers: getAuth()})).json()).data;
    document.getElementById('customer-id').value = c.id;
    document.getElementById('customer-name').value = c.name;
    document.getElementById('customer-email').value = c.email;
    document.getElementById('customer-phone').value = c.phone;
    document.getElementById('customer-address').value = c.address;
    document.getElementById('customer-join-date').value = c.join_date;
    document.getElementById('customer-modal-title').innerText = 'Edit Pelanggan';
    document.getElementById('customer-modal').classList.remove('hidden');
}

// --- EMPLOYEES ---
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

window.openEditEmployee = async (id) => {
    const e = (await (await fetch(`${API_URL}/employees.php?id=${id}`, {headers: getAuth()})).json()).data;
    document.getElementById('employee-id').value = e.id;
    document.getElementById('employee-name').value = e.name;
    document.getElementById('employee-position').value = e.position;
    document.getElementById('employee-email').value = e.email;
    document.getElementById('employee-phone').value = e.phone;
    document.getElementById('employee-hire-date').value = e.hire_date;
    document.getElementById('employee-modal-title').innerText = 'Edit Karyawan';
    document.getElementById('employee-modal').classList.remove('hidden');
}

// --- SALES / TRANSAKSI ---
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
    
    // 1. POST Sales
    await sendData('sales', 'POST', body);
    
    // 2. PUT Car (Mark Sold)
    await sendData('cars', 'PUT', {is_sold: 1}, body.car_id);
    
    alert("Transaksi Berhasil!");
    document.getElementById('sale-modal').classList.add('hidden');
    loadAllData();
}

// --- GENERIC HELPERS ---
async function sendData(endpoint, method, body, id=null) {
    const url = id ? `${API_URL}/${endpoint}.php?id=${id}` : `${API_URL}/${endpoint}.php`;
    const res = await fetch(url, {
        method: method,
        headers: getAuth(),
        body: JSON.stringify(body)
    });
    const data = await res.json();
    if(!data.success) alert("Gagal: " + data.message);
    return data;
}

window.deleteData = async (endpoint, id) => {
    if(confirm("Yakin hapus data ini?")) {
        await sendData(endpoint, 'DELETE', {}, id);
        loadAllData();
    }
}

function renderTable(data, headers, rowMapper) {
    if(!data.length) return '<p class="p-4 text-gray-500 text-center">Belum ada data.</p>';
    return `
    <table class="w-full text-sm text-left text-gray-500">
        <thead class="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>${headers.map(h => `<th class="px-6 py-3">${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
            ${data.map(item => `<tr class="bg-white border-b hover:bg-gray-50">${rowMapper(item)}</tr>`).join('')}
        </tbody>
    </table>`;
}