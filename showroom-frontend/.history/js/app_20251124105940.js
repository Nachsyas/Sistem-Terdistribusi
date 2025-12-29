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

// --- AUTH ---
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
    loadCars();
    loadCustomers();
    loadEmployees();
    loadSales();
    prepareTransactionOptions(); // <-- Wajib dipanggil agar dropdown terisi
}

// --- FETCH HELPER ---
async function fetchData(url) {
    try {
        const res = await fetch(url, { headers: getAuthHeaders() });
        const json = await res.json();
        // Handle variasi respon API
        if (Array.isArray(json)) return json;
        if (json.success && Array.isArray(json.data)) return json.data;
        return [];
    } catch (e) { console.error("Fetch Error:", e); return []; }
}

// --- RENDER: CARS (DENGAN VISUAL SOLD OUT) ---
function loadCars() {
    const list = document.getElementById('car-list');
    if(!list) return;
    
    fetchData(ENDPOINTS.cars).then(data => {
        list.innerHTML = '';
        data.forEach(c => {
            // Cek status terjual (sesuai kolom is_sold DB kamu)
            const isSold = c.is_sold == 1 || c.status === 'sold';
            
            // Logic Gambar
            let imgUrl = c.image_url || c.image;
            if (imgUrl && !imgUrl.startsWith('http')) {
                imgUrl = `http://localhost/showroom-project/uploads/${imgUrl}`;
            } else if(!imgUrl) {
                imgUrl = 'https://via.placeholder.com/300?text=No+Image';
            }

            // TAMPILAN KHUSUS TERJUAL (Grayscale + Overlay)
            const imageClass = isSold ? 'w-full h-full object-cover grayscale opacity-50' : 'w-full h-full object-cover transition-transform duration-500 hover:scale-110';
            const soldOverlay = isSold ? 
                `<div class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 z-10">
                    <span class="border-4 border-white text-white font-black text-3xl py-2 px-4 transform -rotate-12 tracking-widest shadow-lg">SOLD OUT</span>
                 </div>` : '';

            const actionButton = isSold 
                ? `<button disabled class="w-full bg-gray-400 text-white font-bold py-2 rounded cursor-not-allowed shadow-inner">UNIT TERJUAL</button>`
                : `<button onclick="openSaleModal(${c.id}, '${c.model}', ${c.price})" class="w-full bg-gradient-to-r from-primary to-blue-800 text-white font-bold py-2 rounded hover:shadow-lg transition transform hover:-translate-y-1">PROSES JUAL</button>`;

            list.innerHTML += `
            <div class="bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-2xl transition duration-300 relative">
                <div class="relative h-56 overflow-hidden bg-gray-900">
                    <img src="${imgUrl}" class="${imageClass}">
                    ${soldOverlay}
                    <span class="absolute top-3 right-3 px-3 py-1 text-xs font-extrabold text-white rounded-full shadow ${isSold?'bg-red-600':'bg-green-500'}">
                        ${isSold?'TERJUAL':'TERSEDIA'}
                    </span>
                </div>
                <div class="p-5">
                    <h3 class="font-bold text-xl text-gray-800 mb-1">${c.model}</h3>
                    <p class="text-sm text-gray-500 mb-3">${c.brand_name || 'Brand ID: '+c.brand_id} | ${c.year}</p>
                    <p class="text-2xl font-extrabold text-secondary mb-4">Rp ${parseInt(c.price).toLocaleString('id-ID')}</p>
                    ${actionButton}
                </div>
            </div>`;
        });
    });
}

// --- RENDER: OTHER DATA ---
function loadEmployees() {
    const t = document.querySelector('#employee-table tbody');
    if(!t) return;
    fetchData(ENDPOINTS.employees).then(d => {
        t.innerHTML = '';
        if(d.length===0) { t.innerHTML='<tr><td colspan="5" class="p-4 text-center">Belum ada data pegawai</td></tr>'; return; }
        d.forEach(e => {
            t.innerHTML += `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 font-medium">${e.name}</td>
                <td class="p-4"><span class="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">${e.position}</span></td>
                <td class="p-4">${e.email}</td>
                <td class="p-4">${e.phone}</td>
                <td class="p-4"><button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="text-red-500 hover:text-red-700"><i class="bi bi-trash-fill"></i></button></td>
            </tr>`;
        });
    });
}

function loadCustomers() {
    const t = document.querySelector('#customer-table tbody');
    if(!t) return;
    fetchData(ENDPOINTS.customers).then(d => {
        t.innerHTML = '';
        if(d.length===0) { t.innerHTML='<tr><td colspan="5" class="p-4 text-center">Belum ada data pelanggan</td></tr>'; return; }
        d.forEach(c => {
            t.innerHTML += `
            <tr class="border-b hover:bg-gray-50"><td class="p-4 font-medium">${c.name}</td><td class="p-4">${c.email}</td><td class="p-4">${c.phone}</td><td class="p-4 truncate max-w-xs">${c.address}</td><td class="p-4"><button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="text-red-500 hover:text-red-700"><i class="bi bi-trash-fill"></i></button></td></tr>`;
        });
    });
}

function loadSales() {
    const t = document.querySelector('#salesTable tbody');
    if(!t) return;
    fetchData(ENDPOINTS.sales).then(d => {
        t.innerHTML = '';
        if(d.length===0) { t.innerHTML='<tr><td colspan="6" class="p-4 text-center">Belum ada transaksi</td></tr>'; return; }
        d.forEach((s, i) => {
            t.innerHTML += `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 text-gray-400">${i+1}</td>
                <td class="p-4 font-semibold">${s.sale_date}</td>
                <td class="p-4">
                    <div class="font-bold text-gray-800">${s.customer_name.split('|')[0]}</div>
                    <div class="text-xs text-gray-500">${s.customer_name.split('|')[1] || ''}</div>
                </td>
                <td class="p-4 text-primary font-medium">${s.model}</td>
                <td class="p-4 font-mono font-bold text-green-700">Rp ${parseInt(s.total_price).toLocaleString('id-ID')}</td>
                <td class="p-4"><button onclick="deleteSale(${s.id})" class="bg-red-100 text-red-600 px-3 py-1 rounded text-xs font-bold hover:bg-red-200 transition">BATALKAN</button></td>
            </tr>`;
        });
    });
}

// --- LOGIKA TRANSAKSI & DROPDOWN ---
function prepareTransactionOptions() {
    // 1. Populate Salesman (Pegawai)
    fetchData(ENDPOINTS.employees).then(data => {
        const sel = document.getElementById('sale-employee-name');
        if(sel) {
            sel.innerHTML = '<option value="">-- Pilih Salesman --</option>';
            if(data.length > 0) {
                data.forEach(e => sel.innerHTML += `<option value="${e.name}">${e.name} (${e.position})</option>`);
            } else {
                sel.innerHTML += '<option disabled>Data Pegawai Kosong</option>';
            }
        }
    });

    // 2. Populate Customer
    fetchData(ENDPOINTS.customers).then(data => {
        const sel = document.getElementById('sale-customer-name');
        if(sel) {
            sel.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
            if(data.length > 0) {
                data.forEach(c => sel.innerHTML += `<option value="${c.name}">${c.name} - ${c.phone}</option>`);
            } else {
                sel.innerHTML += '<option disabled>Data Pelanggan Kosong</option>';
            }
        }
    });

    // 3. Populate Insurance
    fetchData(ENDPOINTS.insurances).then(data => {
        const container = document.getElementById('insurance-options');
        if(container) {
            container.innerHTML = '';
            if(data.length === 0) {
                container.innerHTML = '<p class="text-xs text-gray-400 italic p-2">Belum ada paket asuransi.</p>';
            } else {
                data.forEach(ins => {
                    container.innerHTML += `
                    <div class="flex items-center justify-between p-2 hover:bg-blue-50 rounded border border-transparent hover:border-blue-100 transition">
                        <div class="flex items-center space-x-3">
                            <input type="checkbox" id="ins-${ins.id}" value="${ins.cost}" class="insurance-check w-5 h-5 text-primary rounded focus:ring-primary cursor-pointer" onchange="calculateTotal()">
                            <div>
                                <label for="ins-${ins.id}" class="text-sm font-medium text-gray-700 cursor-pointer select-none block">${ins.name}</label>
                                <span class="text-xs text-gray-400">${ins.provider}</span>
                            </div>
                        </div>
                        <span class="text-sm font-bold text-secondary">+Rp ${parseInt(ins.cost).toLocaleString('id-ID')}</span>
                    </div>`;
                });
            }
        }
    });
}

// ... (Sisa fungsi openSaleModal, calculateTotal, handleSaleSubmit, dll SAMA seperti sebelumnya)
// Pastikan fungsi-fungsi CRUD generic dan Init Login tetap ada di bawah sini.

function openSaleModal(carId, model, price) {
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('sale-car-model').innerText = model;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(price).toLocaleString('id-ID');
    document.getElementById('base-car-price').value = price;
    document.getElementById('sale-date').valueAsDate = new Date();
    
    // Reset form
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
    
    if(!cust || !emp) { alert("Mohon lengkapi data Pelanggan dan Salesman!"); return; }

    let insuranceNotes = [];
    document.querySelectorAll('.insurance-check:checked').forEach(c => {
        // Ambil nama asuransi dari label
        const label = document.querySelector(`label[for="${c.id}"]`).innerText;
        insuranceNotes.push(label);
    });
    const insuranceText = insuranceNotes.length > 0 ? ` | Asuransi: ${insuranceNotes.join(', ')}` : '';

    const data = {
        car_id: document.getElementById('sale-car-id').value,
        customer_name: `${cust} (Sales: ${emp})${insuranceText}`,
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };

    fetch(ENDPOINTS.sales, { method:'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message);
        if(res.success) { closeModal('sale-modal'); loadSales(); loadCars(); }
    });
}

function handleCreate(e, ep, reload) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    fetch(ep, { method:'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => { alert(res.message || (res.success?'Sukses':'Gagal')); if(res.success){ reload(); closeModal(e.target.closest('div').id); e.target.reset(); } });
}

function deleteItem(ep, id, reload) {
    if(confirm('Hapus data ini permanen?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()});
}

function deleteSale(id) {
    if(confirm('Batalkan transaksi ini? Stok mobil akan dikembalikan.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();});
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initShowPassword();
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:e.target.email.value, password:document.getElementById('passInput').value}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); localStorage.setItem('user_name',d.user); location.reload(); } else { alert(d.message); } });
    });
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    document.getElementById('car-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleCreate(e, ENDPOINTS.employees, loadEmployees));
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
});

function initShowPassword(){
    const t=document.getElementById('togglePassword'), i=document.getElementById('passInput');
    if(t&&i) t.addEventListener('click', ()=>{ i.type=i.type==='password'?'text':'password'; t.querySelector('i').className=i.type==='password'?'bi bi-eye-slash text-xl':'bi bi-eye text-xl'; });
}

function openModal(id){document.getElementById(id).classList.remove('hidden')}
function closeModal(id){document.getElementById(id).classList.add('hidden')}
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; window.openSaleModal=openSaleModal; window.calculateTotal=calculateTotal;