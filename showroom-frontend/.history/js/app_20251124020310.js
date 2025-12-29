// FILE: js/app.js

// URL API (Sesuaikan jika path kamu berbeda)
const API_CARS = 'api/cars.php';
const API_SALES = 'api/sales.php';

// Event Listener saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    // Cek apakah elemen ada sebelum memanggil fungsi, untuk menghindari error di halaman lain
    if (document.getElementById('carList')) {
        loadCars();
    }
    if (document.getElementById('salesTable')) {
        loadSales();
    }
});

// --- FUNGSI 1: Load Katalog Mobil ---
function loadCars() {
    fetch(API_CARS)
        .then(response => response.json())
        .then(data => {
            const carList = document.getElementById('carList');
            if (!carList) return; // Stop jika elemen tidak ada
            
            carList.innerHTML = '';
            
            if (data.length === 0) {
                carList.innerHTML = '<p class="text-center w-100">Belum ada data mobil.</p>';
                return;
            }

            data.forEach(car => {
                // Tentukan tampilan badge status
                // Jika status 'sold', tombol beli dinonaktifkan
                const isSold = car.status === 'sold';
                const statusBadge = isSold 
                    ? '<span class="badge bg-danger">Terjual</span>' 
                    : '<span class="badge bg-success">Tersedia</span>';
                
                const buyButton = isSold
                    ? `<button class="btn btn-secondary w-100" disabled>Sudah Terjual</button>`
                    : `<button class="btn btn-primary w-100" onclick="openSaleModal(${car.id}, '${car.model}', ${car.price})">Beli Sekarang</button>`;

                const carCard = `
                    <div class="col-md-4 mb-4">
                        <div class="card h-100 shadow-sm">
                            <img src="uploads/${car.image}" class="card-img-top" alt="${car.model}" style="height: 200px; object-fit: cover;">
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

// --- FUNGSI 2: Load Data Penjualan ---
function loadSales() {
    fetch(API_SALES)
        .then(response => response.json())
        .then(data => {
            const salesTableBody = document.querySelector('#salesTable tbody');
            if (!salesTableBody) return; // Stop jika elemen tidak ada
            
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
                                <i class="bi bi-trash"></i> Hapus
                            </button>
                        </td>
                    </tr>
                `;
                salesTableBody.innerHTML += row;
            });
        })
        .catch(error => console.error('Error loading sales:', error));
}

// --- FUNGSI 3: Hapus Penjualan (LOGIKA SINKRONISASI) ---
function deleteSale(id) {
    if (confirm("Apakah Anda yakin ingin menghapus data penjualan ini? Mobil akan kembali tersedia di katalog.")) {
        
        fetch(API_SALES, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        })
        .then(response => response.json())
        .then(data => {
            // Tampilkan pesan dari server (sukses/gagal)
            alert(data.message);
            
            // Refresh tabel penjualan
            loadSales(); 
            
            // Refresh katalog mobil agar status 'Terjual' hilang
            // Ini kunci agar tampilan sinkron!
            loadCars(); 
        })
        .catch(error => {
            console.error('Error:', error);
            alert("Terjadi kesalahan saat menghapus data.");
        });
    }
}

// --- FUNGSI TAMBAHAN: Modal Penjualan (Opsional, pelengkap) ---
function openSaleModal(carId, carModel, carPrice) {
    // Pastikan input hidden dan form ada di HTML
    const idInput = document.getElementById('carId');
    const modelInput = document.getElementById('carModel');
    const priceInput = document.getElementById('salePrice');
    
    if(idInput && modelInput && priceInput) {
        idInput.value = carId;
        modelInput.value = carModel;
        priceInput.value = carPrice;
        
        // Asumsi menggunakan Bootstrap Modal
        const saleModal = new bootstrap.Modal(document.getElementById('saleModal'));
        saleModal.show();
    } else {
        console.error("Elemen modal tidak ditemukan di HTML");
    }
}