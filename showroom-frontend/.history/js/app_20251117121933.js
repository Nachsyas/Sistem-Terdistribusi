// GANTI INI JIKA PERLU
const API_URL = 'http://localhost/showroom-project/api';

// Cek login saat load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        showApp();
    } else {
        document.getElementById('login-screen').classList.remove('hidden');
    }
});

// HANDLE LOGIN
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('login-error');

    errorMsg.classList.add('hidden');
    errorMsg.innerText = "Sedang memproses...";
    errorMsg.classList.remove('hidden');
    errorMsg.style.color = "blue";

    try {
        console.log("Mencoba login ke:", `${API_URL}/login.php`);
        
        const response = await fetch(`${API_URL}/login.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, password: password })
        });

        console.log("Status Response:", response.status);
        
        // Cek jika error server (500)
        if (response.status === 500) {
            const text = await response.text();
            console.error("Error 500 Body:", text);
            throw new Error("Server Error (Cek Console): Kemungkinan Library JWT Hilang");
        }

        // Cek jika error 404 (File tidak ketemu)
        if (response.status === 404) {
            throw new Error("File login.php tidak ditemukan di URL tersebut.");
        }

        const result = await response.json();
        console.log("Hasil JSON:", result);

        if (result.success) {
            localStorage.setItem('token', result.token);
            showApp();
        } else {
            errorMsg.style.color = "red";
            errorMsg.innerText = result.message;
        }

    } catch (error) {
        console.error("Login Error:", error);
        errorMsg.style.color = "red";
        errorMsg.innerText = "Gagal: " + error.message;
    }
});

function showApp() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-screen').classList.remove('hidden');
    fetchCars();
}

function logout() {
    localStorage.removeItem('token');
    location.reload();
}

async function fetchCars() {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/cars.php`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.status === 401) { logout(); return; }

        const data = await res.json();
        const container = document.getElementById('car-list');
        
        if (data.success) {
            container.innerHTML = data.data.map(c => `
                <div class="bg-white p-4 rounded shadow">
                    <img src="${c.image_url}" class="w-full h-40 object-cover mb-2 rounded">
                    <h3 class="font-bold">${c.model}</h3>
                    <p>Rp ${parseInt(c.price).toLocaleString()}</p>
                    <p class="text-sm text-gray-500">${c.is_sold == 1 ? 'TERJUAL' : 'TERSEDIA'}</p>
                </div>
            `).join('');
        }
    } catch (e) {
        console.error(e);
    }
}