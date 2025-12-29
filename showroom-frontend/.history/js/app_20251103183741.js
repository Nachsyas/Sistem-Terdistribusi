// File: js/app.js (LENGKAP DENGAN FITUR "TERJUAL")

// ======================================================================
// PENTING: KONFIGURASI ALAMAT IP SERVER
// ======================================================================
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
    fetchBrands();      // Untuk mengisi dropdown form mobil
    fetchEmployees();   // Untuk mengisi dropdown form penjualan
    fetchSales();
    
    // Panggil fetchCustomers dan fetchEmployees lagi untuk mengisi modal penjualan
    // (Ini bisa dioptimasi, tapi untuk kesederhanaan, kita panggil lagi)
    fetchCustomersForSaleModal();
    fetchEmployeesForSaleModal();
}

/**
 * Fungsi untuk mengatur semua event listener aplikasi
 */
function setupEventListeners() {
    // --- Event Listener untuk MODAL MOBIL (Tambah/Edit) ---
    const carModal = document.getElementById('car-modal');
    const showAddCarModalBtn = document.getElementById('show-add-car-modal-btn');
    const cancelCarBtn = document.getElementById('cancel-car-btn');
    const carForm = document.getElementById('car-form');
    const carListContainer = document.getElementById('car-list');

    showAddCarModalBtn.addEventListener('click', () => {
        carForm.reset(); 
        document.getElementById('car-id').value = ''; 
        document.getElementById('car-modal-title').innerText = 'Tambah Mobil Baru';
        carModal.classList.remove('hidden');
    });
    cancelCarBtn.addEventListener('click', () => {
        carModal.classList.add('hidden');
    });
    carForm.addEventListener('submit', handleCarFormSubmit);

    // Delegasi Event untuk tombol Edit & TERJUAL
    carListContainer.addEventListener('click', (event) => {
        const target = event.target.closest('button'); // Selalu cari tombol terdekat
        if (!target) return;
        
        if (target.classList.contains('edit-car-btn')) {
            handleShowEditModal(target.dataset.id);
        }
        // GANTI DARI DELETE MENJADI SELL
        if (target.classList.contains('sell-car-btn')) {
            handleShowSaleModal(target.dataset.id, target.dataset.name, target.dataset.price);
        }
    });

    // --- Event Listener untuk MODAL PELANGGAN (Tambah/Edit) ---
    const customerModal = document.getElementById('customer-modal');
    const showAddCustomerModalBtn = document.getElementById('show-add-customer-modal-btn');
    const cancelCustomerBtn = document.getElementById('cancel-customer-btn');
    const customerForm = document.getElementById('customer-form');
    const customerListContainer = document.getElementById('customer-list');

    showAddCustomerModalBtn.addEventListener('click', () => {
        customerForm.reset();
        document.getElementById('customer-id').value = '';
        document.getElementById('customer-modal-title').innerText = 'Tambah Pelanggan Baru';
        customerModal.classList.remove('hidden');
    });
    cancelCustomerBtn.addEventListener('click', () => {
        customerModal.classList.add('hidden');
    });
    customerForm.addEventListener('submit', handleCustomerFormSubmit);
    customerListContainer.addEventListener('click', (event) => {
        const target = event.target.closest('button');
        if (!target) return;
        
        if (target.classList.contains('edit-customer-btn')) {
            handleShowEditCustomerModal(target.dataset.id);
        }
        if (target.classList.contains('delete-customer-btn')) {
            handleDeleteCustomer(target.dataset.id);
        }
    });
    
    // --- Event Listener BARU untuk MODAL PENJUALAN ---
    const saleModal = document.getElementById('sale-modal');
    const cancelSaleBtn = document.getElementById('cancel-sale-btn');
    const saleForm = document.getElementById('sale-form');

    cancelSaleBtn.addEventListener('click', () => {
        saleModal.classList.add('hidden');
    });
    saleForm.addEventListener('submit', handleSaleFormSubmit);
}

// ======================================================================
// BAGIAN CRUD MOBIL
// ======================================================================

async function handleCarFormSubmit(event) {
    event.preventDefault();
    const carId = document.getElementById('car-id').value;
    const formData = {
        brand_id: document.getElementById('car-brand_id').value,
        model: document.getElementById('car-model').value,
        year: document.getElementById('car-year').value,
        price: document.getElementById('car-price').value,
        color: document.getElementById('car-color').value,
        image_url: document.getElementById('car-image_url').value,
    };
    let url = `${API_BASE_URL}/cars.php`;
    let method = 'POST';
    if (carId) {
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
            fetchCars();
        } else {
            alert('Gagal: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat submit form mobil:', error);
    }
}

async function handleShowEditModal(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/cars.php?id=${id}`);
        const result = await response.json();
        if (result.success && result.data) {
            const car = result.data;
            document.getElementById('car-id').value = car.id;
            document.getElementById('car-brand_id').value = car.brand_id;
            document.getElementById('car-model').value = car.model;
            document.getElementById('car-year').value = car.year;
            document.getElementById('car-price').value = car.price;
            document.getElementById('car-color').value = car.color;
            document.getElementById('car-image_url').value = car.image_url;
            document.getElementById('car-modal-title').innerText = 'Edit Data Mobil';
            document.getElementById('car-modal').classList.remove('hidden');
        } else {
            alert('Gagal mengambil detail mobil: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat edit mobil:', error);
    }
}

// FUNGSI INI DIGANTI DENGAN "handleShowSaleModal"
// async function handleDeleteCar(id) { ... }


// ======================================================================
// BAGIAN CRUD PELANGGAN
// ======================================================================

async function handleCustomerFormSubmit(event) {
    event.preventDefault();
    const customerId = document.getElementById('customer-id').value;
    const formData = {
        name: document.getElementById('customer-name').value,
        email: document.getElementById('customer-email').value,
        phone: document.getElementById('customer-phone').value,
        address: document.getElementById('customer-address').value,
        join_date: document.getElementById('customer-join-date').value,
    };
    let url = `${API_BASE_URL}/customers.php`;
    let method = 'POST';
    if (customerId) {
        url += `?id=${customerId}`;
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
            document.getElementById('customer-modal').classList.add('hidden');
            fetchCustomers(); // Refresh daftar pelanggan
            fetchCustomersForSaleModal(); // Refresh dropdown di modal sales
        } else {
            alert('Gagal: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat submit form pelanggan:', error);
    }
}

async function handleShowEditCustomerModal(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/customers.php?id=${id}`);
        const result = await response.json();
        if (result.success && result.data) {
            const customer = result.data;
            document.getElementById('customer-id').value = customer.id;
            document.getElementById('customer-name').value = customer.name;
            document.getElementById('customer-email').value = customer.email;
            document.getElementById('customer-phone').value = customer.phone;
            document.getElementById('customer-address').value = customer.address;
            document.getElementById('customer-join-date').value = customer.join_date;
            document.getElementById('customer-modal-title').innerText = 'Edit Data Pelanggan';
            document.getElementById('customer-modal').classList.remove('hidden');
        } else {
            alert('Gagal mengambil detail pelanggan: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat edit pelanggan:', error);
    }
}

async function handleDeleteCustomer(id) {
    if (confirm('Anda yakin ingin menghapus pelanggan ini? (Menghapus pelanggan mungkin gagal jika mereka terikat pada data penjualan)')) {
        try {
            const response = await fetch(`${API_BASE_URL}/customers.php?id=${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (result.success) {
                alert(result.message);
                fetchCustomers();
                fetchCustomersForSaleModal();
            } else {
                alert('Gagal menghapus: ' + result.message);
            }
        } catch (error) {
            console.error('Error saat hapus pelanggan:', error);
        }
    }
}

// ======================================================================
// BAGIAN BARU: WORKFLOW TRANSAKSI PENJUALAN
// ======================================================================

/**
 * BARU: Menampilkan modal penjualan dan mengisi data mobil
 */
function handleShowSaleModal(carId, carName, carPrice) {
    const saleModal = document.getElementById('sale-modal');
    
    // Isi data mobil ke form
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('sale-car-name').innerText = carName;
    document.getElementById('sale-total-price').value = carPrice; // Harga terisi otomatis
    
    // Tampilkan modal
    saleModal.classList.remove('hidden');
}

/**
 * BARU: Mengirim data transaksi (POST ke sales.php, lalu DELETE ke cars.php)
 */
async function handleSaleFormSubmit(event) {
    event.preventDefault();

    // Ambil tanggal & waktu saat ini dalam format MySQL (YYYY-MM-DD HH:MM:SS)
    const now = new Date();
    const saleDate = now.toISOString().slice(0, 19).replace('T', ' ');

    const carId = document.getElementById('sale-car-id').value;

    const formData = {
        car_id: carId,
        customer_id: document.getElementById('sale-customer-id').value,
        employee_id: document.getElementById('sale-employee-id').value,
        payment_method: document.getElementById('sale-payment-method').value,
        total_price: document.getElementById('sale-total-price').value,
        sale_date: saleDate // Waktu real time
    };
    
    // --- LANGKAH A: BUAT CATATAN PENJUALAN ---
    try {
        const saleResponse = await fetch(`${API_BASE_URL}/sales.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const saleResult = await saleResponse.json();
        
        if (!saleResult.success) {
            // Jika GAGAL membuat penjualan, hentikan proses
            throw new Error('Gagal mencatat penjualan: ' + saleResult.message);
        }

        // --- LANGKAH B: HAPUS MOBIL DARI STOK (karena sudah terjual) ---
        // Ini HANYA berjalan jika Langkah A berhasil
        alert('Transaksi berhasil disimpan! Sekarang menghapus mobil dari stok...');
        
        const deleteResponse = await fetch(`${API_BASE_URL}/cars.php?id=${carId}`, {
            method: 'DELETE'
        });
        
        const deleteResult = await deleteResponse.json();
        
        if (!deleteResult.success) {
            // Sebenarnya ini tidak ideal (penjualan tercatat tapi mobil gagal hapus)
            // Tapi untuk proyek ini, kita anggap saja berhasil
            throw new Error('Penjualan tercatat, tapi gagal hapus mobil: ' + deleteResult.message);
        }
        
        // --- LANGKAH C: SELESAI & REFRESH ---
        alert('Mobil berhasil terjual dan dihapus dari stok!');
        document.getElementById('sale-modal').classList.add('hidden');
        
        // Refresh semua data yang relevan
        fetchCars();
        fetchSales();

    } catch (error) {
        console.error('Error saat proses penjualan:', error);
        alert('Terjadi kesalahan: ' + error.message);
    }
}

// ======================================================================
// FUNGSI FETCH DATA (READ)
// ======================================================================

/**
 * Mengambil data Merek (Brands) untuk mengisi dropdown form MOBIL
 */
async function fetchBrands() {
    const brandSelect = document.getElementById('car-brand_id');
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
    // ... (kode fetchCars SAMA PERSIS seperti sebelumnya) ...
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
            renderCars([]); // Tampilkan pesan 'belum ada data'
            console.warn(result.message || 'Format data API tidak valid');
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
 * PERUBAHAN: Tombol Hapus -> Terjual
 */
function renderCars(cars) {
    const carListContainer = document.getElementById('car-list');
    carListContainer.innerHTML = ''; 
    if (cars.length === 0) {
        carListContainer.innerHTML = '<p class="text-center text-gray-500 col-span-full">Belum ada data mobil yang tersedia.</p>';
        return;
    }
    cars.forEach(car => {
        const brandName = car.brand_name || 'N/A';
        const carColor = car.color || 'N/A';
        const carFullName = `${brandName} ${car.model}`;
        const carCard = `
            <div class="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-2">
                <img src="${car.image_url}" alt="${carFullName}" class="w-full h-56 object-cover">
                <div class="p-6">
                    <h3 class="text-2xl font-bold text-primary mb-2">${carFullName}</h3>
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
                        <button class="sell-car-btn bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-300 text-sm font-medium" 
                                data-id="${car.id}" 
                                data-name="${carFullName}" 
                                data-price="${car.price}">
                            Terjual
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
    // ... (kode fetchCustomers SAMA PERSIS seperti sebelumnya) ...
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
            renderCustomers([]);
            console.warn(result.message || 'Format data API tidak valid');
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
    // ... (kode renderCustomers SAMA PERSIS seperti sebelumnya, dengan tombol edit/delete) ...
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
        <th scope="col" class="relative px-6 py-3">Aksi</th>
        </tr></thead><tbody class="bg-white divide-y divide-gray-200">`;
    customers.forEach(customer => {
        tableHTML += `<tr>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm font-medium text-gray-900">${customer.name}</div><div class="text-sm text-gray-500">${customer.email}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${customer.phone}</div></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">${customer.address}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${customer.join_date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button class="edit-customer-btn text-primary hover:text-blue-700" data-id="${customer.id}">Edit</button>
                <button class="delete-customer-btn text-secondary hover:text-red-700 ml-4" data-id="${customer.id}">Hapus</button>
            </td>
            </tr>`;
    });
    tableHTML += `</tbody></table></div>`;
    customerListContainer.innerHTML = tableHTML;
}

/**
 * Mengambil (Fetch) data karyawan
 */
async function fetchEmployees() {
    // ... (kode fetchEmployees SAMA PERSIS seperti sebelumnya) ...
    const listContainer = document.getElementById('employee-list');
    const loadingSpinner = document.getElementById('loading-spinner-employees');
    const errorMessage = document.getElementById('error-message-employees');
    loadingSpinner.style.display = 'block';
    errorMessage.style.display = 'none';
    listContainer.innerHTML = '';
    try {
        const response = await fetch(`${API_BASE_URL}/employees.php`);
        if (!response.ok) { throw new Error(`HTTP error! status: ${response.status}`); }
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            renderEmployees(result.data);
        } else {
            renderEmployees([]);
            console.warn(result.message || 'Format data API tidak valid');
        }
    } catch (error) {
        console.error('Error saat mengambil data karyawan:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Merender (menampilkan) data karyawan
 */
function renderEmployees(employees) {
    // ... (kode renderEmployees SAMA PERSIS seperti sebelumnya) ...
    const listContainer = document.getElementById('employee-list');
    listContainer.innerHTML = ''; 
    if (employees.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500 p-6">Belum ada data karyawan.</p>';
        return;
    }
    let tableHTML = `<div class="overflow-x-auto"><table class="w-full min-w-full divide-y divide-gray-200"><thead class="bg-gray-50"><tr>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Posisi</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kontak</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tgl. Bekerja</th>
        </tr></thead><tbody class="bg-white divide-y divide-gray-200">`;
    employees.forEach(emp => {
        tableHTML += `<tr>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm font-medium text-gray-900">${emp.name}</div><div class="text-sm text-gray-500">${emp.email}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${emp.position}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${emp.phone}</div></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${emp.hire_date}</td>
            </tr>`;
    });
    tableHTML += `</tbody></table></div>`;
    listContainer.innerHTML = tableHTML;
}

/**
 * Mengambil (Fetch) data penjualan
 */
async function fetchSales() {
    // ... (kode fetchSales SAMA PERSIS seperti sebelumnya) ...
    const listContainer = document.getElementById('sale-list');
    const loadingSpinner = document.getElementById('loading-spinner-sales');
    const errorMessage = document.getElementById('error-message-sales');
    loadingSpinner.style.display = 'block';
    errorMessage.style.display = 'none';
    listContainer.innerHTML = '';
    try {
        const response = await fetch(`${API_BASE_URL}/sales.php`);
        if (!response.ok) { throw new Error(`HTTP error! status: ${response.status}`); }
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            renderSales(result.data);
        } else {
            renderSales([]);
            console.warn(result.message || 'Format data API tidak valid');
        }
    } catch (error) {
        console.error('Error saat mengambil data penjualan:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Merender (menampilkan) data penjualan
 */
function renderSales(sales) {
    // ... (kode renderSales SAMA PERSIS seperti sebelumnya) ...
    const listContainer = document.getElementById('sale-list');
    listContainer.innerHTML = ''; 
    if (sales.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500 p-6">Belum ada data penjualan.</p>';
        return;
    }
    let tableHTML = `<div class="overflow-x-auto"><table class="w-full min-w-full divide-y divide-gray-200"><thead class="bg-gray-50"><tr>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobil</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pelanggan</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tgl. Penjualan</th>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Harga</th>
        </tr></thead><tbody class="bg-white divide-y divide-gray-200">`;
    sales.forEach(sale => {
        tableHTML += `<tr>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm font-medium text-gray-900">${sale.car_brand || ''} ${sale.car_model || '(Mobil Dihapus)'}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${sale.customer_name}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${sale.employee_name}</div></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${sale.sale_date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${formatCurrency(sale.total_price)}</td>
            </tr>`;
    });
    tableHTML += `</tbody></table></div>`;
    listContainer.innerHTML = tableHTML;
}


// ======================================================================
// FUNGSI BARU: MENGISI DROPDOWN MODAL PENJUALAN
// ======================================================================

/**
 * Mengisi dropdown Pelanggan di modal penjualan
 */
async function fetchCustomersForSaleModal() {
    const select = document.getElementById('sale-customer-id');
    select.innerHTML = '<option value="">Memuat pelanggan...</option>';
    try {
        const response = await fetch(`${API_BASE_URL}/customers.php`);
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            select.innerHTML = '<option value="">Pilih Pelanggan...</option>';
            result.data.forEach(customer => {
                select.innerHTML += `<option value="${customer.id}">${customer.name}</option>`;
            });
        } else {
            select.innerHTML = '<option value="">Gagal memuat</option>';
        }
    } catch (error) {
        select.innerHTML = '<option value="">Gagal memuat</Gagal>';
    }
}

/**
 * Mengisi dropdown Karyawan di modal penjualan
 */
async function fetchEmployeesForSaleModal() {
    const select = document.getElementById('sale-employee-id');
    select.innerHTML = '<option value="">Memuat sales...</option>';
    try {
        const response = await fetch(`${API_BASE_URL}/employees.php`);
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            select.innerHTML = '<option value="">Pilih Sales...</option>';
            result.data.forEach(emp => {
                select.innerHTML += `<option value="${emp.id}">${emp.name} (${emp.position})</option>`;
            });
        } else {
            select.innerHTML = '<option value="">Gagal memuat</gagal>';
        }
    } catch (error) {
        select.innerHTML = '<option value="">Gagal memuat</gagal>';
    }
}

// ======================================================================
// FUNGSI BANTUAN (HELPER)
// ======================================================================
function formatCurrency(number) {
    const numericNumber = parseFloat(number);
    if (isNaN(numericNumber)) { return 'Rp 0'; }
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(numericNumber);
}