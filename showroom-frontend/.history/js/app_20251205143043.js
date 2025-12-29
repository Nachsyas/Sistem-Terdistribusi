// FILE: js/app.js

// --- CONFIGURATION ---
const BASE_URL = 'http://localhost/showroom-project/api'; // Pastikan IP SAMA dengan Server

const ENDPOINTS = {
    login: `${BASE_URL}/login.php`,
    cars: `${BASE_URL}/cars.php`,
    customers: `${BASE_URL}/customers.php`,
    employees: `${BASE_URL}/employees.php`,
    sales: `${BASE_URL}/sales.php`,
    insurances: `${BASE_URL}/insurances.php` // Fitur Insurance tetap ada
};

function getAuthHeaders() {
    return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('jwt_token')}` };
}

function checkAuth() {
    if (!localStorage.getItem('jwt_token')) {
        document.getElementById('login-modal').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    } else {
        document.getElementById('login-modal').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        loadAllData();
    }
}

function loadAllData() {
    // Memuat semua data utama
    loadCars(); 
    loadCustomers(); 
    loadEmployees(); 
    loadSales(); 
    prepareTransactionOptions();
    
    // Jika Anda memiliki fungsi loadInsurances(), bisa dipanggil di sini juga
    // loadInsurances(); 
}

async function fetchData(url) {
    try {
        const res = await fetch(url, { headers: getAuthHeaders() });
        const json = await res.json();
        if (Array.isArray(json)) return json;
        if (json.success && Array.isArray(json.data)) return json.data;
        return [];
    } catch (e) { console.error(e); return []; }
}

// --- FUNGSI JUAL (INI YANG DITAMBAHKAN AGAR TOMBOL JUAL BERFUNGSI) ---
function openSaleModal(carId, carModel, carPrice) {
    // 1. Reset Form agar bersih dari data lama
    document.getElementById('sale-form').reset();
    
    // 2. Kosongkan ID Transaksi (Tanda ini Transaksi Baru/POST, bukan Edit)
    document.getElementById('sale-id').value = ""; 
    
    // 3. Masukkan Data Mobil ke Input Hidden & Tampilan
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('base-car-price').value = carPrice;
    document.getElementById('sale-total-price').value = carPrice; // Harga default = harga mobil
    
    // 4. Update Teks di Modal
    document.querySelector('#sale-modal h3').innerText = "Transaksi Baru";
    document.getElementById('sale-car-model').innerText = carModel;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(carPrice).toLocaleString('id-ID');
    document.getElementById('display-total-price').value = "Rp " + parseInt(carPrice).toLocaleString('id-ID');
    
    // 5. Set Tanggal Default Hari Ini
    document.getElementById('sale-date').value = new Date().toISOString().split('T')[0];

    // 6. Buka Modal
    openModal('sale-modal');
}

// --- FUNGSI EDIT MOBIL ---
function openEditCar(car) {
    document.getElementById('car-id').value = car.id;
    
    document.querySelector('#car-form [name="brand_id"]').value = car.brand_id;
    document.querySelector('#car-form [name="model"]').value = car.model;
    document.querySelector('#car-form [name="year"]').value = car.year;
    document.querySelector('#car-form [name="price"]').value = car.price;
    document.querySelector('#car-form [name="color"]').value = car.color || '';
    document.querySelector('#car-form [name="image_url"]').value = car.image_url || '';
    
    document.querySelector('#car-modal h3').innerText = "Edit Mobil: " + car.model;
    openModal('car-modal');
}

// --- FUNGSI EDIT CUSTOMER ---
function openEditCustomer(cust) {
    document.getElementById('customer-id').value = cust.id;
    document.querySelector('#customer-form [name="name"]').value = cust.name;
    document.querySelector('#customer-form [name="email"]').value = cust.email || '';
    document.querySelector('#customer-form [name="phone"]').value = cust.phone || '';
    document.querySelector('#customer-modal h3').innerText = "Edit Pelanggan";
    openModal('customer-modal');
}

// --- FUNGSI EDIT EMPLOYEE ---
function openEditEmployee(emp) {
    document.getElementById('employee-id').value = emp.id;
    document.querySelector('#employee-form [name="name"]').value = emp.name;
    document.querySelector('#employee-form [name="position"]').value = emp.position || '';
    document.querySelector('#employee-form [name="phone"]').value = emp.phone || '';
    document.querySelector('#employee-modal h3').innerText = "Edit Salesman";
    openModal('employee-modal');
}

// --- FUNGSI EDIT SALES ---
function openEditSale(sale) {
    document.getElementById('sale-id').value = sale.id;
    document.getElementById('sale-date').value = sale.sale_date;
    document.getElementById('sale-customer-id').value = sale.customer_id || ""; 
    document.getElementById('sale-employee-id').value = sale.employee_id || "";
    document.getElementById('sale-payment-method').value = sale.payment_method;
    
    // Pada mode Edit, harga mengikuti data transaksi (bukan harga mobil master)
    document.getElementById('sale-total-price').value = sale.total_price;
    document.getElementById('display-total-price').value = "Rp " + parseInt(sale.total_price).toLocaleString('id-ID');
    
    document.getElementById('sale-car-model').innerText = sale.model + " (Mode Edit)";
    document.getElementById('sale-car-price-display').innerText = "Unit dikunci saat edit";
    
    document.querySelector('#sale-modal h3').innerText = "Edit Transaksi";
    openModal('sale-modal');
}

// --- LOAD DATA (TAMPILAN) ---
function loadCars() {
    const l = document.getElementById('car-list');
    if(!l) return;
    fetchData(ENDPOINTS.cars).then(d => {
        l.innerHTML = '';
        d.forEach(c => {
            const isSold = c.is_sold == 1;
            let img = c.image_url || '';
            if(img && !img.startsWith('http')) img = `${BASE_URL.replace('/api','')}/uploads/${img}`;
            else if(!img) img = 'https://via.placeholder.com/300?text=No+Image';
            
            const safeData = JSON.stringify(c).replace(/'/g, "&#39;");
            
            // LOGIC TOMBOL: Jika Sold disable, Jika belum panggil openSaleModal
            const actionBtn = isSold 
                ? `<button disabled class="w-full bg-gray-400 text-white py-2 rounded font-bold cursor-not-allowed">TERJUAL</button>` 
                : `<button onclick="openSaleModal(${c.id},'${c.model}',${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900 font-bold shadow">JUAL</button>`;

            l.innerHTML += `
            <div class="bg-white rounded shadow overflow-hidden relative group hover:shadow-xl transition">
                <div class="relative h-56 bg-gray-200">
                    <img src="${img}" class="w-full h-full object-cover ${isSold?'grayscale':''}">
                    <button onclick='openEditCar(${safeData})' class="absolute top-2 right-2 bg-yellow-400 text-white p-2 rounded-full hover:bg-yellow-500 shadow z-10"><i class="bi bi-pencil-square"></i></button>
                </div>
                <div class="p-5">
                    <div class="flex justify-between items-start">
                        <div>
                            <h3 class="font-bold text-xl text-gray-800 leading-tight">${c.model}</h3>
                            <p class="text-xs text-gray-500 mt-1 font-bold">${c.year} • ${c.color || 'Standar'}</p>
                        </div>
                        <span class="bg-gray-100 text-xs px-2 py-1 rounded">ID Brand: ${c.brand_id}</span>
                    </div>
                    <p class="text-secondary font-extrabold text-2xl my-3">Rp ${parseInt(c.price).toLocaleString('id-ID')}</p>
                    ${actionBtn}
                </div>
            </div>`;
        });
    });
}

function loadCustomers() {
    const t = document.querySelector('#customer-table tbody');
    fetchData(ENDPOINTS.customers).then(d => {
        t.innerHTML = '';
        d.forEach(c => {
            const safeData = JSON.stringify(c).replace(/'/g, "&#39;");
            t.innerHTML += `<tr class="border-b"><td class="p-4 font-bold">${c.name}</td><td class="p-4">${c.email||'-'}</td><td class="p-4">${c.phone||'-'}</td><td class="p-4 flex gap-2"><button onclick='openEditCustomer(${safeData})' class="text-yellow-500"><i class="bi bi-pencil-square"></i></button><button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="text-red-500"><i class="bi bi-trash"></i></button></td></tr>`;
        });
    });
}

function loadEmployees() {
    const t = document.querySelector('#employee-table tbody');
    fetchData(ENDPOINTS.employees).then(d => {
        t.innerHTML = '';
        d.forEach(e => {
            const safeData = JSON.stringify(e).replace(/'/g, "&#39;");
            t.innerHTML += `<tr class="border-b"><td class="p-4 font-bold">${e.name}</td><td class="p-4">${e.position}</td><td class="p-4">${e.phone}</td><td class="p-4 flex gap-2"><button onclick='openEditEmployee(${safeData})' class="text-yellow-500"><i class="bi bi-pencil-square"></i></button><button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="text-red-500"><i class="bi bi-trash"></i></button></td></tr>`;
        });
    });
}

function loadSales() {
    const t = document.querySelector('#salesTable tbody');
    fetchData(ENDPOINTS.sales).then(d => {
        t.innerHTML = '';
        d.forEach((s,i) => {
            const safeData = JSON.stringify(s).replace(/'/g, "&#39;");
            t.innerHTML += `<tr class="border-b hover:bg-gray-50"><td class="p-4 text-gray-400">${i+1}</td><td class="p-4 font-bold">${s.sale_date}</td><td class="p-4">${s.customer_name||'-'}</td><td class="p-4">${s.employee_name||'-'}</td><td class="p-4 text-primary font-bold">${s.model}</td><td class="p-4 font-mono text-green-700 font-bold">Rp ${parseInt(s.total_price).toLocaleString('id-ID')}</td><td class="p-4 text-xs uppercase font-bold text-gray-500">${s.payment_method||'Cash'}</td><td class="p-4 flex gap-2"><button onclick='openEditSale(${safeData})' class="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">EDIT</button><button onclick="deleteSale(${s.id})" class="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-bold">BATAL</button></td></tr>`;
        });
    });
}

// --- GENERIC SUBMIT (HANDLE POST & PUT OTOMATIS) ---
function handleGenericSubmit(e, endpoint, reloadFunc) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // DETEKSI EDIT vs BARU (Jika ada ID, maka PUT)
    const method = data.id ? 'PUT' : 'POST';

    fetch(endpoint, { method: method, headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message || (res.success ? 'Sukses' : 'Gagal'));
        if (res.success) {
            closeModal(e.target.closest('div').id);
            reloadFunc(); // Refresh data otomatis tanpa reload browser
        }
    });
}

function handleSaleSubmit(e) {
    e.preventDefault();
    const saleId = document.getElementById('sale-id').value;
    const data = {
        id: saleId,
        car_id: document.getElementById('sale-car-id').value,
        customer_id: document.getElementById('sale-customer-id').value,
        employee_id: document.getElementById('sale-employee-id').value,
        payment_method: document.getElementById('sale-payment-method').value,
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };
    
    // Logika Edit (PUT) atau Baru (POST)
    const method = saleId ? 'PUT' : 'POST';
    
    fetch(ENDPOINTS.sales, { method: method, headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message);
        if(res.success) { 
            closeModal('sale-modal'); 
            loadSales(); 
            // Jika transaksi baru, reload mobil juga agar tombol berubah jadi TERJUAL
            if(!saleId) loadCars(); 
        }
    });
}

// --- HELPERS ---
function prepareTransactionOptions() {
    fetchData(ENDPOINTS.customers).then(d => {
        const s = document.getElementById('sale-customer-id');
        s.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
        d.forEach(c => s.innerHTML += `<option value="${c.id}">${c.name}</option>`);
    });
    fetchData(ENDPOINTS.employees).then(d => {
        const s = document.getElementById('sale-employee-id');
        s.innerHTML = '<option value="">-- Pilih Salesman --</option>';
        d.forEach(e => s.innerHTML += `<option value="${e.id}">${e.name}</option>`);
    });
    // Jika Anda punya dropdown asuransi di HTML, tambahkan loadernya di sini menggunakan ENDPOINTS.insurances
}

function openModal(id){document.getElementById(id).classList.remove('hidden')}
function closeModal(id){
    document.getElementById(id).classList.add('hidden');
    const form = document.querySelector(`#${id} form`);
    if(form) {
        form.reset();
        const idInput = form.querySelector('input[name="id"]');
        if(idInput) idInput.value = ""; // Reset Hidden ID
    }
    const title = document.querySelector(`#${id} h3`);
    if(title && title.innerText.includes('Edit')) title.innerText = title.innerText.replace('Edit', 'Form');
}
function deleteItem(ep, id, reload) { if(confirm('Hapus data?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()}); }
function deleteSale(id) { if(confirm('Batalkan penjualan? Stok kembali.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();}); }

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:e.target.email.value, password:document.getElementById('passInput').value}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); location.reload(); } else { alert(d.message); } });
    });
    
    // REGISTER HANDLERS GENERIC (OTOMATIS)
    document.getElementById('car-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.employees, loadEmployees));
    
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
});

// EXPORT TO WINDOW (Agar bisa dipanggil dari HTML)
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; 
window.openSaleModal=openSaleModal; // INI PENTING
window.openEditSale=openEditSale; 
window.openEditCar=openEditCar; window.openEditCustomer=openEditCustomer; window.openEditEmployee=openEditEmployee;