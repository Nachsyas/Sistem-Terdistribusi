// FILE: js/app.js

// --- KONFIGURASI IP SERVER ---
// Pastikan IP ini sesuai dengan Laptop Server Anda saat ini
const BASE_URL = 'http://10.90.34.142/showroom-project/api';

const ENDPOINTS = {
    login: `${BASE_URL}/login.php`,
    cars: `${BASE_URL}/cars.php`,
    customers: `${BASE_URL}/customers.php`,
    employees: `${BASE_URL}/employees.php`,
    sales: `${BASE_URL}/sales.php`,
    insurances: `${BASE_URL}/insurances.php`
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
    loadCars(); loadCustomers(); loadEmployees(); loadSales();
    loadInsurances(); prepareTransactionOptions();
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

// --- FUNGSI BUKA MODAL EDIT (UNTUK SEMUA) ---

function openEditCar(car) {
    document.getElementById('car-id').value = car.id;
    document.querySelector('#car-form [name="model"]').value = car.model;
    document.querySelector('#car-form [name="type"]').value = car.type || '';
    document.querySelector('#car-form [name="price"]').value = car.price;
    document.querySelector('#car-form [name="image"]').value = car.image_url || '';
    document.querySelector('#car-modal h3').innerText = "Edit Mobil";
    openModal('car-modal');
}

function openEditCustomer(cust) {
    document.getElementById('customer-id').value = cust.id;
    document.querySelector('#customer-form [name="name"]').value = cust.name;
    document.querySelector('#customer-form [name="email"]').value = cust.email || '';
    document.querySelector('#customer-form [name="phone"]').value = cust.phone || '';
    document.querySelector('#customer-modal h3').innerText = "Edit Pelanggan";
    openModal('customer-modal');
}

function openEditEmployee(emp) {
    document.getElementById('employee-id').value = emp.id;
    document.querySelector('#employee-form [name="name"]').value = emp.name;
    document.querySelector('#employee-form [name="position"]').value = emp.position || '';
    document.querySelector('#employee-form [name="phone"]').value = emp.phone || '';
    document.querySelector('#employee-modal h3').innerText = "Edit Salesman";
    openModal('employee-modal');
}

function openEditInsurance(ins) {
    document.getElementById('insurance-id').value = ins.id;
    document.querySelector('#insurance-form [name="name"]').value = ins.name;
    document.querySelector('#insurance-form [name="provider"]').value = ins.provider;
    document.querySelector('#insurance-form [name="cost"]').value = ins.cost;
    document.querySelector('#insurance-form [name="description"]').value = ins.description || '';
    document.querySelector('#insurance-modal h3').innerText = "Edit Asuransi";
    openModal('insurance-modal');
}

function openEditSale(sale) {
    document.getElementById('sale-id').value = sale.id;
    document.getElementById('sale-date').value = sale.sale_date;
    document.getElementById('sale-customer-id').value = sale.customer_id || ""; 
    document.getElementById('sale-employee-id').value = sale.employee_id || "";
    document.getElementById('sale-payment-method').value = sale.payment_method;
    document.getElementById('sale-total-price').value = sale.total_price;
    document.getElementById('display-total-price').value = "Rp " + parseInt(sale.total_price).toLocaleString('id-ID');
    document.getElementById('sale-car-model').innerText = sale.model + " (Mode Edit)";
    document.getElementById('sale-car-price-display').innerText = "Unit dikunci saat edit";
    document.getElementById('insurance-options').innerHTML = '<p class="text-xs text-orange-500 italic p-2">Edit asuransi tidak tersedia.</p>';
    openModal('sale-modal');
}

// --- FUNGSI LOAD DATA (DENGAN TOMBOL EDIT) ---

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
            const actionBtn = isSold ? `<button disabled class="w-full bg-gray-400 text-white py-2 rounded font-bold cursor-not-allowed">TERJUAL</button>` 
                                     : `<button onclick="openSaleModal(${c.id},'${c.model}',${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900 font-bold shadow">JUAL</button>`;

            l.innerHTML += `
            <div class="bg-white rounded shadow overflow-hidden relative group">
                <div class="relative h-56 bg-gray-200">
                    <img src="${img}" class="w-full h-full object-cover ${isSold?'grayscale':''}">
                    <button onclick='openEditCar(${safeData})' class="absolute top-2 right-2 bg-yellow-400 text-white p-1 rounded hover:bg-yellow-500 shadow"><i class="bi bi-pencil-square"></i></button>
                </div>
                <div class="p-5">
                    <h3 class="font-bold text-xl text-gray-800">${c.model}</h3>
                    <p class="text-secondary font-extrabold text-2xl mb-4">Rp ${parseInt(c.price).toLocaleString('id-ID')}</p>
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
            t.innerHTML += `
            <tr class="border-b">
                <td class="p-4 font-bold">${c.name}</td>
                <td class="p-4">${c.email || '-'}</td>
                <td class="p-4">${c.phone || '-'}</td>
                <td class="p-4 flex gap-2">
                    <button onclick='openEditCustomer(${safeData})' class="text-yellow-500 hover:text-yellow-700"><i class="bi bi-pencil-square"></i></button>
                    <button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="text-red-500 hover:text-red-700"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`;
        });
    });
}

function loadEmployees() {
    const t = document.querySelector('#employee-table tbody');
    fetchData(ENDPOINTS.employees).then(d => {
        t.innerHTML = '';
        d.forEach(e => {
            const safeData = JSON.stringify(e).replace(/'/g, "&#39;");
            t.innerHTML += `
            <tr class="border-b">
                <td class="p-4 font-bold">${e.name}</td>
                <td class="p-4">${e.position}</td>
                <td class="p-4">${e.phone}</td>
                <td class="p-4 flex gap-2">
                    <button onclick='openEditEmployee(${safeData})' class="text-yellow-500 hover:text-yellow-700"><i class="bi bi-pencil-square"></i></button>
                    <button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="text-red-500 hover:text-red-700"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`;
        });
    });
}

function loadInsurances() {
    const l = document.getElementById('insurance-list');
    fetchData(ENDPOINTS.insurances).then(d => {
        l.innerHTML = '';
        if(d.length===0){l.innerHTML='<p class="text-gray-400 col-span-3 text-center">Belum ada data.</p>';return}
        d.forEach(i => {
            const safeData = JSON.stringify(i).replace(/'/g, "&#39;");
            l.innerHTML += `
            <div class="bg-white p-6 rounded shadow border-l-4 border-green-500 hover:shadow-lg transition">
                <div class="flex justify-between mb-2">
                    <h3 class="font-bold text-lg text-primary">${i.name}</h3>
                    <div class="flex gap-2">
                        <button onclick='openEditInsurance(${safeData})' class="text-yellow-500 hover:text-yellow-700"><i class="bi bi-pencil-square"></i></button>
                        <button onclick="deleteItem('${ENDPOINTS.insurances}',${i.id},loadInsurances)" class="text-red-500 hover:text-red-700"><i class="bi bi-trash"></i></button>
                    </div>
                </div>
                <p class="text-2xl font-bold text-secondary mb-2">Rp ${parseInt(i.cost).toLocaleString('id-ID')}</p>
                <p class="text-sm text-gray-500">${i.description||''}</p>
            </div>`;
        });
    });
}

function loadSales() {
    const t = document.querySelector('#salesTable tbody');
    fetchData(ENDPOINTS.sales).then(d => {
        t.innerHTML = '';
        d.forEach((s,i) => {
            const safeData = JSON.stringify(s).replace(/'/g, "&#39;");
            t.innerHTML += `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 text-gray-400">${i+1}</td>
                <td class="p-4 font-bold">${s.sale_date}</td>
                <td class="p-4">${s.customer_name || '-'}</td>
                <td class="p-4">${s.employee_name || '-'}</td>
                <td class="p-4 text-primary font-bold">${s.model}</td>
                <td class="p-4 font-mono text-green-700 font-bold">Rp ${parseInt(s.total_price).toLocaleString('id-ID')}</td>
                <td class="p-4 text-xs uppercase font-bold text-gray-500">${s.payment_method || 'Cash'}</td>
                <td class="p-4 flex gap-2">
                    <button onclick='openEditSale(${safeData})' class="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold hover:bg-yellow-200">EDIT</button>
                    <button onclick="deleteSale(${s.id})" class="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-bold hover:bg-red-200">BATAL</button>
                </td>
            </tr>`;
        });
    });
}

// --- SUBMIT HANDLERS (LOGIC POST vs PUT) ---

function handleGenericSubmit(e, endpoint, reloadFunc) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // CEK ID: Kalau ada ID berarti EDIT (PUT), kalau tidak berarti BARU (POST)
    const method = data.id ? 'PUT' : 'POST';

    fetch(endpoint, { 
        method: method, 
        headers: getAuthHeaders(), 
        body: JSON.stringify(data) 
    })
    .then(r => r.json())
    .then(res => {
        alert(res.message || (res.success ? 'Sukses' : 'Gagal'));
        if (res.success) {
            closeModal(e.target.closest('div').id);
            reloadFunc();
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
    if(!saleId) {
        let insId = 0;
        const checkedIns = document.querySelector('.insurance-check:checked');
        if(checkedIns) data.insurance_id = checkedIns.value;
    }
    const method = saleId ? 'PUT' : 'POST';

    fetch(ENDPOINTS.sales, { method: method, headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message);
        if(res.success) { closeModal('sale-modal'); loadSales(); if(!saleId) loadCars(); }
    });
}

// --- HELPERS LAINNYA ---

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
    fetchData(ENDPOINTS.insurances).then(data => {
        const container = document.getElementById('insurance-options');
        container.innerHTML = '';
        if(data.length === 0) container.innerHTML = '<p class="text-sm text-gray-400 p-2">Data asuransi kosong.</p>';
        data.forEach(ins => {
            container.innerHTML += `
            <div class="flex items-center justify-between p-2 border-b hover:bg-blue-50 rounded">
                <div class="flex items-center space-x-3">
                    <input type="checkbox" id="ins-${ins.id}" value="${ins.id}" data-cost="${ins.cost}" class="insurance-check w-5 h-5 cursor-pointer" onchange="calculateTotal()">
                    <label for="ins-${ins.id}" class="cursor-pointer"><div class="text-sm font-bold">${ins.name}</div><div class="text-xs text-gray-500">${ins.provider}</div></label>
                </div>
                <span class="text-xs font-bold text-green-600">+Rp ${parseInt(ins.cost).toLocaleString('id-ID')}</span>
            </div>`;
        });
    });
}

function openSaleModal(id, model, price) {
    // Reset Mode Baru
    document.getElementById('sale-id').value = ""; 
    document.getElementById('sale-car-id').value = id;
    document.getElementById('sale-car-model').innerText = model;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(price).toLocaleString('id-ID');
    document.getElementById('base-car-price').value = price;
    document.getElementById('sale-date').valueAsDate = new Date();
    document.getElementById('sale-customer-id').value = "";
    document.getElementById('sale-employee-id').value = "";
    document.querySelectorAll('.insurance-check').forEach(c => c.checked = false);
    prepareTransactionOptions(); calculateTotal();
    openModal('sale-modal');
}

function calculateTotal() {
    let total = parseFloat(document.getElementById('base-car-price').value) || 0;
    document.querySelectorAll('.insurance-check:checked').forEach(c => { total += parseFloat(c.getAttribute('data-cost')); });
    document.getElementById('display-total-price').value = "Rp " + total.toLocaleString('id-ID');
    document.getElementById('sale-total-price').value = total;
}

function deleteItem(ep, id, reload) { if(confirm('Hapus data?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()}); }
function deleteSale(id) { if(confirm('Batalkan penjualan? Stok kembali.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();}); }
function openModal(id){document.getElementById(id).classList.remove('hidden')}

function closeModal(id){
    document.getElementById(id).classList.add('hidden');
    // Reset Form Saat Close agar tidak nyangkut ID lama
    const form = document.querySelector(`#${id} form`);
    if(form) {
        form.reset();
        const idInput = form.querySelector('input[name="id"]'); // Reset hidden ID
        if(idInput) idInput.value = "";
    }
    const title = document.querySelector(`#${id} h3`);
    if(title && title.innerText.includes('Edit')) title.innerText = title.innerText.replace('Edit', 'Tambah');
}

// EVENT LISTENERS
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:e.target.email.value, password:document.getElementById('passInput').value}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); location.reload(); } else { alert(d.message); } });
    });
    
    // REGISTER SUBMIT HANDLERS
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    document.getElementById('car-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.employees, loadEmployees));
    document.getElementById('insurance-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.insurances, loadInsurances));

    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
    const t=document.getElementById('togglePassword'), i=document.getElementById('passInput'); if(t&&i) t.addEventListener('click', ()=>{ i.type=i.type==='password'?'text':'password'; t.querySelector('i').className=i.type==='password'?'bi bi-eye-slash text-xl':'bi bi-eye text-xl'; });
});

// EXPORT TO WINDOW
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; 
window.openSaleModal=openSaleModal; window.openEditSale=openEditSale; window.calculateTotal=calculateTotal;
window.openEditCar=openEditCar; window.openEditCustomer=openEditCustomer; window.openEditEmployee=openEditEmployee; window.openEditInsurance=openEditInsurance;