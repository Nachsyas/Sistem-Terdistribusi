// ==========================================================
// KONFIGURASI URL API (SESUAI FOLDER XAMPP KAMU)
// ==========================================================
// Karena folder backend namanya 'showroom-project', URL-nya wajib begini:
const BASE_URL = 'http://localhost/showroom-project/api';

const API_LOGIN = `${BASE_URL}/login.php`;
const API_CARS  = `${BASE_URL}/cars.php`;
const API_SALES = `${BASE_URL}/sales.php`;

// ==========================================================
// 1. LOGIKA LOGIN (Akan jalan jika ada form login)
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    
    // --- CEK APAKAH KITA DI HALAMAN LOGIN? ---
    const loginForm = document.querySelector('form'); // Asumsi form login cuma satu-satunya form
    
    if (loginForm) {
        console.log("Halaman Login Terdeteksi");
        
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault(); // Mencegah reload halaman ?email=...

            // Ambil input
            const emailInput = document.querySelector('input[type="email"]') || document.querySelector('input[name="email"]');
            const passInput = document.querySelector('input[type="password"]') || document.querySelector('input[name="password"]');

            if(!emailInput || !passInput) {
                alert("Form tidak valid, pastikan input email dan password ada.");
                return;
            }

            const payload = {
                email: emailInput.value,
                password: passInput.value
            };

            // Kirim ke Backend
            fetch(API_LOGIN, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then(response => response.json())
            .then(data => {
                console.log("Respon Login:", data);
                
                if (data.status === 'success' || data.message === 'Login successful' || data.token) {
                    alert("Login Berhasil! Selamat Datang.");
                    
                    // Simpan Token (Opsional, untuk JWT nanti)
                    if(data.token) localStorage.setItem('token', data.token);
                    
                    // REDIRECT KE DASHBOARD
                    // Pastikan file dashboard kamu namanya benar (misal: dashboard.html atau admin.html)
                    // Jika dashboard ada di halaman index.html yang sama tapi beda tampilan, sesuaikan logika ini.
                    window.location.href = 'dashboard.html'; 
                } else {
                    alert("Login Gagal: " + (data.message || "Periksa email/password"));
                }
            })
            .catch(error => {
                console.error('Error Login:', error);
                alert("Gagal koneksi ke Server XAMPP. Pastikan URL API benar dan XAMPP nyala.");
            });
        });
    }

    // --- CEK APAKAH KITA DI HALAMAN DASHBOARD? ---
    // Jika ada elemen tabel penjualan atau list mobil, jalankan fungsi load data
    if (document.getElementById('salesTable') || document.getElementById('carList')) {
        console.log("Halaman Dashboard Terdeteksi");
        loadCars();
        loadSales();
    }
});

// ==========================================================
// 2. LOGIKA LOAD DATA (Mobil & Penjualan)
// ==========================================================

function loadCars() {
    const carList = document.getElementById('carList');
    if (!carList) return; // Stop jika elemen tidak ada di halaman ini

    fetch(API_CARS)
        .then(response => response.json())
        .then(data => {
            carList.innerHTML = '';
            
            if (data.length === 0) {
                carList.innerHTML = '<p class="text-center w-100">Belum ada data mobil.</p>';
                return;
            }

            data.forEach(car => {
                // Logika Badge & Tombol
                const isSold = car.status === 'sold';
                
                const statusBadge = isSold 
                    ? '<span class="badge bg-danger">Terjual</span>' 
                    : '<span class="badge bg-success">Tersedia</span>';
                
                // Jika terjual, tombol disable. Jika tersedia, muncul tombol Beli
                const buyButton = isSold
                    ? `<button class="btn btn-secondary w-100" disabled>Sudah Terjual</button>`
                    : `<button class="btn btn-primary w-100" onclick="openSaleModal(${car.id}, '${car.model}', ${car.price})">Beli Sekarang</button>`;

                // Render Card (Sesuaikan path gambar jika perlu)
                // Karena frontend di desktop, gambar harus url lengkap juga:
                // http://localhost/showroom-project/uploads/nama_gambar.jpg
                const imageUrl = `http://localhost/showroom-project/uploads/${car.image}`;
                
                const carCard = `
                    <div class="col-md-4 mb-4">
                        <div class="card h-100 shadow-sm">
                            <img src="${imageUrl}" class="card-img-top" alt="${car.model}" style="height: 200px; object-fit: cover;" onerror="this.src='https://via.placeholder.com/300'">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                    <h5 class="card-title mb-0">${car.model}</h5>
                                    ${statusBadge}
                                </div>
                                <p class="card-text text-muted">
                                    Merek: ${car.brand} <br>
                                    Tahun: ${car.year}
                                </p>
                                <h6 class="text-primary fw-bold mb-3">Rp ${parseInt(car.price).toLocaleString('id-ID')}</h6>
                                ${buyButton}
                            </div>
                        </div>
                    </div>
                `;
                carList.innerHTML += carCard;
            });
        })
        .catch(error => console.error('Error loading cars:', error));
}

function loadSales() {
    const salesTableBody = document.querySelector('#salesTable tbody');
    if (!salesTableBody) return;

    fetch(API_SALES)
        .then(response => response.json())
        .then(data => {
            salesTableBody.innerHTML = '';

            if (data.length === 0) {
                salesTableBody.innerHTML = '<tr><td colspan="6" class="text-center">Belum ada data penjualan.</td></tr>';
                return;
            }

            data.forEach((sale, index) => {
                const row = `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${sale.date}</td>
                        <td>${sale.customer}</td>
                        <td>${sale.car}</td>
                        <td>Rp ${parseInt(sale.total).toLocaleString('id-ID')}</td>
                        <td>
                            <button class="btn btn-danger btn-sm" onclick="deleteSale(${sale.id})">
                                Hapus
                            </button>
                        </td>
                    </tr>
                `;
                salesTableBody.innerHTML += row;
            });
        })
        .catch(error => console.error('Error loading sales:', error));
}

// ==========================================================
// 3. LOGIKA DELETE & SYNC (Mobil Balik Jadi Available)
// ==========================================================

function deleteSale(id) {
    if (confirm("Yakin hapus data ini? Mobil akan kembali tersedia di katalog.")) {
        
        fetch(API_SALES, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
            
            // REFRESH KEDUANYA AGAR SINKRON
            loadSales(); // Tabel penjualan update
            loadCars();  // Katalog mobil update (Terjual -> Tersedia)
        })
        .catch(error => {
            console.error('Error:', error);
            alert("Gagal menghapus data.");
        });
    }
}

// Fungsi Bantuan untuk Modal (Jika dipakai)
function openSaleModal(carId, carModel, carPrice) {
    // Sesuaikan ID elemen modal kamu
    const idInput = document.getElementById('carId');
    const modelInput = document.getElementById('carModel');
    const priceInput = document.getElementById('salePrice');
    
    if(idInput && modelInput && priceInput) {
        idInput.value = carId;
        modelInput.value = carModel;
        priceInput.value = carPrice;
        
        // Asumsi pakai Bootstrap
        // var myModal = new bootstrap.Modal(document.getElementById('saleModal'));
        // myModal.show();
    }
}