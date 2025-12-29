// FILE: js/app.js (FINAL VERSION)

// --- KONFIGURASI API ---
// Pastikan folder di htdocs bernama 'showroom-project'
const BASE_URL = 'http://localhost/showroom-project/api';
const API_LOGIN = `${BASE_URL}/login.php`;
const API_CARS  = `${BASE_URL}/cars.php`;
const API_SALES = `${BASE_URL}/sales.php`;

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. INIT HALAMAN LOGIN
    const loginForm = document.querySelector('form');
    if (loginForm) {
        initLogin(loginForm);
        initShowPassword(); // <--- Fungsi mata dipanggil di sini
    }

    // 2. INIT HALAMAN DASHBOARD
    // (Jika ada elemen tabel/list, berarti ini dashboard)
    if (document.getElementById('salesTable') || document.getElementById('carList')) {
        checkAuth(); // Wajib login
        loadCars();
        loadSales();
    }
});

// === LOGIKA LOGIN ===
function initLogin(form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Mengambil input (Support name="email" atau type="email")
        const emailInput = document.querySelector('input[name="email"]');
        const passInput = document.querySelector('input[name="password"]');

        if(!emailInput || !passInput) return;

        fetch(API_LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: emailInput.value,
                password: passInput.value
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success' || data.token) {
                alert("Login Berhasil!");
                
                // Simpan JWT
                localStorage.setItem('jwt_token', data.token);
                localStorage.setItem('user_name', data.user);
                
                // Redirect
                window.location.href = 'index.html'; // Sesuaikan file dashboard kamu
            } else {
                alert("Login Gagal: " + (data.message || "Password/Email Salah"));
            }
        })
        .catch(err => {
            console.error(err);
            alert("Gagal koneksi ke Server XAMPP.");
        });
    });
}

// === LOGIKA SHOW PASSWORD (MATA) ===
function initShowPassword() {
    // Mencari input password
    const passInput = document.querySelector('input[name="password"]');
    
    // Mencari ikon mata (Support Bootstrap Icon & FontAwesome)
    // Selector ini mencari elemen dengan class 'bi-eye', 'bi-eye-slash', 'fa-eye', dll.
    const eyeIcon = document.querySelector('.bi-eye, .bi-eye-slash, .fa-eye, .fa-eye-slash, #togglePassword');

    if (passInput && eyeIcon) {
        eyeIcon.style.cursor = 'pointer';

        // Jika ikon ada di dalam span/div wrapper, pasang event di wrapper juga biar gampang diklik
        const clickTarget = eyeIcon.parentElement.tagName === 'SPAN' ? eyeIcon.parentElement : eyeIcon;

        clickTarget.addEventListener('click', (e) => {
            // Prevent form submit
            e.preventDefault();
            
            // Toggle Tipe Input
            const type = passInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passInput.setAttribute('type', type);

            // Toggle Class Icon (Bootstrap)
            if (eyeIcon.classList.contains('bi-eye')) {
                eyeIcon.classList.remove('bi-eye');
                eyeIcon.classList.add('bi-eye-slash');
            } else if (eyeIcon.classList.contains('bi-eye-slash')) {
                eyeIcon.classList.remove('bi-eye-slash');
                eyeIcon.classList.add('bi-eye');
            }
            // Toggle Class Icon (FontAwesome)
            else if (eyeIcon.classList.contains('fa-eye')) {
                eyeIcon.classList.remove('fa-eye');
                eyeIcon.classList.add('fa-eye-slash');
            } else if (eyeIcon.classList.contains('fa-eye-slash')) {
                eyeIcon.classList.remove('fa-eye-slash');
                eyeIcon.classList.add('fa-eye');
            }
        });
        console.log("Fitur Mata Aktif");
    }
}

// === LOGIKA AUTH & DASHBOARD ===
function checkAuth() {
    const token = localStorage.getItem('jwt_token');
    if (!token) {
        alert("Sesi habis. Silakan login kembali.");
        window.location.href = 'index.html'; // Tendang ke login
    }
}

function loadCars() {
    const carList = document.getElementById('carList');
    if(!carList) return;

    fetch(API_CARS)
        .then(r => r.json())
        .then(data => {
            carList.innerHTML = '';
            if(data.length === 0) {
                carList.innerHTML = '<p class="text-center w-100">Data Kosong</p>'; return;
            }
            data.forEach(car => {
                const isSold = car.status === 'sold';
                const imgUrl = `http://localhost/showroom-project/uploads/${car.image}`;
                
                carList.innerHTML += `
                <div class="col-md-4 mb-4"><div class="card h-100 shadow-sm">
                    <img src="${imgUrl}" class="card-img-top" style="height:200px;object-fit:cover" onerror="this.src='https://via.placeholder.com/300'">
                    <div class="card-body">
                        <h5 class="card-title">${car.model}</h5>
                        <span class="badge ${isSold?'bg-danger':'bg-success'} mb-2">${isSold?'Terjual':'Tersedia'}</span>
                        <p>Rp ${parseInt(car.price).toLocaleString('id-ID')}</p>
                        ${isSold 
                            ? '<button class="btn btn-secondary w-100" disabled>Sudah Terjual</button>' 
                            : `<button class="btn btn-primary w-100" onclick="alert('Beli ID: ${car.id}')">Beli Sekarang</button>`}
                    </div>
                </div></div>`;
            });
        });
}

function loadSales() {
    const table = document.querySelector('#salesTable tbody');
    if(!table) return;

    fetch(API_SALES)
        .then(r => r.json())
        .then(data => {
            table.innerHTML = '';
            if(data.length === 0) return;
            
            data.forEach((s, i) => {
                table.innerHTML += `
                <tr>
                    <td>${i+1}</td>
                    <td>${s.date}</td>
                    <td>${s.customer}</td>
                    <td>${s.car}</td>
                    <td>Rp ${parseInt(s.total).toLocaleString('id-ID')}</td>
                    <td><button class="btn btn-danger btn-sm" onclick="deleteSale(${s.id})">Hapus</button></td>
                </tr>`;
            });
        });
}

function deleteSale(id) {
    if(confirm("Yakin hapus? Stok mobil akan kembali tersedia.")) {
        fetch(API_SALES, {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({id: id})
        })
        .then(r => r.json())
        .then(data => {
            alert(data.message);
            loadSales(); // Refresh Tabel
            loadCars();  // Refresh Katalog (Status berubah Available)
        })
        .catch(err => console.error(err));
    }
}