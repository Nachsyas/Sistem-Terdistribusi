// File: js/app.js

// ======================================================================
// PENTING: KONFIGURASI ALAMAT IP SERVER
// ======================================================================
// Ganti 'localhost' dengan IP Laptop Server Anda jika menggunakan 2 laptop
const API_BASE_URL = 'http://localhost/showroom-project/api';

/**
 * Fungsi ini dijalankan ketika seluruh halaman HTML selesai dimuat.
 */
document.addEventListener('DOMContentLoaded', () => {
    fetchAllData();
    setupEventListeners();
});

/**
 * Fungsi master untuk memanggil semua fungsi fetch data.
 */
function fetchAllData() {
    fetchCars();
    fetchCustomers();
    fetchBrands(); // Untuk mengisi dropdown form
}

/**
 * Fungsi untuk mengatur semua event listener aplikasi
 */
function setupEventListeners() {
    const carModal = document.getElementById('car-modal');
    const showAddCarModalBtn = document.getElementById('show-add-car-modal-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const carForm = document.getElementById('car-form');
    const carListContainer = document.getElementById('car-list'); // Kontainer untuk delegasi event

    // 1. Tampilkan modal untuk TAMBAH MOBIL
    showAddCarModalBtn.addEventListener('click', () => {
        carForm.reset(); // Kosongkan form
        document.getElementById('car-id').value = ''; // Pastikan ID kosong
        document.getElementById('modal-title').innerText = 'Tambah Mobil Baru';
        carModal.classList.remove('hidden');
    });

    // 2. Tombol "Batal" di modal
    cancelBtn.addEventListener('click', () => {
        carModal.classList.add('hidden');
    });

    // 3. Submit form (untuk TAMBAH atau EDIT)
    carForm.addEventListener('submit', handleCarFormSubmit);

    // 4. Delegasi Event untuk tombol EDIT dan HAPUS
    // Kita pasang listener di #car-list, bukan di setiap tombol
    carListContainer.addEventListener('click', (event) => {
        const target = event.target;
        
        // Cek apakah tombol EDIT diklik
        if (target.classList.contains('edit-car-btn')) {
            const carId = target.dataset.id;
            handleShowEditModal(carId);
        }
        
        // Cek apakah tombol HAPUS diklik
        if (target.classList.contains('delete-car-btn')) {
            const carId = target.dataset.id;
            handleDeleteCar(carId);
        }
    });
}

/**
 * Handler untuk submit form (POST / PUT)
 */
async function handleCarFormSubmit(event) {
    event.preventDefault(); // Mencegah refresh halaman
    const carId = document.getElementById('car-id').value;
    
    // Kumpulkan data dari form
    const formData = {
        brand_id: document.getElementById('brand_id').value,
        model: document.getElementById('model').value,
        year: document.getElementById('year').value,
        price: document.getElementById('price').value,
        color: document.getElementById('color').value,
        image_url: document.getElementById('image_url').value,
    };

    // Tentukan URL dan Method (POST untuk Tambah, PUT untuk Edit)
    let url = `${API_BASE_URL}/cars.php`;
    let method = 'POST';

    if (carId) {
        // Jika ada ID, ini adalah mode EDIT (PUT)
        url += `?id=${carId}`;
        method = 'PUT';
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            alert(result.message);
            document.getElementById('car-modal').classList.add('hidden');
            fetchCars(); // Refresh daftar mobil
        } else {
            alert('Gagal: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat submit form:', error);
        alert('Terjadi kesalahan. Cek konsol browser.');
    }
}

/**
 * Handler untuk menampilkan modal EDIT
 */
async function handleShowEditModal(id) {
    try {
        // 1. Ambil data mobil tunggal dari API
        const response = await fetch(`${API_BASE_URL}/cars.php?id=${id}`);
        const result = await response.json();

        if (result.success && result.data) {
            const car = result.data;
            
            // 2. Isi form dengan data yang ada
            document.getElementById('car-id').value = car.id;
            document.getElementById('brand_id').value = car.brand_id;
            document.getElementById('model').value = car.model;
            document.getElementById('year').value = car.year;
            document.getElementById('price').value = car.price;
            document.getElementById('color').value = car.color;
            document.getElementById('image_url').value = car.image_url;
            
            // 3. Ubah judul modal dan tampilkan
            document.getElementById('modal-title').innerText = 'Edit Data Mobil';
            document.getElementById('car-modal').classList.remove('hidden');
        } else {
            alert('Gagal mengambil detail mobil: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat edit:', error);
    }
}

/**
 * Handler untuk HAPUS mobil
 */
async function handleDeleteCar(id) {
    // Konfirmasi sebelum menghapus
    if (confirm('Anda yakin ingin menghapus mobil ini?')) {
        try {
            const response = await fetch(`${API_BASE_URL}/cars.php?id=${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                alert(result.message);
                fetchCars(); // Refresh daftar mobil
            } else {
                alert('Gagal menghapus: ' + result.message);
            }
        } catch (error) {
            console.error('Error saat hapus:', error);
        }
    }
}

// ======================================================================
// FUNGSI FETCH DATA (TIDAK BERUBAH BANYAK)
// ======================================================================

/**
 * Mengambil data Merek (Brands) untuk mengisi dropdown form
 */
async function fetchBrands() {
    const brandSelect = document.getElementById('brand_id');
    try {
        const response = await fetch(`${API_BASE_URL}/brands.php`);
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            brandSelect.innerHTML = '<option value="">Pilih Merek...</option>';
            result.data.forEach(brand => {
                const option = document.createElement('option');
                option.value = brand.id;
                option.innerText = brand.name;
                brandSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Gagal mengambil data merek:', error);
    }
}

/**
 * Mengambil (Fetch) data mobil
 */
async function fetchCars() {
    const carListContainer = document.getElementById('car-list');
    const loadingSpinner = document.getElementById('loading-spinner-cars');
    const errorMessage = document.getElementById('error-message-cars');

    loadingSpinner.style.display = 'block';
    errorMessage.style.display = 'none';
    carListContainer.innerHTML = ''; 

    try {
        const response = await fetch(`${API_BASE_URL}/cars.php`);
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            renderCars(result.data);
        } else {
            throw new Error(result.message || 'Format data API tidak valid');
        }
    } catch (error) {
        console.error('Error saat mengambil data mobil:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Merender (menampilkan) data mobil
 */
function renderCars(cars) {
    const carListContainer = document.getElementById('car-list');
    carListContainer.innerHTML = ''; 
    if (cars.length === 0) {
        carListContainer.innerHTML = '<p class="text-center text-gray-500 col-span-full">Belum ada data mobil.</p>';
        return;
    }
    cars.forEach(car => {
        const brandName = car.brand_name || 'N/A';
        const carColor = car.color || 'N/A';
        const carCard = `
            <div class="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-2">
                <img src="${car.image_url}" alt="${brandName} ${car.model}" class="w-full h-56 object-cover">
                <div class="p-6">
                    <h3 class="text-2xl font-bold text-primary mb-2">${brandName} ${car.model}</h3>
                    <p class="text-lg font-semibold text-secondary mb-4">${formatCurrency(car.price)}</p>
                    <div class="flex justify-between text-gray-600 text-sm">
                        <span><span class="font-semibold">Tahun:</span> ${car.year}</span>
                        <span><span class="font-semibold">Warna:</span> ${carColor}</span>
                    </div>
                    <div class="mt-6 flex justify-end space-x-3">
                        <button class="edit-car-btn bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition duration-300 text-sm font-medium" 
                                data-id="${car.id}">
                            Edit
                        </button>
                        <button class="delete-car-btn bg-secondary text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-300 text-sm font-medium" 
                                data-id="${car.id}">
                            Hapus
                        </button>
                    </div>
                </div>
            </div>
        `;
        carListContainer.innerHTML += carCard;
    });
}

/**
 * Mengambil (Fetch) data pelanggan
 */
async function fetchCustomers() {
    const customerListContainer = document.getElementById('customer-list');
    const loadingSpinner = document.getElementById('loading-spinner-customers');
    const errorMessage = document.getElementById('error-message-customers');
    loadingSpinner.style.display = 'block';
    errorMessage.style.display = 'none';
    customerListContainer.innerHTML = '';
    try {
        const response = await fetch(`${API_BASE_URL}/customers.php`);
        if (!response.ok) { throw new Error(`HTTP error! status: ${response.status}`); }
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            renderCustomers(result.data);
        } else {
            throw new Error(result.message || 'Format data API tidak valid');
        }
    } catch (error) {
        console.error('Error saat mengambil data pelanggan:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Merender (menampilkan) data pelanggan
 */
function renderCustomers(customers) {
    const customerListContainer = document.getElementById('customer-list');
    customerListContainer.innerHTML = ''; 
    if (customers.length === 0) {
        customerListContainer.innerHTML = '<p class="text-center text-gray-500 p-6">Belum ada data pelanggan.</p>';
        return;
    }
    let tableHTML = `<div class="overflow-x-auto"><table class="w-full min-w-full divide-y divide-gray-200"><thead class="bg-gray-50"><tr>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kontak</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alamat</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bergabung</th>
        <th scope="col" class="relative px-6 py-3"><span class="sr-only">Aksi</span></th>
        </tr></thead><tbody class="bg-white divide-y divide-gray-200">`;
    customers.forEach(customer => {
        tableHTML += `<tr>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm font-medium text-gray-900">${customer.name}</div><div class="text-sm text-gray-500">${customer.email}</div></td>
            <td class="px-6 py-4 whitespace-nowGrap"><div class="text-sm text-gray-900">${customer.phone}</div></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">${customer.address}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${customer.join_date}</td>
            <td classclassName="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <a href="#" class="text-primary hover:text-blue-700">Edit</a>
                <a href="#" class="text-secondary hover:text-red-700 ml-4">Hapus</a>
            </td>
            </tr>`;
    });
    tableHTML += `</tbody></table></div>`;
    customerListContainer.innerHTML = tableHTML;
}

// =FATAL: fn: FUNGSI BANTUAN (HELPER)
function formatCurrency(number) {
    const numericNumber = parseFloat(number);
    if (isNaN(numericNumber)) { return 'Rp 0'; }
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(numericNumber);
}