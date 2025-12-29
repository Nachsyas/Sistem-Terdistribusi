// FILE: js/app.js

// --- CONFIGURATION ---
const BASE_URL = 'http://localhost/showroom-project/api'; // Pastikan sesuai server

const ENDPOINTS = {
    login: `${BASE_URL}/login.php`,
    cars: `${BASE_URL}/cars.php`,
    customers: `${BASE_URL}/customers.php`,
    employees: `${BASE_URL}/employees.php`,
    sales: `${BASE_URL}/sales.php`,
    insurances: `${BASE_URL}/insurances.php` // Endpoint Asuransi aktif
};

// --- AUTH UTILS ---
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

// --- LOAD ALL DATA ---
function loadAllData() {
    loadCars(); 
    loadCustomers(); 
    loadEmployees(); 
    loadSales(); 
    prepareTransactionOptions(); // Memuat Customer, Employee, dan Asuransi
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

// --- LOGIKA HITUNG TOTAL (MOBIL + ASURANSI) ---
function calculateTotal() {
    const basePrice = parseFloat(document.getElementById('base-car-price').value) || 0;
    const insuranceSelect = document.getElementById('sale-insurance-id');
    
    // Ambil harga asuransi dari atribut data-cost
    const selectedOption = insuranceSelect.options[insuranceSelect.selectedIndex];
    const insuranceCost = parseFloat(selectedOption?.getAttribute('data-cost')) || 0;
    
    const total = basePrice + insuranceCost;

    // Update Hidden Input & Tampilan
    document.getElementById('sale-total-price').value = total;
    document.getElementById('display-total-price').value = "Rp " + total.toLocaleString('id-ID');
}

// --- FUNGSI JUAL (TRANSAKSI BARU) ---
function openSaleModal(carId, carModel, carPrice) {
    document.getElementById('sale-form').reset();
    document.getElementById('sale-id').value = ""; // Reset ID (Mode POST)
    
    // Set Data Awal
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('base-car-price').value = carPrice;
    
    // Reset Asuransi ke default
    const insuranceSelect = document.getElementById('sale-insurance-id');
    if(insuranceSelect) insuranceSelect.selectedIndex = 0;

    // Hitung Total Awal (Tanpa Asuransi)
    calculateTotal();
    
    // Update Text UI
    document.querySelector('#sale-modal h3').innerText = "Transaksi Baru";
    document.getElementById('sale-car-model').innerText = carModel;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: Rp " + parseInt(carPrice).toLocaleString('id-ID');
    document.getElementById('sale-date').value = new Date().toISOString().split('T')[0];

    openModal('sale-modal');
}

// --- FUNGSI EDIT RIWAYAT PENJUALAN ---
function openEditSale(sale) {
    document.getElementById('sale-id').value = sale.id;
    document.getElementById('sale-date').value = sale.sale_date;
    document.getElementById('sale-customer-id').value = sale.customer_id || ""; 
    document.getElementById('sale-employee-id').value = sale.employee_id || "";
    document.getElementById('sale-payment-method').value = sale.payment_method;
    
    // Set Asuransi jika ada
    const insuranceSelect = document.getElementById('sale-insurance-id');
    if(insuranceSelect && sale.insurance_id) {
        insuranceSelect.value = sale.insurance_id;
    } else if (insuranceSelect) {
        insuranceSelect.value = "";
    }

    // Pada mode edit, kita override hitungan otomatis dengan harga dari DB
    document.getElementById('sale-total-price').value = sale.total_price;
    document.getElementById('base-car-price').value = sale.total_price; // Trick agar calculateTotal tidak merusak
    document.getElementById('display-total-price').value = "Rp " + parseInt(sale.total_price).toLocaleString('id-ID');
    
    document.getElementById('sale-car-model').innerText = sale.model + " (Mode Edit)";
    document.getElementById('sale-car-price-display').innerText = "Unit dikunci saat edit";
    
    document.querySelector('#sale-modal h3').innerText = "Edit Transaksi";
    openModal('sale-modal');
}

// --- FUNGSI EDIT DATA MASTER ---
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

// --- LOAD VIEWS ---
function loadCars() {
    const l = document.getElementById('car-list');
    if(!l) return;
    fetchData(ENDPOINTS.cars).then(d => {
        l.innerHTML = '';
        if(d.length === 0) {
            l.innerHTML = '<p class="text-center text-gray-500 w-full col-span-3">Belum ada data mobil.</p>';
            return;
        }

        d.forEach(c => {
            const isSold = c.is_sold == 1;
            
            // Logika cek gambar
            let img = c.image_url ? c.image_url.trim() : ''; 
            if (!img) {
                img = 'https://via.placeholder.com/300?text=No+Image';
            } else if (!img.startsWith('http')) {
                const rootUrl = BASE_URL.replace('/api', ''); 
                img = `${rootUrl}/uploads/${img}`;
            }
            
            const safeData = JSON.stringify(c).replace(/'/g, "&#39;");
            
            const actionBtn = isSold 
                ? `<button disabled class="w-full bg-gray-400 text-white py-2 rounded font-bold cursor-not-allowed">TERJUAL</button>` 
                : `<button onclick="openSaleModal(${c.id},'${c.model}',${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900 font-bold shadow">JUAL</button>`;

            // PERUBAHAN ADA DI SINI: Penambahan tombol tong sampah (Delete) di sebelah tombol Edit
            l.innerHTML += `
            <div class="bg-white rounded shadow overflow-hidden relative group hover:shadow-xl transition">
                <div class="relative h-56 bg-gray-200">
                    <img src="${img}" class="w-full h-full object-cover ${isSold?'grayscale':''}" onerror="this.onerror=null; this.src='https://via.placeholder.com/300?text=Error';">
                    
                    <div class="absolute top-2 right-2 flex gap-1 z-10">
                        <button onclick='openEditCar(${safeData})' class="bg-yellow-400 text-white p-2 rounded-full hover:bg-yellow-500 shadow" title="Edit Mobil"><i class="bi bi-pencil-square"></i></button>
                        
                        <button onclick="deleteItem('${ENDPOINTS.cars}', ${c.id}, loadCars)" class="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow" title="Hapus Mobil"><i class="bi bi-trash-fill"></i></button>
                    </div>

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

// --- POPULATE DROPDOWNS ---
function prepareTransactionOptions() {
    // 1. Pelanggan
    fetchData(ENDPOINTS.customers).then(d => {
        const s = document.getElementById('sale-customer-id');
        if(s) {
            s.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
            d.forEach(c => s.innerHTML += `<option value="${c.id}">${c.name}</option>`);
        }
    });
    // 2. Salesman
    fetchData(ENDPOINTS.employees).then(d => {
        const s = document.getElementById('sale-employee-id');
        if(s) {
            s.innerHTML = '<option value="">-- Pilih Salesman --</option>';
            d.forEach(e => s.innerHTML += `<option value="${e.id}">${e.name}</option>`);
        }
    });
    // 3. Asuransi (Load & Append)
    fetchData(ENDPOINTS.insurances).then(d => {
        const s = document.getElementById('sale-insurance-id');
        if(s) {
            s.innerHTML = '<option value="" data-cost="0">-- Tanpa Asuransi --</option>';
            d.forEach(i => {
                s.innerHTML += `<option value="${i.id}" data-cost="${i.cost}">${i.name} (+Rp ${parseInt(i.cost).toLocaleString('id-ID')})</option>`;
            });
        }
    });
}

// --- SUBMIT HANDLERS ---
function handleGenericSubmit(e, endpoint, reloadFunc) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    const method = data.id ? 'PUT' : 'POST';

    fetch(endpoint, { method: method, headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message || (res.success ? 'Sukses' : 'Gagal'));
        if (res.success) {
            // PERBAIKAN DI SINI:
            const modalElement = e.target.closest('.fixed'); 
            if(modalElement) closeModal(modalElement.id);
            
            reloadFunc(); 
        }
    })
    .catch(err => console.error("Error submit:", err)); // Tambahkan log error agar mudah dilacak
}

function handleSaleSubmit(e) {
    e.preventDefault();
    const saleId = document.getElementById('sale-id').value;
    const data = {
        id: saleId,
        car_id: document.getElementById('sale-car-id').value,
        customer_id: document.getElementById('sale-customer-id').value,
        employee_id: document.getElementById('sale-employee-id').value,
        insurance_id: document.getElementById('sale-insurance-id').value, // Kirim ID Asuransi
        payment_method: document.getElementById('sale-payment-method').value,
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };
    
    const method = saleId ? 'PUT' : 'POST';
    
    fetch(ENDPOINTS.sales, { method: method, headers: getAuthHeaders(), body: JSON.stringify(data) })
    .then(r => r.json()).then(res => {
        alert(res.message);
        if(res.success) { 
            closeModal('sale-modal'); 
            loadSales(); 
            if(!saleId) loadCars(); // Jika baru, reload agar jadi TERJUAL
        }
    });
}

// --- HELPERS ---
function openModal(id){document.getElementById(id).classList.remove('hidden')}
function closeModal(id){
    document.getElementById(id).classList.add('hidden');
    const form = document.querySelector(`#${id} form`);
    if(form) {
        form.reset();
        const idInput = form.querySelector('input[name="id"]');
        if(idInput) idInput.value = ""; 
    }
    const title = document.querySelector(`#${id} h3`);
    if(title && title.innerText.includes('Edit')) title.innerText = title.innerText.replace('Edit', 'Form');
}
function deleteItem(ep, id, reload) { if(confirm('Hapus data?')) fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);reload()}); }
function deleteSale(id) { if(confirm('Batalkan penjualan? Stok kembali.')) fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() }).then(r=>r.json()).then(d=>{alert(d.message);loadSales();loadCars();}); }

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    
    // Login
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        fetch(ENDPOINTS.login, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:e.target.email.value, password:document.getElementById('passInput').value}) })
        .then(r=>r.json()).then(d=>{ if(d.status==='success'){ localStorage.setItem('jwt_token',d.token); location.reload(); } else { alert(d.message); } });
    });
    
    // Submit Handlers
    document.getElementById('car-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.employees, loadEmployees));
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    
    // Hitung ulang harga jika asuransi berubah
    document.getElementById('sale-insurance-id')?.addEventListener('change', calculateTotal);

    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ localStorage.clear(); location.reload(); });
});

// EXPORT GLOBALS
window.openModal=openModal; window.closeModal=closeModal; window.deleteItem=deleteItem; window.deleteSale=deleteSale; 
window.openSaleModal=openSaleModal; window.openEditSale=openEditSale; 
window.openEditCar=openEditCar; window.openEditCustomer=openEditCustomer; window.openEditEmployee=openEditEmployee;