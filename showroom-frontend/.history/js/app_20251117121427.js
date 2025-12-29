const API_URL = 'http://localhost/showroom-project/api';
const fmt = (n) => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', minimumFractionDigits:0}).format(n);

const getAuth = () => {
    const token = localStorage.getItem('token');
    if(!token) { location.reload(); return {}; }
    return { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
};

document.addEventListener('DOMContentLoaded', () => {
    if(localStorage.getItem('token')) showApp();

    // LOGIN
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await fetch(`${API_URL}/login.php`, {
            method: 'POST', 
            body: JSON.stringify({email: document.getElementById('lemail').value, password: document.getElementById('lpass').value})
        });
        const data = await res.json();
        if(data.success) { localStorage.setItem('token', data.token); showApp(); } 
        else alert(data.message);
    });

    // LOGOUT
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token'); location.reload();
    });

    // SALE SUBMIT
    document.getElementById('sale-form').addEventListener('submit', handleSaleSubmit);
});

function showApp() {
    document.getElementById('login-modal').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    loadData();
}

async function loadData() {
    // CARS
    const cRes = await fetch(`${API_URL}/cars.php`, {headers: getAuth()});
    const cars = (await cRes.json()).data || [];
    document.getElementById('car-list').innerHTML = cars.map(c => `
        <div class="bg-white rounded-lg shadow overflow-hidden relative group">
            ${c.is_sold==1 ? '<div class="absolute inset-0 bg-black/80 flex items-center justify-center text-white text-2xl font-bold z-10">TERJUAL</div>' : ''}
            <img src="${c.image_url}" class="w-full h-48 object-cover ${c.is_sold==1?'grayscale':''}">
            <div class="p-4">
                <p class="text-xs text-gray-500 font-bold">${c.brand_name}</p>
                <h3 class="font-bold text-xl mb-2">${c.model}</h3>
                <p class="text-secondary font-bold">${fmt(c.price)}</p>
                ${c.is_sold==0 ? `<button onclick="openSale(${c.id}, '${c.model}', ${c.price})" class="mt-3 w-full bg-green-600 text-white py-2 rounded font-bold">BELI SEKARANG</button>` : ''}
            </div>
        </div>
    `).join('');

    // INSURANCE
    const iRes = await fetch(`${API_URL}/insurances.php`, {headers: getAuth()});
    const ins = (await iRes.json()).data || [];
    document.getElementById('insurance-list').innerHTML = ins.map(i => `
        <div class="bg-white p-4 rounded shadow border-l-4 border-gold">
            <h3 class="font-bold text-lg">${i.name}</h3>
            <p class="text-xs uppercase text-gray-500">${i.provider}</p>
            <p class="text-xl font-bold text-primary my-2">${fmt(i.cost)}</p>
            <p class="text-sm text-gray-600">${i.description}</p>
        </div>
    `).join('');

    // SALES
    const sRes = await fetch(`${API_URL}/sales.php`, {headers: getAuth()});
    const sales = (await sRes.json()).data || [];
    document.getElementById('sale-list').innerHTML = `
    <table class="w-full text-sm text-left text-gray-500">
        <thead class="bg-gray-100 text-xs uppercase"><tr><th class="px-4 py-2">Mobil</th><th>Pelanggan</th><th>Sales</th><th>Asuransi</th><th>Total</th></tr></thead>
        <tbody>${sales.map(s => `
            <tr class="border-b"><td class="px-4 py-2 font-bold">${s.car_brand} ${s.car_model}</td><td>${s.cust}</td><td>${s.emp}</td><td>${s.ins || '-'}</td><td class="font-bold">${fmt(s.total_price)}</td></tr>
        `).join('')}</tbody>
    </table>`;

    loadDropdowns();
}

async function loadDropdowns() {
    const custs = (await (await fetch(`${API_URL}/customers.php`, {headers: getAuth()})).json()).data;
    document.getElementById('sid-cust').innerHTML = '<option value="">Pilih...</option>' + custs.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    const emps = (await (await fetch(`${API_URL}/employees.php`, {headers: getAuth()})).json()).data;
    document.getElementById('sid-emp').innerHTML = '<option value="">Pilih...</option>' + emps.map(e => `<option value="${e.id}">${e.name}</option>`).join('');

    const ins = (await (await fetch(`${API_URL}/insurances.php`, {headers: getAuth()})).json()).data;
    document.getElementById('sid-ins').innerHTML = '<option value="">Tanpa Asuransi</option>' + ins.map(i => `<option value="${i.id}">${i.name} (+${fmt(i.cost)})</option>`).join('');
}

window.openSale = (id, name, price) => {
    document.getElementById('sid-car').value = id;
    document.getElementById('sname-car').innerText = name;
    document.getElementById('stotal').value = price;
    document.getElementById('sale-modal').classList.remove('hidden');
}

async function handleSaleSubmit(e) {
    e.preventDefault();
    const body = {
        car_id: document.getElementById('sid-car').value,
        customer_id: document.getElementById('sid-cust').value,
        employee_id: document.getElementById('sid-emp').value,
        insurance_id: document.getElementById('sid-ins').value,
        payment_method: document.getElementById('spay').value,
        total_price: document.getElementById('stotal').value,
        sale_date: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };

    // 1. Create Sale
    const res = await fetch(`${API_URL}/sales.php`, { method: 'POST', headers: getAuth(), body: JSON.stringify(body) });
    if((await res.json()).success) {
        // 2. Update Car
        await fetch(`${API_URL}/cars.php?id=${body.car_id}`, { method: 'PUT', headers: getAuth(), body: JSON.stringify({is_sold: 1}) });
        alert("Transaksi Berhasil!");
        document.getElementById('sale-modal').classList.add('hidden');
        loadData();
    } else {
        alert("Gagal menyimpan transaksi.");
    }
}