// ===================================================
// Ini seperti buku catatan kita. 
// Semua angka penting disimpan di sini.
// ===================================================
let state = {
    currentSFP: 0,        // Angka SFP yang sedang kita pakai sekarang
    currentRatio: '',     // Pilihan splitter yang sedang dipilih (1:2, 1:4, dll)
    currentLoss: 0,       // Berapa banyak yang akan dikurangkan
    currentHasil: 0,      // Hasil hitungan setelah dikurang
    iterasi: 1,           // Hitungan ke berapa? (1,2,3,4...)
    history: []           // Tempat menyimpan semua hitungan yang sudah dilakukan
};

// ===================================================
// BATAS MAKSIMAL REDAMAN - Seperti pagar pembatas
// Kalau sudah mencapai -23 dB, tidak boleh lanjut lagi
// ===================================================
const BATAS_MAKSIMAL_REDAMAN = -23;  // Ini batasnya: -23 dB

// ===================================================
// Ini seperti daftar menu makanan.
// Setiap menu punya nama dan berapa banyak yang harus dikurang.
// ===================================================
const splitterData = {
    '2': { name: '1:2', loss: -4, dbLoss: 4 },     // Menu 1:2 → kurangi 4
    '4': { name: '1:4', loss: -8, dbLoss: 8 },     // Menu 1:4 → kurangi 8
    '8': { name: '1:8', loss: -10, dbLoss: 10 },   // Menu 1:8 → kurangi 10
    '16': { name: '1:16', loss: -14, dbLoss: 14 }  // Menu 1:16 → kurangi 14
};

// ===================================================
// Angka-angka yang boleh dipakai di awal saja.
// Seperti peraturan main di level 1.
// ===================================================
const validSFP_Awal = [1, 3, 5, 7, 9];

// ===================================================
// FUNGSI SHOW TOAST - Ini seperti asisten yang muncul bentar
// lalu ngasih tahu sesuatu terus menghilang.
// ===================================================
function showToast(message, type = 'info') {
    // Buat kotak notifikasi baru
    const toastEl = document.createElement('div');
    
    // Siapkan warna untuk setiap jenis pesan
    let borderColor = 'rgba(59, 130, 246, 0.5)';  // Warna biru untuk info
    let bgColor = 'rgba(59, 130, 246, 0.1)';
    
    // Kalau sukses → warna hijau
    if (type === 'success') {
        borderColor = 'rgba(16, 185, 129, 0.5)';
        bgColor = 'rgba(16, 185, 129, 0.1)';
    } 
    // Kalau error → warna merah
    else if (type === 'error') {
        borderColor = 'rgba(239, 68, 68, 0.5)';
        bgColor = 'rgba(239, 68, 68, 0.1)';
    } 
    // Kalau peringatan → warna kuning
    else if (type === 'warning') {
        borderColor = 'rgba(245, 158, 11, 0.5)';
        bgColor = 'rgba(245, 158, 11, 0.1)';
    }
    
    // Kasih gaya biar cantik (seperti kaca)
    toastEl.className = `fixed top-6 left-1/2 transform -translate-x-1/2 px-5 py-3 rounded-xl text-white font-medium z-50 transition-all duration-300`;
    toastEl.style.background = bgColor;
    toastEl.style.backdropFilter = 'blur(10px)';  // Efek blur seperti kaca
    toastEl.style.border = `1px solid ${borderColor}`;
    toastEl.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.2)';
    toastEl.style.letterSpacing = '0.3px';
    toastEl.style.fontSize = '14px';
    toastEl.style.minWidth = '250px';
    toastEl.style.textAlign = 'center';
    
    // Isi pesannya
    toastEl.textContent = message;
    
    // Tampilkan di layar
    document.body.appendChild(toastEl);
    
    // 2.5 detik kemudian, suruh dia pergi perlahan
    setTimeout(() => {
        toastEl.style.opacity = '0';
        setTimeout(() => {
            toastEl.remove();  // Hapus dari layar
        }, 300);
    }, 2500);
}

// ===================================================
// Ini adalah semua bagian dari halaman web yang bisa kita pegang.
// Seperti kita kasih nama ke setiap tombol dan kotak.
// ===================================================
const sfpInput = document.getElementById('sfpInput');           // Kotak isi angka SFP
const ratioSelect = document.getElementById('ratioSelect');     // Pilihan menu splitter
const hitungBtn = document.getElementById('hitungBtn');         // Tombol "Hitung"
const hasilCard = document.getElementById('hasilCard');         // Kotak hasil hitungan
const hasilAkhirCard = document.getElementById('hasilAkhirCard'); // Kotak hasil akhir
const hasilRedaman = document.getElementById('hasilRedaman');   // Tempat angka hasil
const hasilAkhir = document.getElementById('hasilAkhir');       // Tempat angka hasil akhir
const sfpTerpakai = document.getElementById('sfpTerpakai');     // Tempat angka SFP yang dipakai
const lossTerpakai = document.getElementById('lossTerpakai');   // Tempat angka loss
const ratioTerpakai = document.getElementById('ratioTerpakai'); // Tempat nama ratio yang dipakai
const rumusDisplay = document.getElementById('rumusDisplay');   // Tempat rumusnya
const iterasiBadge = document.getElementById('iterasiBadge');   // Lencana "Iterasi ke-..."
const lanjutBtn = document.getElementById('lanjutBtn');         // Tombol "Lanjut"
const selesaiBtn = document.getElementById('selesaiBtn');       // Tombol "Selesai"
const resetBtn = document.getElementById('resetBtn');           // Tombol "Reset"
const clearHistoryBtn = document.getElementById('clearHistoryBtn'); // Tombol hapus history
const historyContainer = document.getElementById('historyContainer'); // Tempat daftar history
const totalPerhitungan = document.getElementById('totalPerhitungan'); // Total hitungan
const rataRedaman = document.getElementById('rataRedaman');     // Rata-rata redaman

// ===================================================
// Fungsi untuk ngecek apakah angka SFP boleh dipakai di awal.
// Cuma angka 1,3,5,7,9 yang boleh.
// ===================================================
function isValidSFP_Awal(value) {
    return validSFP_Awal.includes(value);  // Kalau ada di daftar, true. Kalau tidak, false.
}

// ===================================================
// FUNGSI CEK BATAS REDAMAN - Satpam yang jagain batas -23
// ===================================================
function cekBatasRedaman(hasil) {
    // KALAU HASILNYA KURANG DARI -23 (misal -24, -25, dst) → MELEWATI BATAS
    if (hasil < BATAS_MAKSIMAL_REDAMAN) {
        showToast(`❌ Redaman tidak boleh kurang dari ${BATAS_MAKSIMAL_REDAMAN} dB!`, 'error');
        return false;  // Tidak boleh lanjut
    }
    return true;  // Aman, masih di dalam batas
}

// ===================================================
// Fungsi untuk menghitung redaman.
// Rumus: SFP + loss = hasil
// ===================================================
function hitungRedaman(sfp, ratioKey) {
    const splitter = splitterData[ratioKey];  // Ambil data menu yang dipilih
    if (!splitter) return null;               // Kalau menu tidak ada, keluar
    const hasil = sfp + splitter.loss;        // Hitung: SFP ditambah loss (loss biasanya negatif)
    return Math.round(hasil * 100) / 100;     // Bulatkan sampai 2 angka di belakang koma
}

// ===================================================
// Fungsi untuk memastikan input di awal sudah benar.
// Seperti satpam yang ngecek tiket masuk.
// ===================================================
function validasiInputAwal(sfp, ratio) {
    // Cek apakah SFP diisi?
    if (!sfp && sfp !== 0) {
        showToast('Masukkan nilai SFP', 'error');  // Kalau tidak diisi, tegur
        return false;
    }
    
    // Kalau ini hitungan pertama, cek apakah SFP-nya 1,3,5,7,9?
    if (state.iterasi === 1 && !isValidSFP_Awal(sfp)) {
        showToast('Nilai SFP awal harus 1, 3, 5, 7, atau 9', 'error');
        return false;
    }
    
    // Cek apakah ratio sudah dipilih?
    if (!ratio) {
        showToast('Pilih Splitter Ratio', 'error');
        return false;
    }
    
    return true;  // Semua aman, lanjutkan
}

// ===================================================
// Fungsi untuk menyimpan hitungan ke dalam buku catatan (history).
// ===================================================
function tambahHistory(sfp, ratioKey, hasil, iterasi) {
    const splitter = splitterData[ratioKey];  // Ambil data menu
    
    // Simpan di paling atas (unshift = taruh di depan)
    state.history.unshift({
        sfp: sfp,                          // Angka SFP-nya
        ratio: splitter.name,               // Nama ratio (1:2, 1:4, dll)
        loss: splitter.loss,                // Angka loss-nya
        hasil: hasil,                       // Hasil hitungan
        iterasi: iterasi,                   // Hitungan ke berapa
        timestamp: new Date().toLocaleTimeString('id-ID')  // Jam berapa sekarang
    });
    
    // Kalau history sudah lebih dari 10, hapus yang paling bawah
    if (state.history.length > 10) {
        state.history.pop();
    }
    
    // Perbarui tampilan history dan statistik
    updateHistoryDisplay();
    updateStatistik();
}

// ===================================================
// Fungsi untuk memperbarui tampilan history di layar.
// ===================================================
function updateHistoryDisplay() {
    // Kalau history kosong
    if (state.history.length === 0) {
        historyContainer.innerHTML = `
            <div class="text-center text-gray-500 py-8">
                <i class="fa-solid fa-receipt text-4xl mb-2 opacity-50"></i>
                <p class="text-sm">Belum ada history</p>
            </div>
        `;
        return;
    }
    
    // Kalau ada history, buat kode HTML untuk setiap item
    let html = '';
    state.history.forEach((item, index) => {
        // Item terbaru (index 0) dapat warna biru, lainnya warna abu-abu
        const bgColor = index === 0 ? 'bg-blue-500/20 border-blue-500/30' : 'bg-white/5 border-white/10';
        // Hasil positif warna hijau, negatif warna merah
        const hasilColor = item.hasil >= 0 ? 'text-green-400' : 'text-red-400';
        
        html += `
            <div class="history-item ${bgColor} border rounded-xl p-3 cursor-pointer" onclick="useHistoryItem(${index})">
                <div class="flex justify-between items-start mb-1">
                    <span class="text-xs text-gray-400">${item.timestamp}</span>
                    <span class="text-xs ${index === 0 ? 'text-blue-400' : 'text-gray-400'}">#${item.iterasi}</span>
                </div>
                <div class="flex justify-between items-center">
                    <div>
                        <span class="text-white font-semibold ${hasilColor}">${item.hasil} dB</span>
                        <span class="text-xs text-gray-400 ml-2">SFP: ${item.sfp} dB</span>
                    </div>
                    <div class="text-right">
                        <span class="text-xs text-purple-400 block">${item.ratio}</span>
                        <span class="text-xs text-gray-500">${item.loss} dB</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    historyContainer.innerHTML = html;
}

// ===================================================
// Fungsi untuk memakai data dari history.
// Kalau diklik, datanya akan dipakai lagi.
// ===================================================
window.useHistoryItem = function(index) {
    const item = state.history[index];  // Ambil data history yang dipilih
    sfpInput.value = item.sfp;          // Isi kotak SFP dengan data dari history
    
    // Cari ratio yang sesuai dengan nama di history
    const ratioKey = Object.keys(splitterData).find(key => splitterData[key].name === item.ratio);
    if (ratioKey) {
        ratioSelect.value = ratioKey;    // Pilih ratio yang sesuai
    }
    
    // Kasih tahu user
    showToast(`Mengisi data: ${item.sfp} dB + ${item.loss} dB = ${item.hasil} dB`, 'info');
};

// ===================================================
// Fungsi untuk memperbarui statistik (total dan rata-rata)
// ===================================================
function updateStatistik() {
    totalPerhitungan.textContent = state.history.length;  // Tampilkan jumlah history
    
    if (state.history.length > 0) {
        // Hitung total semua hasil
        const total = state.history.reduce((acc, curr) => acc + curr.hasil, 0);
        // Hitung rata-rata
        const rata = (total / state.history.length).toFixed(2);
        rataRedaman.textContent = `${rata} dB`;
    } else {
        rataRedaman.textContent = '0 dB';
    }
}

// ===================================================
// Fungsi untuk mereset perhitungan (mulai dari awal lagi)
// ===================================================
function resetPerhitungan() {
    // Set state seperti baru, tapi history tetap
    state = {
        currentSFP: 0,
        currentRatio: '',
        currentLoss: 0,
        currentHasil: 0,
        iterasi: 1,  // Kembali ke iterasi 1
        history: state.history
    };
    
    // Kosongkan input dan aktifkan kembali
    sfpInput.value = '';
    sfpInput.disabled = false;
    sfpInput.classList.remove('bg-gray-700', 'cursor-not-allowed');
    ratioSelect.value = '';
    ratioSelect.disabled = false;
    ratioSelect.classList.remove('bg-gray-700', 'cursor-not-allowed');
    hasilCard.classList.add('hidden');
    hasilAkhirCard.classList.add('hidden');
    
    showToast('Siap untuk perhitungan baru', 'success');
}

// ===================================================
// SEMUA TOMOL DIBAWAH INI MENDENGARKAN APA YANG DILAKUKAN USER
// ===================================================

// -------------------------------------------
// Kalau tombol HITUNG diklik
// -------------------------------------------
hitungBtn.addEventListener('click', function() {
    // Ambil angka dari kotak input
    const sfp = parseFloat(sfpInput.value);
    const ratio = ratioSelect.value;
    
    // Cek dulu, kalau tidak valid, berhenti
    if (!validasiInputAwal(sfp, ratio)) return;
    
    const splitter = splitterData[ratio];
    const hasil = hitungRedaman(sfp, ratio);
    
    // ===== CEK BATAS REDAMAN SEBELUM MENAMPILKAN HASIL =====
    if (!cekBatasRedaman(hasil)) {
        return;  // Kalau melebihi batas, berhenti di sini
    }
    
    // Simpan ke state
    state.currentSFP = sfp;
    state.currentRatio = ratio;
    state.currentLoss = splitter.loss;
    state.currentHasil = hasil;
    
    // Tampilkan di layar
    hasilRedaman.textContent = hasil;
    sfpTerpakai.textContent = sfp;
    lossTerpakai.textContent = splitter.loss;
    ratioTerpakai.textContent = splitter.name;
    rumusDisplay.textContent = `${sfp} dB + (${splitter.loss} dB) = ${hasil} dB`;
    iterasiBadge.textContent = `Iterasi ke-${state.iterasi}`;
    
    // Tampilkan kotak hasil, sembunyikan kotak hasil akhir
    hasilCard.classList.remove('hidden');
    hasilAkhirCard.classList.add('hidden');
    
    // Nonaktifkan input (biar tidak bisa diubah lagi)
    sfpInput.disabled = true;
    sfpInput.classList.add('bg-gray-700', 'cursor-not-allowed');
    ratioSelect.disabled = true;
    ratioSelect.classList.add('bg-gray-700', 'cursor-not-allowed');
    
    showToast(`${sfp} dB + (${splitter.loss} dB) = ${hasil} dB`, 'success');
});

// -------------------------------------------
// Kalau tombol LANJUT diklik
// (Mau hitung lagi dengan hasil sebelumnya)
// -------------------------------------------
lanjutBtn.addEventListener('click', function() {
    // Cek apakah sudah pernah hitung?
    if (!state.currentHasil && state.currentHasil !== 0) {
        showToast('Hitung redaman terlebih dahulu', 'error');
        return;
    }
    
    // Cek apakah ratio sudah dipilih?
    if (!state.currentRatio) {
        showToast('Pilih splitter ratio terlebih dahulu', 'error');
        return;
    }
    
    // ===== HITUNG DULU HASIL BERIKUTNYA (SEMENTARA) UNTUK CEK BATAS =====
    // SFP baru = hasil sebelumnya
    const sfpBaru = state.currentHasil;
    
    // Kita belum tahu ratio yang akan dipilih, jadi kita cek SEMUA kemungkinan?
    // Tapi di sini kita cuma perlu cek apakah hasil sebelumnya SUDAH mencapai batas
    // Kalau hasil sebelumnya SUDAH -23 atau kurang, jangan lanjut
    
    // ===== CEK APAKAH HASIL SEBELUMNYA SUDAH MENCAPAI BATAS =====
    if (state.currentHasil <= BATAS_MAKSIMAL_REDAMAN) {
        showToast(`❌ Sudah mencapai batas maksimal ${BATAS_MAKSIMAL_REDAMAN} dB! Tidak bisa lanjut.`, 'error');
        
        // Tampilkan hasil akhir
        hasilAkhir.textContent = state.currentHasil;
        hasilCard.classList.add('hidden');
        hasilAkhirCard.classList.remove('hidden');
        return;
    }
    
    // Simpan hitungan sekarang ke history
    tambahHistory(
        state.currentSFP, 
        state.currentRatio, 
        state.currentHasil, 
        state.iterasi
    );
    
    // Tambah nomor iterasi (hitungan ke-2, ke-3, dst)
    state.iterasi++;
    
    // SFP baru adalah hasil dari hitungan sebelumnya
    state.currentSFP = state.currentHasil;
    
    // Isi kotak SFP dengan angka baru (tapi tetap tidak bisa diubah)
    sfpInput.value = state.currentSFP;
    
    // Reset pilihan ratio dan aktifkan lagi
    state.currentRatio = '';
    ratioSelect.value = '';
    ratioSelect.disabled = false;
    ratioSelect.classList.remove('bg-gray-700', 'cursor-not-allowed');
    
    // Sembunyikan kotak hasil
    hasilCard.classList.add('hidden');
    
    // Fokus ke pilihan ratio (biar langsung bisa milih)
    ratioSelect.focus();
    
    showToast(`Iterasi ${state.iterasi} - Pilih ratio untuk SFP ${state.currentSFP} dB`, 'info');
});

// -------------------------------------------
// Kalau tombol SELESAI diklik
// (Sudah cukup, ini hasil akhirnya)
// -------------------------------------------
selesaiBtn.addEventListener('click', function() {
    // Cek apakah sudah ada data?
    if (!state.currentRatio) {
        showToast('Tidak ada data untuk diselesaikan', 'error');
        return;
    }
    
    // Simpan ke history
    tambahHistory(
        state.currentSFP, 
        state.currentRatio, 
        state.currentHasil, 
        state.iterasi
    );
    
    // Tampilkan hasil akhir
    hasilAkhir.textContent = state.currentHasil;
    hasilCard.classList.add('hidden');
    hasilAkhirCard.classList.remove('hidden');
    
    showToast(`Selesai - Hasil akhir: ${state.currentHasil} dB`, 'success');
});

// -------------------------------------------
// Kalau tombol RESET diklik
// (Mulai dari awal lagi)
// -------------------------------------------
resetBtn.addEventListener('click', function() {
    resetPerhitungan();
});

// -------------------------------------------
// FUNGSI MODAL KONFIRMASI - Kotak dialog yang muncul
// buat nanya "Yakin?" sebelum melakukan sesuatu
// -------------------------------------------
function showConfirmModal(message, onConfirm) {
    // Buat lapisan gelap di belakang
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-50 flex items-center justify-center';
    overlay.style.background = 'rgba(0, 0, 0, 0.5)';
    overlay.style.backdropFilter = 'blur(4px)';
    
    // Buat kotak dialognya
    const modal = document.createElement('div');
    modal.className = 'w-96 rounded-2xl p-6 transform transition-all duration-300';
    modal.style.background = 'rgba(20, 30, 50, 0.8)';
    modal.style.backdropFilter = 'blur(12px)';
    modal.style.border = '1px solid rgba(255, 255, 255, 0.1)';
    modal.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05) inset';
    
    // Gambar tanda seru di tengah
    const iconHtml = `
        <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" 
             style="background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.3);">
            <i class="fa-solid fa-exclamation-triangle text-3xl" style="color: #f59e0b;"></i>
        </div>
    `;
    
    // Isi kotak dialog
    modal.innerHTML = `
        ${iconHtml}
        <h3 class="text-xl font-semibold text-white text-center mb-2">Konfirmasi</h3>
        <p class="text-gray-300 text-center mb-6" style="font-size: 15px; letter-spacing: 0.2px;">${message}</p>
        <div class="flex gap-3">
            <button id="confirmCancel" class="flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-300"
                    style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: #9ca3af;">
                Batal
            </button>
            <button id="confirmOk" class="flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-300"
                    style="background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.3); color: #ef4444;">
                Hapus
            </button>
        </div>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Animasi masuk (dari kecil ke besar)
    modal.style.opacity = '0';
    modal.style.transform = 'scale(0.95)';
    setTimeout(() => {
        modal.style.opacity = '1';
        modal.style.transform = 'scale(1)';
    }, 10);
    
    // Kalau tombol BATAL diklik
    document.getElementById('confirmCancel').addEventListener('click', function() {
        // Animasi keluar
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.95)';
        overlay.style.background = 'rgba(0, 0, 0, 0)';
        setTimeout(() => {
            document.body.removeChild(overlay);
        }, 300);
    });
    
    // Kalau tombol HAPUS diklik
    document.getElementById('confirmOk').addEventListener('click', function() {
        // Animasi keluar
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.95)';
        overlay.style.background = 'rgba(0, 0, 0, 0)';
        setTimeout(() => {
            document.body.removeChild(overlay);
            if (onConfirm) onConfirm();  // Jalankan perintah yang diminta
        }, 300);
    });
    
    // Kalau klik di luar kotak dialog (overlay), anggap batal
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            modal.style.opacity = '0';
            modal.style.transform = 'scale(0.95)';
            overlay.style.background = 'rgba(0, 0, 0, 0)';
            setTimeout(() => {
                document.body.removeChild(overlay);
            }, 300);
        }
    });
}

// -------------------------------------------
// Kalau tombol CLEAR HISTORY (hapus semua catatan) diklik
// -------------------------------------------
clearHistoryBtn.addEventListener('click', function() {
    // Cek dulu, kalau history kosong kasih tahu
    if (state.history.length === 0) {
        showToast('Tidak ada history', 'warning');
        return;
    }
    
    // Munculkan dialog konfirmasi
    showConfirmModal('Apakah Anda yakin ingin menghapus semua history?', function() {
        state.history = [];           // Kosongkan history
        updateHistoryDisplay();        // Perbarui tampilan
        updateStatistik();             // Perbarui statistik
        showToast('History dihapus', 'success');
    });
});

// -------------------------------------------
// Setiap kali ada yang diketik di kotak SFP
// -------------------------------------------
sfpInput.addEventListener('input', function() {
    let value = parseInt(this.value);
    
    // Kalau ini masih hitungan pertama
    if (state.iterasi === 1) {
        // Kalau lebih dari 9, paksa jadi 9
        if (value > 9) {
            this.value = 9;
            showToast('Maksimal 9 dB untuk input awal', 'warning');
        }
        
        // Kalau kurang dari 1, paksa jadi 1
        if (value < 1 && this.value !== '') {
            this.value = 1;
            showToast('Minimal 1 dB untuk input awal', 'warning');
        }
        
        // Paksa ke angka ganjil yang benar (1,3,5,7,9)
        if (this.value !== '' && !isNaN(value)) {
            if (![1, 3, 5, 7, 9].includes(value)) {
                if (value < 1) this.value = 1;
                else if (value < 3) this.value = 1;
                else if (value < 5) this.value = 3;
                else if (value < 7) this.value = 5;
                else if (value < 9) this.value = 7;
                else this.value = 9;
                
                showToast('Nilai SFP awal harus 1, 3, 5, 7, atau 9', 'info');
            }
        }
    } else {
        // Kalau bukan hitungan pertama, bebas mau angka berapa aja
        // Tapi pastikan tidak kosong
        if (this.value === '') {
            this.value = 0;
        }
    }
});

// -------------------------------------------
// Kalau tombol ENTER ditekan di kotak SFP, otomatis klik tombol HITUNG
// -------------------------------------------
sfpInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        hitungBtn.click();
    }
});

// -------------------------------------------
// Kalau pilihan ratio diganti
// -------------------------------------------
ratioSelect.addEventListener('change', function() {
    if (this.value) {
        const splitter = splitterData[this.value];
        showToast(`${splitter.name} - Loss ${splitter.loss} dB`, 'info');
    }
});

// -------------------------------------------
// Fungsi untuk mengisi pilihan ratio di kotak pilihan
// -------------------------------------------
function updateRatioOptions() {
    // Hapus semua pilihan yang lama (kecuali yang pertama)
    while (ratioSelect.options.length > 1) {
        ratioSelect.remove(1);
    }
    
    // Daftar pilihan yang baru
    const ratios = [
        { value: '2', text: '1:2 (Loss -4 dB)' },
        { value: '4', text: '1:4 (Loss -8 dB)' },
        { value: '8', text: '1:8 (Loss -10 dB)' },
        { value: '16', text: '1:16 (Loss -14 dB)' }
    ];
    
    // Tambahkan satu per satu
    ratios.forEach(ratio => {
        const option = document.createElement('option');
        option.value = ratio.value;
        option.textContent = ratio.text;
        option.className = 'bg-gray-800';
        ratioSelect.appendChild(option);
    });
}

// -------------------------------------------
// Ini yang jalan pertama kali saat halaman dibuka
// -------------------------------------------
document.addEventListener('DOMContentLoaded', function() {
    updateRatioOptions();  // Isi pilihan ratio
    
    // Kasih salam pembuka
    setTimeout(() => {
        showToast('Kalkulator Redaman by Zaki dan Aizar', 'info');
    }, 500);
    
    // Tulis di konsol untuk developer
    console.log('SFP Valid (hanya untuk INPUT AWAL):', validSFP_Awal);
    console.log('Splitter Data:', splitterData);
    console.log(`🚧 BATAS MAKSIMAL REDAMAN: ${BATAS_MAKSIMAL_REDAMAN} dB`);
});