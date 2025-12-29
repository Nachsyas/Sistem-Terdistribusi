// File: js/app.js

// ======================================================================
// PENTING: KONFIGURASI ALAMAT IP SERVER
// ======================================================================
//
// 1. Jika mengetes di 1 laptop (Client & Server di laptop yang sama):
//    Gunakan 'http://localhost/showroom-project/api'
//
// 2. Jika menggunakan 2 laptop (Client & Server berbeda):
//    Ganti 'localhost' dengan ALAMAT IP LAPTOP 1 (SERVER).
//    Contoh: 'http://192.168.1.10/showroom-project/api'
//
// ======================================================================
const API_BASE_URL = 'http://localhost/showroom-project/api';


/**
 * Fungsi ini dijalankan ketika seluruh halaman HTML selesai dimuat.
 * Ini adalah titik awal dari aplikasi JavaScript kita.
 */
document.addEventListener('DOMContentLoaded', () => {
    // Memulai pengambilan semua data
    fetchAllData();
});

/**
 * Fungsi master untuk memanggil semua fungsi fetch data.
 * Kita bisa memanggil fetchCars() dan fetchCustomers() secara bersamaan.
 */
function fetchAllData() {
    fetchCars();
    fetchCustomers();
    // Anda bisa menambahkan fetchSales(), fetchEmployees() di sini
    // Contoh: fetchSales();
    // Contoh: fetchEmployees();
}

// ======================================================================
// BAGIAN MOBIL (CARS)
// ======================================================================

/**
 * Mengambil (Fetch) data mobil dari API backend (cars.php)
 */
async function fetchCars() {
    // Ambil elemen-elemen DOM
    const carListContainer = document.getElementById('car-list');
    const loadingSpinner = document.getElementById('loading-spinner-cars');
    const errorMessage = document.getElementById('error-message-cars');

    // Tampilkan loading, sembunyikan error & data
    loadingSpinner.style.display = 'block';
    errorMessage.style.display = 'none';
    carListContainer.innerHTML = ''; // Kosongkan list

    try {
        // Panggil endpoint cars.php
        const response = await fetch(`${API_BASE_URL}/cars.php`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        // Cek jika API mengembalikan 'success: true'
        if (result.success && Array.isArray(result.data)) {
            // Jika sukses, render datanya
            renderCars(result.data);
        } else {
            // Jika API mengembalikan 'success: false'
            throw new Error(result.message || 'Format data API tidak valid');
        }

    } catch (error) {
        console.error('Error saat mengambil data mobil:', error);
        // Tampilkan pesan error ke pengguna
        errorMessage.style.display = 'block';

    } finally {
        // Apapun hasilnya, sembunyikan spinner
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Merender (menampilkan) data mobil ke dalam Card HTML
 * @param {Array} cars - Array berisi objek-objek mobil dari API
 */
function renderCars(cars) {
    const carListContainer = document.getElementById('car-list');
    carListContainer.innerHTML = ''; // Kosongkan kontainer

    // Jika tidak ada data mobil
    if (cars.length === 0) {
        carListContainer.innerHTML = '<p class="text-center text-gray-500 col-span-full">Belum ada data mobil yang tersedia.</p>';
        return;
    }

    // Loop setiap data mobil dan buat card-nya
    cars.forEach(car => {
        // Cek jika ada brand_name, jika tidak, tampilkan 'N/A'
        // (Ini sesuai dengan 'AS brand_name' di query JOIN PHP kita)
        const brandName = car.brand_name || 'N/A';
        const carColor = car.color || 'N/A'; // Default jika warna null
        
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
                        <button class="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition duration-300 text-sm font-medium">Edit</button>
                        <button class="bg-secondary text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-300 text-sm font-medium">Hapus</button>
                    </div>
                </div>
            </div>
        `;
        // Masukkan card HTML ke dalam kontainer
        carListContainer.innerHTML += carCard;
    });
}

// ======================================================================
// BAGIAN PELANGGAN (CUSTOMERS)
// ======================================================================

/**
 * Mengambil (Fetch) data pelanggan dari API backend (customers.php)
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

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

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
 * Merender (menampilkan) data pelanggan ke dalam Tabel HTML
 * @param {Array} customers - Array berisi objek-objek pelanggan dari API
 */
function renderCustomers(customers) {
    const customerListContainer = document.getElementById('customer-list');
    customerListContainer.innerHTML = ''; // Kosongkan

    // Jika tidak ada data
    if (customers.length === 0) {
        customerListContainer.innerHTML = '<p class="text-center text-gray-500 p-6">Belum ada data pelanggan yang tersedia.</p>';
        return;
    }

    // Buat kerangka tabel
    let tableHTML = `
        <div class="overflow-x-auto">
            <table class="w-full min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kontak</th>
                        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alamat</th>
                        <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bergabung</th>
                        <th scope="col" class="relative px-6 py-3"><span class="sr-only">Aksi</span></th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
    `;

    // Loop setiap data pelanggan dan buat baris tabel (<tr>)
    customers.forEach(customer => {
        tableHTML += `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">${customer.name}</div>
                    <div class="text-sm text-gray-500">${customer.email}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">${customer.phone}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                    ${customer.address}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${customer.join_date}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <a href="#" class="text-primary hover:text-blue-700">Edit</a>
                    <a href="#" class="text-secondary hover:text-red-700 ml-4">Hapus</a>
                </td>
            </tr>
        `;
    });

    // Tutup tabel
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;

    // Masukkan tabel HTML ke dalam kontainer
    customerListContainer.innerHTML = tableHTML;
}


// ======================================================================
// FUNGSI BANTUAN (HELPER)
// ======================================================================

/**
 * Fungsi untuk memformat Angka menjadi format Mata Uang Rupiah (IDR)
 * @param {number} number - Angka yang akan diformat
 * @returns {string} - String dalam format Rupiah (misal: "Rp 250.000.000")
 */
function formatCurrency(number) {
    // Mengonversi string angka (jika perlu) menjadi angka
    const numericNumber = parseFloat(number);
    
    // Cek jika bukan angka
    if (isNaN(numericNumber)) {
        return 'Rp 0'; // Kembalikan nilai default jika data tidak valid
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0, // Tidak menampilkan desimal
    }).format(numericNumber);
}