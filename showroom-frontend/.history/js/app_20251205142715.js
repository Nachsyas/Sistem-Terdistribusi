// FILE: js/app.js

// --- CONFIGURATION ---
const BASE_URL = 'http://localhost/showroom-project/api'; // Pastikan path sesuai folder htdocs
const ENDPOINTS = {
    login: `${BASE_URL}/login.php`,
    cars: `${BASE_URL}/cars.php`,
    customers: `${BASE_URL}/customers.php`,
    employees: `${BASE_URL}/employees.php`,
    sales: `${BASE_URL}/sales.php`,
    insurances: `${BASE_URL}/insurances.php`
};

// --- AUTHENTICATION HELPER ---
function getAuthHeaders() {
    return { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${localStorage.getItem('jwt_token')}` 
    };
}

function checkAuth() {
    const token = localStorage.getItem('jwt_token');
    const loginModal = document.getElementById('login-modal');
    const appContainer = document.getElementById('app-container');

    if (!token) {
        if(loginModal) loginModal.classList.remove('hidden');
        if(appContainer) appContainer.classList.add('hidden');
    } else {
        if(loginModal) loginModal.classList.add('hidden');
        if(appContainer) appContainer.classList.remove('hidden');
        loadAllData();
    }
}

function loadAllData() {
    loadCars(); 
    loadCustomers(); 
    loadEmployees(); 
    loadSales(); 
    prepareTransactionOptions();
}

async function fetchData(url) {
    try {
        const res = await fetch(url, { headers: getAuthHeaders() });
        const json = await res.json();
        if (Array.isArray(json)) return json;
        if (json.success && Array.isArray(json.data)) return json.data;
        return [];
    } catch (e) { 
        console.error("Fetch Error:", e); 
        return []; 
    }
}

// --- FORMATTER ---
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
};

// --- FUNGSI UTAMA: TRANSAKSI PENJUALAN (MISSING FUNCTION FIXED) ---
function openSaleModal(carId, carModel, carPrice) {
    // 1. Reset Form & Hidden ID (Penting agar tidak dianggap Edit)
    document.getElementById('sale-form').reset();
    document.getElementById('sale-id').value = ""; 
    
    // 2. Isi Hidden Input untuk Data Mobil
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('base-car-price').value = carPrice;
    document.getElementById('sale-total-price').value = carPrice; 
    
    // 3. Update Tampilan Modal
    document.querySelector('#sale-modal h3').innerText = "Transaksi Baru";
    document.getElementById('sale-car-model').innerText = carModel;
    document.getElementById('sale-car-price-display').innerText = "Harga Unit: " + formatRupiah(carPrice);
    document.getElementById('display-total-price').value = formatRupiah(carPrice);
    
    // 4. Set Tanggal Default Hari Ini
    document.getElementById('sale-date').value = new Date().toISOString().split('T')[0];

    // 5. Buka Modal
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

// --- FUNGSI EDIT SALES (RIWAYAT) ---
function openEditSale(sale) {
    document.getElementById('sale-id').value = sale.id;
    
    // Set form values
    document.getElementById('sale-date').value = sale.sale_date;
    document.getElementById('sale-customer-id').value = sale.customer_id || ""; 
    document.getElementById('sale-employee-id').value = sale.employee_id || "";
    document.getElementById('sale-payment-method').value = sale.payment_method;
    
    // Harga (jika diedit, pakai harga lama dari transaksi)
    document.getElementById('sale-total-price').value = sale.total_price;
    document.getElementById('display-total-price').value = formatRupiah(sale.total_price);
    
    // Info Mobil
    document.getElementById('sale-car-model').innerText = sale.model + " (Mode Edit)";
    document.getElementById('sale-car-price-display').innerText = "Unit tidak dapat diubah saat edit";
    
    document.querySelector('#sale-modal h3').innerText = "Edit Transaksi";
    openModal('sale-modal');
}

// --- LOAD DATA (TAMPILAN) ---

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
            let img = c.image_url || '';
            // Fix logic path gambar
            if(img && !img.startsWith('http')) {
                // Asumsi uploads ada di root project showroom-project/uploads
                const rootUrl = BASE_URL.replace('/api', ''); 
                img = `${rootUrl}/uploads/${img}`;
            } else if(!img) {
                img = 'https://via.placeholder.com/300?text=No+Image';
            }
            
            const safeData = JSON.stringify(c).replace(/'/g, "&#39;");
            
            // LOGIC BUTTON JUAL
            const actionBtn = isSold 
                ? `<button disabled class="w-full bg-gray-400 text-white py-2 rounded font-bold cursor-not-allowed flex items-center justify-center gap-2"><i class="bi bi-check-circle-fill"></i> TERJUAL</button>` 
                : `<button onclick="openSaleModal(${c.id}, '${c.model}', ${c.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-900 font-bold shadow transition flex items-center justify-center gap-2"><i class="bi bi-cart-plus-fill"></i> JUAL</button>`;

            l.innerHTML += `
            <div class="bg-white rounded-lg shadow hover:shadow-2xl transition duration-300 overflow-hidden relative group border border-gray-100">
                <div class="relative h-56 bg-gray-200 overflow-hidden">
                    <img src="${img}" class="w-full h-full object-cover transition duration-500 group-hover:scale-110 ${isSold?'grayscale':''}">
                    <button onclick='openEditCar(${safeData})' class="absolute top-2 right-2 bg-yellow-400 text-white w-8 h-8 rounded-full hover:bg-yellow-500 shadow z-10 flex items-center justify-center"><i class="bi bi-pencil-square"></i></button>
                    ${isSold ? '<div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"><span class="text-white font-bold text-2xl tracking-widest border-4 border-white px-4 py-1 rotate-[-15deg]">SOLD OUT</span></div>' : ''}
                </div>
                <div class="p-5">
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <h3 class="font-bold text-lg text-gray-800 leading-tight">${c.model}</h3>
                            <p class="text-xs text-gray-500 font-semibold mt-1"><i class="bi bi-calendar"></i> ${c.year} • <i class="bi bi-palette"></i> ${c.color || 'Standar'}</p>
                        </div>
                    </div>
                    <p class="text-primary font-extrabold text-2xl my-3">${formatRupiah(c.price)}</p>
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
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-3 font-semibold text-gray-700">${c.name}</td>
                <td class="p-3 text-gray-600">${c.email||'-'}</td>
                <td class="p-3 text-gray-600">${c.phone||'-'}</td>
                <td class="p-3 flex gap-2">
                    <button onclick='openEditCustomer(${safeData})' class="bg-yellow-100 text-yellow-600 p-2 rounded hover:bg-yellow-200"><i class="bi bi-pencil-square"></i></button>
                    <button onclick="deleteItem('${ENDPOINTS.customers}',${c.id},loadCustomers)" class="bg-red-100 text-red-600 p-2 rounded hover:bg-red-200"><i class="bi bi-trash"></i></button>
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
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-3 font-semibold text-gray-700">${e.name}</td>
                <td class="p-3"><span class="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">${e.position||'Sales'}</span></td>
                <td class="p-3 text-gray-600">${e.phone}</td>
                <td class="p-3 flex gap-2">
                    <button onclick='openEditEmployee(${safeData})' class="bg-yellow-100 text-yellow-600 p-2 rounded hover:bg-yellow-200"><i class="bi bi-pencil-square"></i></button>
                    <button onclick="deleteItem('${ENDPOINTS.employees}',${e.id},loadEmployees)" class="bg-red-100 text-red-600 p-2 rounded hover:bg-red-200"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`;
        });
    });
}

function loadSales() {
    const t = document.querySelector('#salesTable tbody');
    fetchData(ENDPOINTS.sales).then(d => {
        t.innerHTML = '';
        if(d.length === 0) {
            t.innerHTML = '<tr><td colspan="8" class="text-center p-4 text-gray-500">Belum ada riwayat penjualan.</td></tr>';
            return;
        }
        d.forEach((s,i) => {
            const safeData = JSON.stringify(s).replace(/'/g, "&#39;");
            t.innerHTML += `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-4 text-gray-400 text-center">${i+1}</td>
                <td class="p-4 font-bold text-gray-700">${s.sale_date}</td>
                <td class="p-4">
                    <div class="font-bold text-gray-800">${s.customer_name||'Unknown'}</div>
                    <div class="text-xs text-gray-500">Sales: ${s.employee_name||'-'}</div>
                </td>
                <td class="p-4 text-primary font-bold text-lg">${s.model || 'Mobil Dihapus'}</td>
                <td class="p-4 font-mono text-green-700 font-bold whitespace-nowrap">${formatRupiah(s.total_price)}</td>
                <td class="p-4"><span class="px-2 py-1 rounded text-xs font-bold uppercase ${s.payment_method==='Cash'?'bg-green-100 text-green-800':'bg-purple-100 text-purple-800'}">${s.payment_method||'Cash'}</span></td>
                <td class="p-4">
                    <div class="flex gap-1">
                        <button onclick='openEditSale(${safeData})' class="bg-yellow-50 text-yellow-600 hover:bg-yellow-100 px-3 py-1 rounded border border-yellow-200 text-xs font-bold transition">EDIT</button>
                        <button onclick="deleteSale(${s.id})" class="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded border border-red-200 text-xs font-bold transition">BATAL</button>
                    </div>
                </td>
            </tr>`;
        });
    });
}

// --- GENERIC SUBMIT (HANDLE POST & PUT OTOMATIS) ---
function handleGenericSubmit(e, endpoint, reloadFunc) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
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
            closeModal(e.target.closest('div').parentElement.id); // Mencari ID modal parent
            reloadFunc(); 
        }
    })
    .catch(err => alert("Terjadi kesalahan sistem: " + err));
}

function handleSaleSubmit(e) {
    e.preventDefault();
    const saleId = document.getElementById('sale-id').value;
    
    const data = {
        id: saleId, // Jika kosong = POST, jika ada = PUT
        car_id: document.getElementById('sale-car-id').value,
        customer_id: document.getElementById('sale-customer-id').value,
        employee_id: document.getElementById('sale-employee-id').value,
        payment_method: document.getElementById('sale-payment-method').value,
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };

    const method = saleId ? 'PUT' : 'POST';

    fetch(ENDPOINTS.sales, { 
        method: method, 
        headers: getAuthHeaders(), 
        body: JSON.stringify(data) 
    })
    .then(r => r.json())
    .then(res => {
        alert(res.message);
        if(res.success) { 
            closeModal('sale-modal'); 
            loadSales(); // Reload tabel sales
            // Jika ini penjualan baru (POST), refresh juga daftar mobil agar tombol berubah jadi TERJUAL
            if(!saleId) loadCars(); 
        }
    })
    .catch(err => alert("Error Transaksi: " + err));
}

// --- HELPERS ---
function prepareTransactionOptions() {
    // Load Customer Options
    fetchData(ENDPOINTS.customers).then(d => {
        const s = document.getElementById('sale-customer-id');
        s.innerHTML = '<option value="">-- Pilih Pelanggan --</option>';
        d.forEach(c => s.innerHTML += `<option value="${c.id}">${c.name}</option>`);
    });
    // Load Employee Options
    fetchData(ENDPOINTS.employees).then(d => {
        const s = document.getElementById('sale-employee-id');
        s.innerHTML = '<option value="">-- Pilih Salesman --</option>';
        d.forEach(e => s.innerHTML += `<option value="${e.id}">${e.name}</option>`);
    });
}

function openModal(id){
    document.getElementById(id).classList.remove('hidden');
}

function closeModal(id){
    document.getElementById(id).classList.add('hidden');
    const form = document.querySelector(`#${id} form`);
    if(form) {
        form.reset();
        const idInput = form.querySelector('input[name="id"]');
        if(idInput) idInput.value = ""; // Reset Hidden ID
    }
}

function deleteItem(ep, id, reload) { 
    if(confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        fetch(`${ep}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() })
        .then(r=>r.json())
        .then(d=>{
            alert(d.message);
            reload();
        })
        .catch(err => console.error(err));
    }
}

function deleteSale(id) { 
    if(confirm('Batalkan transaksi penjualan ini? Stok mobil akan dikembalikan.')) {
        fetch(`${ENDPOINTS.sales}?id=${id}`, { method:'DELETE', headers: getAuthHeaders() })
        .then(r=>r.json())
        .then(d=>{
            alert(d.message);
            loadSales();
            loadCars(); // Reload mobil agar stok kembali tersedia (tombol JUAL muncul lagi)
        }); 
    }
}

// --- EVENT LISTENERS ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();

    // Login Handler
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        const originalText = btn.innerText;
        btn.innerText = "Loading...";
        btn.disabled = true;

        fetch(ENDPOINTS.login, { 
            method:'POST', 
            headers:{'Content-Type':'application/json'}, 
            body:JSON.stringify({
                email:e.target.email.value, 
                password:document.getElementById('passInput').value
            }) 
        })
        .then(r=>r.json())
        .then(d=>{ 
            if(d.status==='success'){ 
                localStorage.setItem('jwt_token',d.token); 
                location.reload(); 
            } else { 
                alert(d.message); 
            } 
        })
        .finally(() => {
            btn.innerText = originalText;
            btn.disabled = false;
        });
    });
    
    // Form Submit Handlers
    document.getElementById('car-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.cars, loadCars));
    document.getElementById('customer-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.customers, loadCustomers));
    document.getElementById('employee-form')?.addEventListener('submit', e => handleGenericSubmit(e, ENDPOINTS.employees, loadEmployees));
    
    document.getElementById('sale-form')?.addEventListener('submit', handleSaleSubmit);
    
    // Logout Handler
    document.getElementById('logout-btn')?.addEventListener('click', ()=>{ 
        if(confirm("Yakin ingin keluar?")) {
            localStorage.clear(); 
            location.reload(); 
        }
    });
});

// EXPORT GLOBALS (Agar bisa dipanggil dari onclick di HTML)
window.openModal = openModal; 
window.closeModal = closeModal; 
window.deleteItem = deleteItem; 
window.deleteSale = deleteSale; 
window.openSaleModal = openSaleModal; 
window.openEditSale = openEditSale; 
window.openEditCar = openEditCar; 
window.openEditCustomer = openEditCustomer; 
window.openEditEmployee = openEditEmployee;