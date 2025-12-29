// ==========================================================
// KONFIGURASI API
// ==========================================================
const BASE_URL = 'http://localhost/showroom-project/api';
const ENDPOINTS = {
    login: `${BASE_URL}/login.php`,
    cars: `${BASE_URL}/cars.php`,
    customers: `${BASE_URL}/customers.php`,
    employees: `${BASE_URL}/employees.php`,
    sales: `${BASE_URL}/sales.php`,
    brands: `${BASE_URL}/brands.php`
};

// ==========================================================
// UTILS: HEADER & AUTH
// ==========================================================
function getAuthHeaders() {
    const token = localStorage.getItem('jwt_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // Header Wajib untuk Token
    };
}

function checkAuth() {
    const token = localStorage.getItem('jwt_token');
    if (!token) {
        document.getElementById('login-modal').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    } else {
        document.getElementById('login-modal').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        // Set nama user
        const userName = localStorage.getItem('user_name');
        if(userName) document.getElementById('user-display').innerText = `Halo, ${userName}`;
    }
}

// ==========================================================
// EVENT LISTENER UTAMA
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Cek Status Login
    checkAuth();

    // 2. Inisialisasi Fitur Mata (Show Password)
    initShowPassword();

    // 3. Handle Login Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // 4. Handle Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        if(confirm("Yakin ingin keluar?")) {
            localStorage.clear();
            location.reload();
        }
    });

    // 5. Load Data Dashboard (Jika sudah login)
    if (localStorage.getItem('jwt_token')) {
        loadCars();
        loadCustomers();
        loadEmployees();
        loadSales();
        loadDropdownData(); // Siapkan data untuk dropdown transaksi
    }

    // 6. Handle Form Submits (Tambah Data)
    document.getElementById('car-form').addEventListener('submit', (e) => handleCreate(e, ENDPOINTS.cars, loadCars, 'car-modal'));
    document.getElementById('customer-form').addEventListener('submit', (e) => handleCreate(e, ENDPOINTS.customers, loadCustomers, 'customer-modal'));
    document.getElementById('employee-form').addEventListener('submit', (e) => handleCreate(e, ENDPOINTS.employees, loadEmployees, 'employee-modal'));
    document.getElementById('sale-form').addEventListener('submit', handleSaleSubmit);
});

// ==========================================================
// FITUR 1: LOGIN & PASSWORD
// ==========================================================
function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value;
    const password = document.getElementById('passInput').value; // Ambil dari ID passInput

    fetch(ENDPOINTS.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success' || data.token) {
            localStorage.setItem('jwt_token', data.token);
            localStorage.setItem('user_name', data.user);
            alert("Login Berhasil!");
            location.reload();
        } else {
            alert("Login Gagal: " + (data.message || "Cek email/password"));
        }
    })
    .catch(err => console.error(err));
}

function initShowPassword() {
    const toggleBtn = document.getElementById('togglePassword');
    const passInput = document.getElementById('passInput');

    if (toggleBtn && passInput) {
        toggleBtn.addEventListener('click', function() {
            // Ubah Tipe Input
            const type = passInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passInput.setAttribute('type', type);
            
            // Ubah Ikon (Menggunakan Bootstrap Icons Class)
            const icon = this.querySelector('i');
            if(icon) {
                icon.classList.toggle('bi-eye');
                icon.classList.toggle('bi-eye-slash');
            }
        });
    }
}

// ==========================================================
// FITUR 2: LOAD DATA (READ)
// ==========================================================
async function fetchData(url) {
    try {
        const res = await fetch(url, { headers: getAuthHeaders() }); // Pakai Header Auth
        const json = await res.json();
        return json.success || Array.isArray(json) ? (json.data || json) : [];
    } catch (error) {
        console.error("Fetch Error:", error);
        return [];
    }
}

function loadCars() {
    const container = document.getElementById('car-list');
    if (!container) return;
    
    fetchData(ENDPOINTS.cars).then(data => {
        container.innerHTML = '';
        data.forEach(car => {
            const isSold = car.status === 'sold' || car.is_sold == 1;
            const imgUrl = `http://localhost/showroom-project/uploads/${car.image_url || car.image || 'default.jpg'}`;
            
            container.innerHTML += `
            <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
                <div class="h-48 bg-gray-200 relative">
                    <img src="${imgUrl}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/300?text=No+Image'">
                    <span class="absolute top-2 right-2 px-2 py-1 text-xs font-bold text-white rounded ${isSold ? 'bg-red-600' : 'bg-green-600'}">
                        ${isSold ? 'TERJUAL' : 'TERSEDIA'}
                    </span>
                </div>
                <div class="p-4">
                    <h3 class="font-bold text-lg text-primary">${car.model}</h3>
                    <p class="text-sm text-gray-500">${car.brand_name || 'Brand ID: '+car.brand_id} - ${car.year}</p>
                    <p class="text-xl font-bold text-secondary mt-2">Rp ${parseInt(car.price).toLocaleString('id-ID')}</p>
                    
                    <div class="mt-4">
                        ${isSold 
                            ? '<button disabled class="w-full bg-gray-300 text-gray-500 py-2 rounded cursor-not-allowed">Unit Tidak Tersedia</button>' 
                            : `<button onclick="openSaleModal(${car.id}, '${car.model}', ${car.price})" class="w-full bg-primary text-white py-2 rounded hover:bg-blue-800 transition">Proses Jual</button>`
                        }
                    </div>
                </div>
            </div>`;
        });
    });
}

function loadCustomers() {
    const tbody = document.querySelector('#customer-table tbody');
    if(!tbody) return;
    fetchData(ENDPOINTS.customers).then(data => {
        tbody.innerHTML = '';
        data.forEach(c => {
            tbody.innerHTML += `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 font-medium">${c.name}</td>
                <td class="p-4">${c.email}</td>
                <td class="p-4">${c.phone}</td>
                <td class="p-4 truncate max-w-xs">${c.address}</td>
                <td class="p-4">
                    <button onclick="deleteItem('${ENDPOINTS.customers}', ${c.id}, loadCustomers)" class="text-red-600 hover:text-red-800"><i class="bi bi-trash-fill"></i></button>
                </td>
            </tr>`;
        });
    });
}

function loadEmployees() {
    const tbody = document.querySelector('#employee-table tbody');
    if(!tbody) return;
    fetchData(ENDPOINTS.employees).then(data => {
        tbody.innerHTML = '';
        data.forEach(e => {
            tbody.innerHTML += `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 font-medium">${e.name}</td>
                <td class="p-4"><span class="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">${e.position}</span></td>
                <td class="p-4">${e.email}</td>
                <td class="p-4">${e.phone}</td>
                <td class="p-4">
                    <button onclick="deleteItem('${ENDPOINTS.employees}', ${e.id}, loadEmployees)" class="text-red-600 hover:text-red-800"><i class="bi bi-trash-fill"></i></button>
                </td>
            </tr>`;
        });
    });
}

function loadSales() {
    const tbody = document.querySelector('#salesTable tbody');
    if(!tbody) return;
    fetchData(ENDPOINTS.sales).then(data => {
        tbody.innerHTML = '';
        data.forEach((s, i) => {
            tbody.innerHTML += `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 text-gray-400">${i+1}</td>
                <td class="p-4">${s.sale_date || s.date}</td>
                <td class="p-4 font-bold">${s.customer_name || s.customer}</td>
                <td class="p-4 text-primary">${s.model || s.car}</td>
                <td class="p-4 font-mono">Rp ${parseInt(s.total_price || s.total).toLocaleString('id-ID')}</td>
                <td class="p-4">
                    <button onclick="deleteSale(${s.id})" class="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200">Batal</button>
                </td>
            </tr>`;
        });
    });
}

// ==========================================================
// FITUR 3: CREATE & DELETE
// ==========================================================

// Fungsi Generic untuk Create Data (Cars, Customers, Employees)
function handleCreate(e, endpoint, reloadFunc, modalId) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(res => {
        if(res.success) {
            alert('Berhasil disimpan!');
            closeModal(modalId);
            e.target.reset();
            reloadFunc(); // Refresh tabel
        } else {
            alert('Gagal: ' + res.message);
        }
    })
    .catch(console.error);
}

// Fungsi Generic untuk Delete
function deleteItem(endpoint, id, reloadFunc) {
    if(!confirm("Yakin hapus data ini?")) return;
    fetch(`${endpoint}?id=${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    })
    .then(res => res.json())
    .then(res => {
        if(res.success) {
            alert("Terhapus!");
            reloadFunc();
        } else {
            alert("Gagal hapus.");
        }
    });
}

// Khusus Delete Sale (Karena harus update status mobil)
function deleteSale(id) {
    if(!confirm("Batalkan penjualan ini? Stok mobil akan kembali tersedia.")) return;
    fetch(ENDPOINTS.sales, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({id: id})
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        loadSales();
        loadCars();
    });
}

// ==========================================================
// FITUR 4: TRANSAKSI (MODAL & LOGIC)
// ==========================================================

// Mengisi Dropdown Pelanggan di Modal Transaksi
function loadDropdownData() {
    fetchData(ENDPOINTS.customers).then(data => {
        const select = document.getElementById('sale-customer-name');
        if(select) {
            select.innerHTML = '<option value="">Pilih Pelanggan...</option>';
            data.forEach(c => {
                select.innerHTML += `<option value="${c.name}">${c.name}</option>`;
            });
        }
    });
}

function openSaleModal(carId, model, price) {
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('sale-car-model').innerText = model;
    document.getElementById('sale-car-price').innerText = "Rp " + parseInt(price).toLocaleString('id-ID');
    document.getElementById('sale-total-price').value = price;
    
    // Set tanggal hari ini default
    document.getElementById('sale-date').valueAsDate = new Date();
    
    openModal('sale-modal');
}

function handleSaleSubmit(e) {
    e.preventDefault();
    const data = {
        car_id: document.getElementById('sale-car-id').value,
        customer_name: document.getElementById('sale-customer-name').value, // Ambil nama dari dropdown
        sale_date: document.getElementById('sale-date').value,
        total_price: document.getElementById('sale-total-price').value
    };

    if(!data.customer_name) {
        alert("Pilih pelanggan terlebih dahulu!");
        return;
    }

    fetch(ENDPOINTS.sales, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(res => {
        alert(res.message);
        closeModal('sale-modal');
        loadSales();
        loadCars();
    })
    .catch(err => alert("Gagal transaksi"));
}

// ==========================================================
// UTILS: MODAL CONTROL
// ==========================================================
function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
}
function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}
// Expose ke window agar bisa dipanggil dari HTML onclick
window.openModal = openModal;
window.closeModal = closeModal;
window.deleteItem = deleteItem;
window.deleteSale = deleteSale;
window.openSaleModal = openSaleModal;