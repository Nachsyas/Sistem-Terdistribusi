// FILE: js/app.js

const BASE_URL = 'http://localhost/showroom-project/api';
const ENDPOINTS = {
    login: `${BASE_URL}/login.php`,
    cars: `${BASE_URL}/cars.php`,
    customers: `${BASE_URL}/customers.php`,
    employees: `${BASE_URL}/employees.php`,
    sales: `${BASE_URL}/sales.php`,
    insurances: `${BASE_URL}/insurances.php`
};

// --- AUTH HELPERS ---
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

// --- LOAD DATA ---
async function fetchData(url) {
    try {
        const res = await fetch(url, { headers: getAuthHeaders() });
        const json = await res.json();
        return json.success || Array.isArray(json) ? (json.data || json) : [];
    } catch (e) { console.error(e); return []; }
}

function loadAllData() {
    loadCars();
    loadCustomers();
    loadEmployees();
    loadSales();
    prepareTransactionModal(); // Pre-load data untuk dropdown
}

function loadCars() {
    const list = document.getElementById('car-list');
    if(!list) return;
    fetchData(ENDPOINTS.cars).then(data => {
        list.innerHTML = '';
        data.forEach(c => {
            const isSold = c.status === 'sold' || c.is_sold == 1;
            // FIX GAMBAR: Cek apakah link eksternal atau lokal
            let imgUrl = c.image_url || c.image;
            if (imgUrl && !imgUrl.startsWith('http')) {
                imgUrl = `http://localhost/showroom-project/uploads/${imgUrl}`;
            } else if (!imgUrl) {
                imgUrl = 'https://via.placeholder.com/300?text=No+Image';
            }

            list.innerHTML += `
            <div class="bg-white rounded shadow overflow-hidden group">
                <div class="relative h-48">
                    <img src="${imgUrl}" class="w-full h-full object-cover">
                    <span class="absolute top-2 right-2 px-2 py-1 text-xs font-bold text-white rounded ${isSold?'bg-red-500':'bg-green-500'}">
                        ${isSold?'TERJUAL':'TERSEDIA'}
                    </span>
                </div>
                <div class="p-4">
                    <h3 class="font-bold text-lg">${c.model}</h3>
                    <p class="text-secondary font-bold text-xl">Rp ${parseInt(c.price).toLocaleString('id-ID')}</p>
                    <div class="mt-4">
                        ${isSold 
                           ? '<button disabled class="w-full bg-gray-300 py-2 rounded">Unit Tidak Tersedia</button>'
                           : `<button onclick="openSaleModal(${c.id}, '${c.model}', ${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900">Proses Jual</button>`
                        }
                    </div>
                </div>
            </div>`;
        });
    });
}

function loadCustomers() {
    const t = document.querySelector('#customer-table tbody');
    fetchData(ENDPOINTS.customers).then(d => {
        t.innerHTML = '';
        d.forEach(c => t.innerHTML += `<tr class="border-b"><td class="p-4">${c.name}</td><td class="p-4">${c.email}</td><td class="p-4">${c.phone}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="text-red-600"><i class="bi bi-trash"></i></button></td></tr>`);
    });
}

function loadEmployees() {
    const t = document.querySelector('#employee-table tbody');
    fetchData(ENDPOINTS.employees).then(d => {
        t.innerHTML = '';
        d.forEach(e => t.innerHTML += `<tr class="border-b"><td class="p-4">${e.name}</td><td class="p-4">${e.position}</td><td class="p-4">${e.phone}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="text-red-600"><i class="bi bi-trash"></i></button></td></tr>`);
    });
}

function loadSales() {
    const t = document.querySelector('#salesTable tbody');
    fetchData(ENDPOINTS.sales).then(d => {
        t.innerHTML = '';
        d.forEach((s, i) => t.innerHTML += `<tr class="border-b"><td class="p-4">${i+1}</td><td class="p-4">${s.sale_date}</td><td class="p-4">${s.customer_name}</td><td class="p-4">${s.model}</td><td class="p-4 font-bold">Rp ${parseInt(s.total_price).toLocaleString('id-ID')}</td><td class="p-4"><button onclick="deleteSale(${s.id})" class="text-red-600 hover:underline">Batal</button></td></tr>`);
    });
}

// --- LOGIKA TRANSAKSI & KALKULASI ---

function prepareTransactionModal() {
    // 1. Isi Dropdown Customer
    fetchData(ENDPOINTS.customers).then(data => {
        const sel = document.getElementById('sale-customer-name');
        sel.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
        data.forEach(c => sel.innerHTML += `<option value="${c.name}">${c.name}</option>`);
    });

    // 2. Isi Dropdown Salesman (Employee)
    fetchData(ENDPOINTS.employees).then(data => {
        const sel = document.getElementById('sale-employee-name');
        sel.innerHTML = '<option value="">-- Pilih Salesman --</option>';
        data.forEach(e => sel.innerHTML += `<option value="${e.name}">${e.name} - ${e.position}</option>`);
    });

    // 3. Isi Checkbox Asuransi
    fetchData(ENDPOINTS.insurances).then(data => {
        const container = document.getElementById('insurance-options');
        container.innerHTML = '';
        if(data.length === 0) container.innerHTML = '<p class="text-sm text-gray-400">Tidak ada data asuransi</p>';
        
        data.forEach(ins => {
            container.innerHTML += `
            <div class="flex items-center space-x-2 border-b border-gray-200 pb-1 mb-1 last:border-0">
                <input type="checkbox" id="ins-${ins.id}" value="${ins.cost}" class="insurance-check w-4 h-4 text-primary" onchange="calculateTotal()">
                <label for="ins-${ins.id}" class="text-sm cursor-pointer flex-1">
                    ${ins.name} <span class="text-secondary font-bold">(+Rp ${parseInt(ins.cost).toLocaleString('id-ID')})</span>
                </label>
            </div>`;
        });
    });
}

function openSaleModal(carId, model, price) {
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('sale-car-model').innerText = model;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(price).toLocaleString('id-ID');
    
    // Set Harga Dasar untuk kalkulasi
    document.getElementById('base-car-price').value = price;
    document.getElementById('sale-date').valueAsDate = new Date();
    
    // Reset form
    document.getElementById('sale-customer-name').value = "";
    document.getElementById('sale-employee-name').value = "";
    document.querySelectorAll('.insurance-check').forEach(c => c.checked = false);
    
    calculateTotal(); // Hitung awal
    openModal('sale-modal');
}

function calculateTotal() {
    // Ambil harga dasar mobil
    let total = parseFloat(document.getElementById('base-car-price').value) || 0;
    
    // Tambahkan asuransi yang dicentang
    const checks = document.querySelectorAll('.insurance-check:checked');
    checks.forEach(c => {
        total += parseFloat(c.value);
    });

    // Tampilkan di UI
    document.getElementById('display-total-price').value = "Rp " + total.toLocaleString('id-ID');
    // Simpan ke input hidden untuk dikirim
    document.getElementById('sale-total-price').value = total;
}

function handleSaleSubmit(e) {
    e.preventDefault();
    
    const custName = document.getElementById('sale-customer-name').value;
    const empName = document.getElementById('sale-employee-name').value;
    
    if(!custName || !empName) { alert("Pelanggan dan Salesman wajib dipilih!"); return; }

    const data = {
        car_id: document.getElementById('sale-car-id').value,
        // Kita gabung nama Customer + Salesman agar tersimpan di DB sederhana
        customer_name: `${custName} (Sales: ${empName})`, 
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };

    fetch(ENDPOINTS.sales, {
        method: 'POST', 
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(res => {
        alert(res.message);
        if(res.success) {
            closeModal('sale-modal');
            loadSales();
            loadCars();
        }
    });
}

// --- CRUD GENERIC ---
function handleCreate(e, endpoint, reload) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    fetch(endpoint, { method:'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => { alert(res.message); if(res.success){ reload(); closeModal(e.target.closest('div').id); e.target.reset(); } });
}

function deleteItem(ep, id, reload) {
    if(confirm('Hapus data?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()});
}

function deleteSale(id) {
    if(confirm('Batalkan penjualan? Stok akan kembali.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();});
}

// --- LOGIN & INIT ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initShowPassword();

    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const email = e.target.email.value;
        const password = document.getElementById('passInput').value;
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email, password}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); location.reload(); } else { alert(d.message); } });
    });

    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    document.getElementById('car-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.employees, loadEmployees));
    
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
});

function initShowPassword(){
    const t = document.getElementById('togglePassword');
    const i = document.getElementById('passInput');
    if(t && i) t.addEventListener('click', ()=>{ 
        const type = i.type==='password'?'text':'password'; 
        i.type=type; 
        t.querySelector('i').className = type==='password'?'bi bi-eye-slash text-xl':'bi bi-eye text-xl'; 
    });
}

function openModal(id){document.getElementById(id).classList.remove('hidden')}
function closeModal(id){document.getElementById(id).classList.add('hidden')}
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; window.openSaleModal=openSaleModal; window.calculateTotal=calculateTotal;