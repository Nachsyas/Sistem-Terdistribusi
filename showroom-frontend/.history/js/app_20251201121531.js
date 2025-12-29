// FILE: js/app.js

// CONFIGURATION (IP SERVER LAPTOP BACKEND)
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
    loadInsurances();
    prepareTransactionOptions();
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

// --- FUNGSI BARU: BUKA MODAL EDIT ---
function openEditSale(sale) {
    // 1. Isi ID ke hidden input
    document.getElementById('sale-id').value = sale.id;

    // 2. Isi data lainnya ke form
    // Note: Tanggal dari DB formatnya YYYY-MM-DD, cocok dengan input date
    document.getElementById('sale-date').value = sale.sale_date;
    
    // Select dropdown (Pastikan customer_id/employee_id ada di data sale)
    document.getElementById('sale-customer-id').value = sale.customer_id || ""; 
    document.getElementById('sale-employee-id').value = sale.employee_id || "";
    document.getElementById('sale-payment-method').value = sale.payment_method;
    
    // Tampilkan Harga Lama & Kunci Mobil
    document.getElementById('sale-total-price').value = sale.total_price;
    document.getElementById('display-total-price').value = "Rp " + parseInt(sale.total_price).toLocaleString('id-ID');
    document.getElementById('sale-car-model').innerText = sale.model + " (Mode Edit)";
    document.getElementById('sale-car-price-display').innerText = "Unit tidak bisa diganti saat edit";

    // 3. Reset & Matikan Checkbox Asuransi (Simpelnya kita hide dulu saat edit biar gak rumit)
    document.getElementById('insurance-options').innerHTML = '<p class="text-xs text-orange-500 italic p-2">Edit asuransi tidak tersedia di mode cepat.</p>';

    // 4. Buka Modal
    openModal('sale-modal');
}

function loadSales() {
    const t = document.querySelector('#salesTable tbody');
    if(!t) return;
    fetchData(ENDPOINTS.sales).then(d => {
        t.innerHTML = '';
        d.forEach((s,i) => {
            // Kita pass object 's' ke dalam fungsi openEditSale
            // Perlu escape single quote agar JSON stringify aman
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
                    <button onclick='openEditSale(${safeData})' class="bg-yellow-100 text-yellow-700 px-3 py-1 rounded text-xs font-bold hover:bg-yellow-200">EDIT</button>
                    <button onclick="deleteSale(${s.id})" class="bg-red-100 text-red-600 px-3 py-1 rounded text-xs font-bold hover:bg-red-200">BATAL</button>
                </td>
            </tr>`;
        });
    });
}

// --- LOGIKA TRANSAKSI UTAMA (POST & PUT) ---
function handleSaleSubmit(e) {
    e.preventDefault();

    const saleId = document.getElementById('sale-id').value; // Cek Hidden Input
    const custId = document.getElementById('sale-customer-id').value;
    const empId = document.getElementById('sale-employee-id').value;
    const payMethod = document.getElementById('sale-payment-method').value;

    if (!custId || !empId) { alert("Wajib pilih Pelanggan dan Salesman!"); return; }

    const data = {
        id: saleId, // Kirim ID (kosong jika baru)
        car_id: document.getElementById('sale-car-id').value,
        customer_id: custId,
        employee_id: empId,
        payment_method: payMethod,
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };
    
    // Tambah asuransi jika mode baru (id kosong)
    if(!saleId) {
        let insId = 0;
        const checkedIns = document.querySelector('.insurance-check:checked');
        if(checkedIns) data.insurance_id = checkedIns.value;
    }

    // Tentukan Method: PUT jika ada ID, POST jika tidak
    const method = saleId ? 'PUT' : 'POST';

    fetch(ENDPOINTS.sales, { method: method, headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message);
        if(res.success) { 
            closeModal('sale-modal'); 
            loadSales(); 
            if(!saleId) loadCars(); // Hanya reload mobil jika transaksi baru (stok berkurang)
            
            // Bersihkan ID agar form kembali ke mode 'Baru'
            document.getElementById('sale-id').value = "";
        }
    });
}

// --- HELPER LAINNYA ---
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
    // Checkbox Asuransi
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
    // Reset Form ke mode BARU
    document.getElementById('sale-id').value = ""; // Kosongkan ID
    document.getElementById('sale-car-id').value = id;
    document.getElementById('sale-car-model').innerText = model;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(price).toLocaleString('id-ID');
    document.getElementById('base-car-price').value = price;
    document.getElementById('sale-date').valueAsDate = new Date();
    
    document.getElementById('sale-customer-id').value = "";
    document.getElementById('sale-employee-id').value = "";
    document.querySelectorAll('.insurance-check').forEach(c => c.checked = false);
    
    // Refresh asuransi container (karena mungkin ditimpa saat edit)
    prepareTransactionOptions();

    calculateTotal();
    openModal('sale-modal');
}

function calculateTotal() {
    let total = parseFloat(document.getElementById('base-car-price').value) || 0;
    document.querySelectorAll('.insurance-check:checked').forEach(c => {
        total += parseFloat(c.getAttribute('data-cost'));
    });
    document.getElementById('display-total-price').value = "Rp " + total.toLocaleString('id-ID');
    document.getElementById('sale-total-price').value = total;
}

// Render Functions (Standard)
function loadInsurances(){const l=document.getElementById('insurance-list');if(!l)return;fetchData(ENDPOINTS.insurances).then(d=>{l.innerHTML='';if(d.length===0){l.innerHTML='<p class="text-gray-400 col-span-3 text-center">Belum ada data asuransi.</p>';return}d.forEach(i=>{l.innerHTML+=`<div class="bg-white p-6 rounded shadow border-l-4 border-green-500 hover:shadow-lg transition"><div class="flex justify-between mb-2"><h3 class="font-bold text-lg text-primary">${i.name}</h3><span class="text-xs font-bold bg-green-100 text-green-800 px-2 py-1 rounded">${i.provider}</span></div><p class="text-2xl font-bold text-secondary mb-2">Rp ${parseInt(i.cost).toLocaleString('id-ID')}</p><p class="text-sm text-gray-500 mb-4">${i.description||''}</p><button onclick="deleteItem('${ENDPOINTS.insurances}',${i.id},loadInsurances)" class="text-red-500 text-sm underline hover:text-red-700">Hapus Paket</button></div>`})})}
function loadCars(){const l=document.getElementById('car-list');if(!l)return;fetchData(ENDPOINTS.cars).then(d=>{l.innerHTML='';d.forEach(c=>{const isSold=c.is_sold==1||c.status==='sold';let img=c.image_url||c.image;if(img&&!img.startsWith('http'))img=`http://10.90.34.142/showroom-project/uploads/${img}`;else if(!img)img='https://via.placeholder.com/300?text=No+Image';const ov=isSold?`<div class="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center"><span class="text-white border-4 border-white p-2 text-3xl font-black -rotate-12">SOLD OUT</span></div>`:'';const btn=isSold?`<button disabled class="w-full bg-gray-400 text-white py-2 rounded font-bold cursor-not-allowed">TERJUAL</button>`:`<button onclick="openSaleModal(${c.id},'${c.model}',${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900 font-bold shadow">PROSES JUAL</button>`;l.innerHTML+=`<div class="bg-white rounded shadow overflow-hidden relative group"><div class="relative h-56 bg-gray-200"><img src="${img}" class="w-full h-full object-cover ${isSold?'grayscale':''}">${ov}</div><div class="p-5"><h3 class="font-bold text-xl text-gray-800">${c.model}</h3><p class="text-secondary font-extrabold text-2xl mb-4">Rp ${parseInt(c.price).toLocaleString('id-ID')}</p>${btn}</div></div>`})})};
function loadCustomers(){const t=document.querySelector('#customer-table tbody');fetchData(ENDPOINTS.customers).then(d=>{t.innerHTML='';d.forEach(c=>{t.innerHTML+=`<tr class="border-b"><td class="p-4 font-bold">${c.name}</td><td class="p-4">${c.email}</td><td class="p-4">${c.phone}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="text-red-500"><i class="bi bi-trash"></i></button></td></tr>`})})};
function loadEmployees(){const t=document.querySelector('#employee-table tbody');fetchData(ENDPOINTS.employees).then(d=>{t.innerHTML='';d.forEach(e=>{t.innerHTML+=`<tr class="border-b"><td class="p-4 font-bold">${e.name}</td><td class="p-4">${e.position}</td><td class="p-4">${e.phone}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="text-red-500"><i class="bi bi-trash"></i></button></td></tr>`})})};
function handleCreate(e, ep, reload) { e.preventDefault(); const data = Object.fromEntries(new FormData(e.target).entries()); fetch(ep, { method:'POST', headers: getAuthHeaders(), body: JSON.stringify(data) }).then(r => r.json()).then(res => { alert(res.message||(res.success?'Sukses':'Gagal')); if(res.success){ closeModal(e.target.closest('div').id); e.target.reset(); reload(); } }); }
function deleteItem(ep, id, reload) { if(confirm('Hapus data?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()}); }
function deleteSale(id) { if(confirm('Batalkan penjualan? Stok kembali.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();}); }
function openModal(id){document.getElementById(id).classList.remove('hidden')}
function closeModal(id){document.getElementById(id).classList.add('hidden')}

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:e.target.email.value, password:document.getElementById('passInput').value}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); location.reload(); } else { alert(d.message); } });
    });
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    document.getElementById('car-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.employees, loadEmployees));
    document.getElementById('insurance-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.insurances, ()=>{ loadInsurances(); prepareTransactionOptions(); }));
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
    const t=document.getElementById('togglePassword'), i=document.getElementById('passInput'); if(t&&i) t.addEventListener('click', ()=>{ i.type=i.type==='password'?'text':'password'; t.querySelector('i').className=i.type==='password'?'bi bi-eye-slash text-xl':'bi bi-eye text-xl'; });
});

// EXPORT TO WINDOW (Agar bisa dipanggil dari HTML)
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; 
window.openSaleModal=openSaleModal; window.openEditSale=openEditSale; window.calculateTotal=calculateTotal;