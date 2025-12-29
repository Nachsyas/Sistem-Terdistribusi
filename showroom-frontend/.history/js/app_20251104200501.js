// File: js/app.js (LENGKAP DENGAN CRUD KARYAWAN)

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
    fetchEmployees();
    fetchSales();
    
    // fetchCustomersForSaleModal dan fetchEmployeesForSaleModal DIHAPUS
    // karena kita sudah menggunakan input manual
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
    carListContainer.addEventListener('click', (event) => {
        const target = event.target.closest('button');
        if (!target) return;
        if (target.classList.contains('edit-car-btn')) {
            handleShowEditModal(target.dataset.id);
        }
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
    
    // --- Event Listener untuk MODAL PENJUALAN ---
    const saleModal = document.getElementById('sale-modal');
    const cancelSaleBtn = document.getElementById('cancel-sale-btn');
    const saleForm = document.getElementById('sale-form');

    cancelSaleBtn.addEventListener('click', () => {
        saleModal.classList.add('hidden');
    });
    saleForm.addEventListener('submit', handleSaleFormSubmit);
    
    // --- Event Listener BARU untuk MODAL KARYAWAN ---
    const employeeModal = document.getElementById('employee-modal');
    const showAddEmployeeModalBtn = document.getElementById('show-add-employee-modal-btn');
    const cancelEmployeeBtn = document.getElementById('cancel-employee-btn');
    const employeeForm = document.getElementById('employee-form');
    const employeeListContainer = document.getElementById('employee-list');

    showAddEmployeeModalBtn.addEventListener('click', () => {
        employeeForm.reset();
        document.getElementById('employee-id').value = '';
        document.getElementById('employee-modal-title').innerText = 'Tambah Karyawan Baru';
        employeeModal.classList.remove('hidden');
    });
    cancelEmployeeBtn.addEventListener('click', () => {
        employeeModal.classList.add('hidden');
    });
    employeeForm.addEventListener('submit', handleEmployeeFormSubmit);
    employeeListContainer.addEventListener('click', (event) => {
        const target = event.target.closest('button');
        if (!target) return;
        if (target.classList.contains('edit-employee-btn')) {
            handleShowEditEmployeeModal(target.dataset.id);
        }
        if (target.classList.contains('delete-employee-btn')) {
            handleDeleteEmployee(target.dataset.id);
        }
    });
}

// ======================================================================
// BAGIAN CRUD MOBIL (Tidak Berubah)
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
        const response = await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const result = await response.json();
        if (result.success) {
            alert(result.message);
            document.getElementById('car-modal').classList.add('hidden');
            fetchCars();
        } else {
            alert('Gagal: ' + result.message);
        }
    } catch (error) { console.error('Error saat submit form mobil:', error); }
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
    } catch (error) { console.error('Error saat edit mobil:', error); }
}

// ======================================================================
// BAGIAN CRUD PELANGGAN (Tidak Berubah)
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
        const response = await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const result = await response.json();
        if (result.success) {
            alert(result.message);
            document.getElementById('customer-modal').classList.add('hidden');
            fetchCustomers();
        } else {
            alert('Gagal: ' + result.message);
        }
    } catch (error) { console.error('Error saat submit form pelanggan:', error); }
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
    } catch (error) { console.error('Error saat edit pelanggan:', error); }
}
async function handleDeleteCustomer(id) {
    if (confirm('Anda yakin ingin menghapus pelanggan ini?')) {
        try {
            const response = await fetch(`${API_BASE_URL}/customers.php?id=${id}`, { method: 'DELETE' });
            const result = await response.json();
            if (result.success) {
                alert(result.message);
                fetchCustomers();
            } else {
                alert('Gagal menghapus: ' + result.message);
            }
        } catch (error) { console.error('Error saat hapus pelanggan:', error); }
    }
}

// ======================================================================
// BAGIAN CRUD KARYAWAN (BARU)
// ======================================================================
async function handleEmployeeFormSubmit(event) {
    event.preventDefault();
    const employeeId = document.getElementById('employee-id').value;
    // Ambil data dari form karyawan
    const formData = {
        name: document.getElementById('employee-name').value,
        position: document.getElementById('employee-position').value,
        email: document.getElementById('employee-email').value,
        phone: document.getElementById('employee-phone').value,
        hire_date: document.getElementById('employee-hire-date').value,
    };
    let url = `${API_BASE_URL}/employees.php`;
    let method = 'POST';
    if (employeeId) {
        url += `?id=${employeeId}`;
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
            document.getElementById('employee-modal').classList.add('hidden');
            fetchEmployees(); // Refresh daftar karyawan
        } else {
            alert('Gagal: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat submit form karyawan:', error);
    }
}

async function handleShowEditEmployeeModal(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/employees.php?id=${id}`);
        const result = await response.json();
        if (result.success && result.data) {
            const emp = result.data;
            document.getElementById('employee-id').value = emp.id;
            document.getElementById('employee-name').value = emp.name;
            document.getElementById('employee-position').value = emp.position;
            document.getElementById('employee-email').value = emp.email;
            document.getElementById('employee-phone').value = emp.phone;
            document.getElementById('employee-hire-date').value = emp.hire_date;
            document.getElementById('employee-modal-title').innerText = 'Edit Data Karyawan';
            document.getElementById('employee-modal').classList.remove('hidden');
        } else {
            alert('Gagal mengambil detail karyawan: ' + result.message);
        }
    } catch (error) {
        console.error('Error saat edit karyawan:', error);
    }
}

async function handleDeleteEmployee(id) {
    if (confirm('Anda yakin ingin menghapus karyawan ini? (Mungkin gagal jika terikat data penjualan)')) {
        try {
            const response = await fetch(`${API_BASE_URL}/employees.php?id=${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (result.success) {
                alert(result.message);
                fetchEmployees(); // Refresh daftar karyawan
            } else {
                alert('Gagal menghapus: ' + result.message);
            }
        } catch (error) {
            console.error('Error saat hapus karyawan:', error);
        }
    }
}

// ======================================================================
// BAGIAN WORKFLOW TRANSAKSI PENJUALAN (Tidak Berubah)
// ======================================================================
function handleShowSaleModal(carId, carName, carPrice) {
    const saleModal = document.getElementById('sale-modal');
    const saleForm = document.getElementById('sale-form');
    saleForm.reset();
    document.getElementById('sale-car-id').value = carId;
    document.getElementById('sale-car-name').innerText = carName;
    document.getElementById('sale-total-price').value = carPrice;
    saleModal.classList.remove('hidden');
}
async function handleSaleFormSubmit(event) {
    event.preventDefault();
    const now = new Date();
    const saleDate = now.toISOString().slice(0, 19).replace('T', ' ');
    const carId = document.getElementById('sale-car-id').value;
    const saleFormData = {
        car_id: carId,
        customer_name: document.getElementById('sale-customer-name').value,
        employee_name: document.getElementById('sale-employee-name').value,
        payment_method: document.getElementById('sale-payment-method').value,
        total_price: document.getElementById('sale-total-price').value,
        sale_date: saleDate
    };
    try {
        const saleResponse = await fetch(`${API_BASE_URL}/sales.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(saleFormData) });
        const saleResult = await saleResponse.json();
        if (!saleResult.success) { throw new Error('Gagal mencatat penjualan: ' + saleResult.message); }
        
        alert('Transaksi berhasil disimpan! Memperbarui status mobil...');
        const updateResponse = await fetch(`${API_BASE_URL}/cars.php?id=${carId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_sold: 1 }) });
        const updateResult = await updateResponse.json();
        if (!updateResult.success) { throw new Error('Penjualan tercatat, tapi gagal update status mobil: ' + updateResult.message); }
        
        alert('Mobil berhasil terjual!');
        document.getElementById('sale-modal').classList.add('hidden');
        document.getElementById('sale-form').reset();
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
    } catch (error) { console.error('Gagal mengambil data merek:', error); }
}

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
            renderCars([]);
        }
    } catch (error) {
        console.error('Error saat mengambil data mobil:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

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
        let overlayHTML = '';
        let buttonsHTML = '';
        let imageGrayscale = '';

        if (car.is_sold == 1) {
            imageGrayscale = 'grayscale';
            overlayHTML = `
                <div class="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center z-10">
                    <span class="text-white text-3xl font-bold border-4 border-white p-4 uppercase transform -rotate-15 rounded-lg">
                        TERJUAL
                    </span>
                </div>
            `;
            buttonsHTML = `
                <button class="edit-car-btn bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-not-allowed" 
                        data-id="${car.id}" disabled>
                    Edit
                </button>
                <button class="sell-car-btn bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-not-allowed" 
                        data-id="${car.id}" disabled>
                    Terjual
                </button>
            `;
        } else {
            buttonsHTML = `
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
            `;
        }
        const carCard = `<div class="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl relative">
                ${overlayHTML}
                <img src="${car.image_url}" alt="${carFullName}" class="w-full h-56 object-cover ${imageGrayscale}">
                <div class="p-6">
                    <h3 class="text-2xl font-bold text-primary mb-2">${carFullName}</h3>
                    <p class="text-lg font-semibold text-secondary mb-4">${formatCurrency(car.price)}</p>
                    <div class="flex justify-between text-gray-600 text-sm">
                        <span><span class="font-semibold">Tahun:</span> ${car.year}</span>
                        <span><span class="font-semibold">Warna:</span> ${carColor}</span>
                    </div>
                    <div class="mt-6 flex justify-end space-x-3">
                        ${buttonsHTML}
                    </div>
                </div>
            </div>`;
        carListContainer.innerHTML += carCard;
    });
}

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
            renderCustomers([]);
        }
    } catch (error) {
        console.error('Error saat mengambil data pelanggan:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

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

async function fetchEmployees() {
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
 * PERUBAHAN: Menambahkan tombol Aksi (Edit/Hapus)
 */
function renderEmployees(employees) {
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
        <th scope="col" class="relative px-6 py-3">Aksi</th>
        </tr></thead><tbody class="bg-white divide-y divide-gray-200">`;
    employees.forEach(emp => {
        tableHTML += `<tr>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm font-medium text-gray-900">${emp.name}</div><div class="text-sm text-gray-500">${emp.email}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${emp.position}</div></td>
            <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm text-gray-900">${emp.phone}</div></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${emp.hire_date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button class="edit-employee-btn text-primary hover:text-blue-700" data-id="${emp.id}">Edit</button>
                <button class="delete-employee-btn text-secondary hover:text-red-700 ml-4" data-id="${emp.id}">Hapus</button>
            </td>
            </tr>`;
    });
    tableHTML += `</tbody></table></div>`;
    listContainer.innerHTML = tableHTML;
}

async function fetchSales() {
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
        }
    } catch (error) {
        console.error('Error saat mengambil data penjualan:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

function renderSales(sales) {
    const listContainer = document.getElementById('sale-list');
    listContainer.innerHTML = ''; 
    if (sales.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500 p-6">Belum ada data penjualan.</p>';
        return;
    }
    let tableHTML = `<div class="overflow-x-auto"><table class="w-full min-w-full divide-y divide-gray-200"><thead class="bg-gray-50"><tr>
        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobil</th>
        <th scope="col" class"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pelanggan</th>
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