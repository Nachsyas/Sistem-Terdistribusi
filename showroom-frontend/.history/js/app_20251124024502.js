// FILE: js/app.js

// === KONFIGURASI URL API ===
// Pastikan folder di htdocs kamu namanya 'showroom-project'
const BASE_URL = 'http://localhost/showroom-project/api';

const API_LOGIN = `${BASE_URL}/login.php`;
const API_CARS  = `${BASE_URL}/cars.php`;
const API_SALES = `${BASE_URL}/sales.php`;


// === SAAT HALAMAN DIMUAT ===
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. LOGIKA HALAMAN LOGIN
    const loginForm = document.querySelector('form'); // Asumsi form login
    if (loginForm) {
        handleLogin(loginForm);
        initShowPassword(); // Aktifkan fitur mata
    }

    // 2. LOGIKA HALAMAN DASHBOARD
    // Jika ada tabel penjualan atau list mobil, load datanya
    if (document.getElementById('salesTable') || document.getElementById('carList')) {
        checkAuth(); // Cek login dulu
        loadCars();
        loadSales();
    }
});


// === FITUR LOGIN ===
function handleLogin(form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();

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
            console.log("Respon:", data);
            
            if (data.status === 'success' || data.token) {
                alert("Login Berhasil!");
                
                // Simpan Token ke LocalStorage
                localStorage.setItem('jwt_token', data.token);
                localStorage.setItem('user_name', data.user);

                // REDIRECT (Ganti 'dashboard.html' sesuai nama file halaman utama kamu)
                // Jika halaman utama kamu index.html tapi beda tampilan setelah login, 
                // kamu harus atur logika display-nya.
                // Untuk sekarang saya arahkan ke dashboard.html
                window.location.href = 'dashboard.html'; 
            } else {
                alert("Gagal: " + (data.message || "Email/Password Salah"));
            }
        })
        .catch(err => {
            console.error(err);
            alert("Gagal koneksi ke server XAMPP.");
        });
    });
}

// === FITUR INTIP PASSWORD (MATA) ===
function initShowPassword() {
    // Cari icon mata (bisa class bi-eye atau fa-eye)
    const togglePassword = document.querySelector('.bi-eye') || document.querySelector('.fa-eye') || document.querySelector('#togglePassword');
    const passwordInput = document.querySelector('input[name="password"]');

    if (togglePassword && passwordInput) {
        togglePassword.style.cursor = 'pointer';
        
        togglePassword.addEventListener('click', function () {
            // Cek tipe saat ini
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Ganti Icon (Bootstrap Icon)
            this.classList.toggle('bi-eye');
            this.classList.toggle('bi-eye-slash');
        });
    }
}

// === CEK AUTH (Proteksi Halaman) ===
function checkAuth() {
    const token = localStorage.getItem('jwt_token');
    if (!token) {
        alert("Anda harus login dulu!");
        window.location.href = 'index.html'; // Tendang balik ke login
    }
}


// === LOGIKA KATALOG MOBIL ===
function loadCars() {
    const carList = document.getElementById('carList');
    if (!carList) return;

    fetch(API_CARS)
        .then(res => res.json())
        .then(data => {
            carList.innerHTML = '';
            if (data.length === 0) {
                carList.innerHTML = '<p class="text-center w-100">Kosong.</p>'; 
                return;
            }

            data.forEach(car => {
                // Gambar URL Lengkap
                const imgUrl = `http://localhost/showroom-project/uploads/${car.image}`;
                const isSold = car.status === 'sold';
                
                // Tampilan Card
                const html = `
                    <div class="col-md-4 mb-4">
                        <div class="card h-100 shadow-sm">
                            <img src="${imgUrl}" class="card-img-top" style="height:200px; object-fit:cover" onerror="this.src='https://via.placeholder.com/300'">
                            <div class="card-body">
                                <h5 class="card-title">${car.model}</h5>
                                <span class="badge ${isSold ? 'bg-danger' : 'bg-success'} mb-2">
                                    ${isSold ? 'Terjual' : 'Tersedia'}
                                </span>
                                <p>Rp ${parseInt(car.price).toLocaleString('id-ID')}</p>
                                ${isSold 
                                    ? '<button class="btn btn-secondary w-100" disabled>Sold Out</button>' 
                                    : `<button class="btn btn-primary w-100" onclick="openSaleModal(${car.id})">Beli</button>`
                                }
                            </div>
                        </div>
                    </div>
                `;
                carList.innerHTML += html;
            });
        });
}


// === LOGIKA TABEL PENJUALAN ===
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


// === HAPUS PENJUALAN (SINKRONISASI STOK) ===
function deleteSale(id) {
    if(!confirm("Yakin hapus? Stok mobil akan kembali tersedia.")) return;

    fetch(API_SALES, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        loadSales(); // Refresh tabel
        loadCars();  // Refresh mobil (biar status 'sold' hilang)
    })
    .catch(err => console.error(err));
}

// === FUNGSI BANTUAN MODAL ===
function openSaleModal(carId) {
    // Implementasi logika buka modal kamu di sini
    // Contoh: Isi input hidden ID mobil
    const inputId = document.getElementById('carId');
    if(inputId) inputId.value = carId;
    
    // Tampilkan modal (Bootstrap)
    // const modal = new bootstrap.Modal(document.getElementById('saleModal'));
    // modal.show();
}