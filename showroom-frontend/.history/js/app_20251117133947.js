// UPDATE BAGIAN FUNGSI FETCH SALES SAJA
async function fetchSales() {
    const headers = getAuth(); 
    if(!headers) return;

    try {
        const res = await fetch(`${API_URL}/sales.php`, {headers});
        const json = await res.json();
        
        if(json.success) {
            const salesData = json.data || [];
            
            // Render Tabel
            document.getElementById('sale-list').innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left text-gray-500">
                    <thead class="bg-primary text-white text-xs uppercase">
                        <tr>
                            <th class="px-6 py-3">Mobil</th>
                            <th class="px-6 py-3">Pelanggan</th>
                            <th class="px-6 py-3">Sales</th>
                            <th class="px-6 py-3">Asuransi</th>
                            <th class="px-6 py-3">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${salesData.map(s => `
                        <tr class="bg-white border-b hover:bg-gray-50">
                            <td class="px-6 py-4 font-medium text-gray-900">
                                <span class="font-bold">${s.brand_name || 'Unknown'}</span> ${s.car_model || ''}
                            </td>
                            <td class="px-6 py-4">
                                ${s.customer_name || '<span class="text-red-500 text-xs">Terhapus</span>'}
                            </td>
                            <td class="px-6 py-4">
                                ${s.employee_name || '<span class="text-red-500 text-xs">Terhapus</span>'}
                            </td>
                            <td class="px-6 py-4 text-blue-600">
                                ${s.insurance_name || '-'}
                            </td>
                            <td class="px-6 py-4 font-bold text-secondary">
                                ${fmt(s.total_price)}
                            </td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
                ${salesData.length === 0 ? '<p class="p-4 text-center">Belum ada riwayat transaksi.</p>' : ''}
            </div>`;
        }
    } catch(e) { 
        console.error("Error fetch sales:", e); 
    }
}