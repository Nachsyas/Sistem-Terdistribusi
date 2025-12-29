// ==========================================================
// FILE: js/app.js (FULL VERSION)
// ==========================================================

// KONFIGURASI URL API
// Pastikan folder di htdocs bernama 'showroom-project'
const BASE_URL = 'http://localhost/showroom-project/api';

const API_LOGIN = `${BASE_URL}/login.php`;
const API_CARS  = `${BASE_URL}/cars.php`;
const API_SALES = `${BASE_URL}/sales.php`;

// ==========================================================
// 1. EVENT LISTENER UTAMA (Saat Halaman Dimuat)
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    
    // A. CEK HALAMAN LOGIN
    const loginForm = document.querySelector('form');
    if (loginForm) {
        initLogin(loginForm);     // Aktifkan logika login
        initShowPassword();       // Aktifkan fitur mata
    }

    // B. CEK HALAMAN DASHBOARD (Jika ada tabel/list)
    if (document.getElementById('salesTable') || document.getElementById('carList')) {
        checkAuth(); // Cek apakah sudah login
        loadCars();
        loadSales();
    }
});

// ==========================================================
// 2. FITUR LOGIN & MATA
// ==========================================================

function initLogin(form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Cari input berdasarkan name="email" dan name="password"
        const emailInput = document.querySelector('input[name="email"]');
        const passInput = document.querySelector('input[name="password"]');

        if(!emailInput || !passInput) return;

        const payload = {
            email: emailInput.value,
            password: passInput.value
        };

        fetch(API_LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(response => response.json())
        .then(data => {
            console.log("Respon Server:", data);
            
            if (data.status === 'success' || data.token) {
                alert("Login Berhasil!");
                
                // Simpan Token
                localStorage.setItem('jwt_token', data.token);
                localStorage.setItem('user_name', data.user);

                // Pindah Halaman
                window.location.href = 'index.html'; // Sesuaikan jika dashboard beda file
            } else {
                alert("Login Gagal: " + (data.message || "Email/Password Salah"));
            }
        })
        .catch(err => {
            console.error(err);
            alert("Gagal koneksi ke Server XAMPP. Cek URL API.");
        });
    });
}

function initShowPassword() {
    // Mencari ikon mata dengan berbagai kemungkinan selector
    // Prioritas: ID 'eyeIcon' -> Class 'bi-eye' -> Class 'fa-eye'
    const toggleBtn = document.getElementById('eyeIcon') || 
                      document.querySelector('.bi-eye') || 
                      document.querySelector('.bi-eye-slash') ||
                      document.querySelector('.fa-eye');
                      
    const passInput = document.querySelector('input[name="password"]');

    if (toggleBtn && passInput) {
        toggleBtn.style.cursor = 'pointer';
        
        toggleBtn.addEventListener('click', function () {
            // Toggle Tipe Input
            const type = passInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passInput.setAttribute('type', type);
            
            // Toggle Icon (Bootstrap Icons)
            // Cek apakah pakai class bi-eye (Bootstrap)
            if (this.classList.contains('bi-eye') || this.classList.contains('bi-eye-slash')) {
                this.classList.toggle('bi-eye');
                this.classList.toggle('bi-eye-slash');
            }
            // Cek apakah pakai FontAwesome
            else if (this.classList.contains('fa-eye') || this.classList.contains('fa-eye-slash')) {
                this.classList.toggle('fa-eye');
                this.classList.toggle('fa-eye-slash');
            }
        });
    }
}

function checkAuth() {
    const token = localStorage.getItem('jwt_token');
    if (!token) {
        alert("Sesi habis atau belum login.");
        window.location.href = 'index.html'; // Tendang ke login
    }
}

// ==========================================================
// 3. FITUR DASHBOARD (LOAD DATA & DELETE SYNC)
// ==========================================================

function loadCars() {
    const carList = document.getElementById('carList');
    if (!carList) return;

    fetch(API_CARS)
        .then(res => res.json())
        .then(data => {
            carList.innerHTML = '';
            if (data.length === 0) {
                carList.innerHTML = '<p class="text-center w-100">Data mobil kosong.</p>';
                return;
            }

            data.forEach(car => {
                const imgUrl = `http://localhost/showroom-project/uploads/${car.image}`;
                const isSold = car.status === 'sold';
                
                // Tombol Beli / Sold Out
                const actionBtn = isSold 
                    ? '<button class="btn btn-secondary w-100" disabled>Terjual</button>'
                    : `<button class="btn btn-primary w-100" onclick="openSaleModal(${car.id})">Beli</button>`;

                const html = `
                    <div class="col-md-4 mb-4">
                        <div class="card h-100 shadow-sm">
                            <img src="${imgUrl}" class="card-img-top" style="height:200px; object-fit:cover" onerror="this.src='https://via.placeholder.com/300'">
                            <div class="card-body">
                                <h5 class="card-title">${car.model}</h5>
                                <span class="badge ${isSold ? 'bg-danger' : 'bg-success'} mb-2">
                                    ${isSold ? 'Terjual' : 'Tersedia'}
                                </span>
                                <p class="mb-1">Rp ${parseInt(car.price).toLocaleString('id-ID')}</p>
                                ${actionBtn}
                            </div>
                        </div>
                    </div>
                `;
                carList.innerHTML += html;
            });
        });
}

function loadSales() {
    const table = document.querySelector('#salesTable tbody');
    if (!table) return;

    fetch(API_SALES)
        .then(res => res.json())
        .then(data => {
            table.innerHTML = '';
            if (data.length === 0) return;

            data.forEach((sale, i) => {
                const row = `
                    <tr>
                        <td>${i + 1}</td>
                        <td>${sale.date}</td>
                        <td>${sale.customer}</td>
                        <td>${sale.car}</td>
                        <td>Rp ${parseInt(sale.total).toLocaleString('id-ID')}</td>
                        <td>
                            <button class="btn btn-danger btn-sm" onclick="deleteSale(${sale.id})">Hapus</button>
                        </td>
                    </tr>
                `;
                table.innerHTML += row;
            });
        });
}

// --- FUNGSI HAPUS (DENGAN SINKRONISASI STOK) ---
function deleteSale(id) {
    if(!confirm("Hapus data penjualan ini? Stok mobil akan kembali tersedia.")) return;

    fetch(API_SALES, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        
        // REFRESH DATA AGAR SINKRON
        loadSales(); // Hapus baris tabel
        loadCars();  // Ubah status mobil jadi 'Tersedia' lagi
    })
    .catch(err => console.error(err));
}

// --- HELPER MODAL ---
function openSaleModal(carId) {
    // Sesuaikan dengan ID input hidden di modal kamu
    const inputId = document.getElementById('carId');
    if(inputId) inputId.value = carId;
    
    // Jika pakai Bootstrap 5 (Opsional)
    // const modalEl = document.getElementById('saleModal');
    // const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    // modal.show();
}