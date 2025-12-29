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
    loadInsurances(); // MEMUAT DATA ASURANSI
    prepareTransactionOptions(); // MEMPERSIAPKAN DROPDOWN & CHECKBOX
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

// --- RENDER DATA ASURANSI ---
function loadInsurances() {
    const list = document.getElementById('insurance-list');
    if(!list) return;
    
    fetchData(ENDPOINTS.insurances).then(data => {
        list.innerHTML = '';
        if(data.length === 0) {
            list.innerHTML = '<p class="text-gray-400 col-span-3 text-center">Belum ada paket asuransi.</p>';
            return;
        }
        
        data.forEach(ins => {
            list.innerHTML += `
            <div class="bg-white p-6 rounded shadow border-l-4 border-green-500 hover:shadow-lg transition relative group">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-bold text-lg text-primary">${ins.name}</h3>
                    <span class="text-xs font-bold bg-green-100 text-green-800 px-2 py-1 rounded">${ins.provider}</span>
                </div>
                <p class="text-2xl font-bold text-secondary mb-2">Rp ${parseInt(ins.cost).toLocaleString('id-ID')}</p>
                <p class="text-sm text-gray-500 mb-4">${ins.description || 'Tidak ada deskripsi'}</p>
                <button onclick="deleteItem('${ENDPOINTS.insurances}', ${ins.id}, loadInsurances)" class="text-red-500 text-sm underline hover:text-red-700">Hapus Paket</button>
            </div>`;
        });
    });
}

// --- RENDER DATA LAINNYA ---
function loadCars() {
    const list = document.getElementById('car-list');
    if(!list) return;
    fetchData(ENDPOINTS.cars).then(data => {
        list.innerHTML = '';
        data.forEach(c => {
            const isSold = c.is_sold == 1 || c.status === 'sold';
            let imgUrl = c.image_url || c.image;
            if (imgUrl && !imgUrl.startsWith('http')) imgUrl = `http://localhost/showroom-project/uploads/${imgUrl}`;
            else if(!imgUrl) imgUrl = 'https://via.placeholder.com/300?text=No+Image';

            const overlay = isSold ? `<div class="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center"><span class="text-white border-4 border-white p-2 text-3xl font-black -rotate-12 tracking-widest">SOLD OUT</span></div>` : '';
            const btn = isSold ? `<button disabled class="w-full bg-gray-400 text-white py-2 rounded cursor-not-allowed font-bold">TERJUAL</button>` : `<button onclick="openSaleModal(${c.id}, '${c.model}', ${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900 font-bold shadow">PROSES JUAL</button>`;

            list.innerHTML += `
            <div class="bg-white rounded shadow overflow-hidden relative group">
                <div class="relative h-56 bg-gray-200">
                    <img src="${imgUrl}" class="w-full h-full object-cover ${isSold?'grayscale':''}">
                    ${overlay}
                </div>
                <div class="p-5">
                    <h3 class="font-bold text-xl text-gray-800">${c.model}</h3>
                    <p class="text-secondary font-extrabold text-2xl mb-4">Rp ${parseInt(c.price).toLocaleString('id-ID')}</p>
                    ${btn}
                </div>
            </div>`;
        });
    });
}

function loadCustomers(){const t=document.querySelector('#customer-table tbody');fetchData(ENDPOINTS.customers).then(d=>{t.innerHTML='';d.forEach(c=>{t.innerHTML+=`<tr class="border-b"><td class="p-4 font-bold">${c.name}</td><td class="p-4">${c.email}</td><td class="p-4">${c.phone}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="text-red-500"><i class="bi bi-trash"></i></button></td></tr>`})})};
function loadEmployees(){const t=document.querySelector('#employee-table tbody');fetchData(ENDPOINTS.employees).then(d=>{t.innerHTML='';d.forEach(e=>{t.innerHTML+=`<tr class="border-b"><td class="p-4 font-bold">${e.name}</td><td class="p-4">${e.position}</td><td class="p-4">${e.phone}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="text-red-500"><i class="bi bi-trash"></i></button></td></tr>`})})};
function loadSales(){const t=document.querySelector('#salesTable tbody');fetchData(ENDPOINTS.sales).then(d=>{t.innerHTML='';if(d.length===0){t.innerHTML='<tr><td colspan="6" class="p-4 text-center">Belum ada transaksi</td></tr>';return;} d.forEach((s,i)=>{t.innerHTML+=`<tr class="border-b hover:bg-gray-50"><td class="p-4 text-gray-400">${i+1}</td><td class="p-4 font-bold">${s.sale_date}</td><td class="p-4">${s.customer_name.split('|')[0]}</td><td class="p-4 text-primary font-bold">${s.model}</td><td class="p-4 font-mono text-green-700 font-bold">Rp ${parseInt(s.total_price).toLocaleString('id-ID')}</td><td class="p-4"><button onclick="deleteSale(${s.id})" class="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-bold hover:bg-red-200">BATAL</button></td></tr>`})})};

// --- LOGIKA TRANSAKSI (DROPDOWN + CHECKBOX) ---
function prepareTransactionOptions() {
    // 1. Isi Dropdown Pelanggan
    fetchData(ENDPOINTS.customers).then(d => {
        const s = document.getElementById('sale-customer-name');
        s.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
        d.forEach(c => s.innerHTML += `<option value="${c.name}">${c.name}</option>`);
    });

    // 2. Isi Dropdown Salesman
    fetchData(ENDPOINTS.employees).then(d => {
        const s = document.getElementById('sale-employee-name');
        s.innerHTML = '<option value="">-- Pilih Salesman --</option>';
        d.forEach(e => s.innerHTML += `<option value="${e.name}">${e.name} (${e.position})</option>`);
    });

    // 3. Isi Checkbox Asuransi (Multi-Select)
    fetchData(ENDPOINTS.insurances).then(data => {
        const container = document.getElementById('insurance-options');
        container.innerHTML = '';
        
        if(data.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-400 italic p-2">Data asuransi tidak ditemukan di API.</p>';
        } else {
            data.forEach(ins => {
                container.innerHTML += `
                <div class="flex items-center justify-between p-2 border-b hover:bg-blue-50 rounded cursor-pointer transition">
                    <div class="flex items-center space-x-3">
                        <input type="checkbox" id="ins-${ins.id}" value="${ins.cost}" data-name="${ins.name}" class="insurance-check w-5 h-5 text-primary focus:ring-primary cursor-pointer" onchange="calculateTotal()">
                        <label for="ins-${ins.id}" class="cursor-pointer">
                            <div class="text-sm font-bold text-gray-700">${ins.name}</div>
                            <div class="text-xs text-gray-500">${ins.provider}</div>
                        </label>
                    </div>
                    <span class="text-xs font-bold text-secondary">+Rp ${parseInt(ins.cost).toLocaleString('id-ID')}</span>
                </div>`;
            });
        }
    });
}

function openSaleModal(id, model, price) {
    document.getElementById('sale-car-id').value = id;
    document.getElementById('sale-car-model').innerText = model;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(price).toLocaleString('id-ID');
    document.getElementById('base-car-price').value = price;
    document.getElementById('sale-date').valueAsDate = new Date();
    
    // Reset Form
    document.getElementById('sale-customer-name').value = "";
    document.getElementById('sale-employee-name').value = "";
    document.querySelectorAll('.insurance-check').forEach(c => c.checked = false);
    
    calculateTotal();
    openModal('sale-modal');
}

function calculateTotal() {
    let total = parseFloat(document.getElementById('base-car-price').value) || 0;
    document.querySelectorAll('.insurance-check:checked').forEach(c => total += parseFloat(c.value));
    document.getElementById('display-total-price').value = "Rp " + total.toLocaleString('id-ID');
    document.getElementById('sale-total-price').value = total;
}

function handleSaleSubmit(e) {
    e.preventDefault();
    const cust = document.getElementById('sale-customer-name').value;
    const emp = document.getElementById('sale-employee-name').value;
    if(!cust || !emp) { alert("Pelanggan dan Salesman wajib dipilih!"); return; }

    let insArr = [];
    document.querySelectorAll('.insurance-check:checked').forEach(c => insArr.push(c.getAttribute('data-name')));
    const insText = insArr.length > 0 ? ` | Asuransi: ${insArr.join(', ')}` : '';

    const data = {
        car_id: document.getElementById('sale-car-id').value,
        customer_name: `${cust} (Sales: ${emp})${insText}`,
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };

    fetch(ENDPOINTS.sales, { method:'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message);
        if(res.success) { closeModal('sale-modal'); loadSales(); loadCars(); }
    });
}

// --- GENERIC CRUD ---
function handleCreate(e, ep, reload) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    fetch(ep, { method:'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => { alert(res.message||(res.success?'Sukses':'Gagal')); if(res.success){ reload(); closeModal(e.target.closest('div').id); e.target.reset(); } });
}
function deleteItem(ep, id, reload) { if(confirm('Hapus data?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()}); }
function deleteSale(id) { if(confirm('Batalkan penjualan? Stok kembali.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();}); }

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:e.target.email.value, password:document.getElementById('passInput').value}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); localStorage.setItem('user_name',d.user); location.reload(); } else { alert(d.message); } });
    });
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    document.getElementById('car-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.employees, loadEmployees));
    document.getElementById('insurance-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.insurances, ()=>{ loadInsurances(); prepareTransactionOptions(); }));
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
    
    const t=document.getElementById('togglePassword'), i=document.getElementById('passInput');
    if(t&&i) t.addEventListener('click', ()=>{ i.type=i.type==='password'?'text':'password'; t.querySelector('i').className=i.type==='password'?'bi bi-eye-slash text-xl':'bi bi-eye text-xl'; });
});
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; window.openSaleModal=openSaleModal; window.calculateTotal=calculateTotal;