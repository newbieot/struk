/* Shared presentation layer for the classic and beta receipt engines. */
function safeReceiptText(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const studio = (() => {
    const $ = id => document.getElementById(id);
    const isBeta = Boolean($('fontSelect'));
    const icons = {
        receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 7h6M9 11h6M9 15h3"/>',
        restaurant: '<path d="M5 3v6c0 3 6 3 6 0V3M8 3v18M19 21V3c-4 3-4 9 0 9"/>',
        stationary: '<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14v6Z"/>',
        apotek: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M9 5V3h6v2M12 10v6M9 13h6"/>',
        singtrade: '<path d="M4 21V4h12v17M16 10h4v11M8 8h4M8 12h4M9 21v-5h3v5M2 21h20"/>',
        sembako: '<path d="m3 9 2-6h14l2 6M4 10v11h16V10M8 21v-7h8v7M3 9c0 4 5 4 5 0 0 4 8 4 8 0 0 4 5 4 5 0"/>',
        print: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7zM17 11h.01"/>',
        eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
        sliders: '<path d="M4 7h16M4 17h16M8 4v6M16 14v6"/>',
        trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        leaf: '<path d="M20 3c-10-1-17 3-15 11 3 7 14 4 15-11ZM4 21l10-12"/>',
        shuffle: '<path d="m17 3 4 4-4 4M3 7h3c5 0 6 10 11 10h4M17 13l4 4-4 4M3 17h3c2 0 3-2 4-4M14 9c1-2 2-2 7-2"/>',
        'refresh-cw': '<path d="M20 7a8 8 0 1 0 1 9M20 3v5h-5"/>',
        'user-switch': '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 8h6l-2-2M22 12h-6l2 2"/>',
        save: '<path d="M5 4h11l3 3v13H5V4Z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'
    };
    const icon = name => `<svg class="app-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.receipt}</svg>`;
    const names = {restaurant:'Restaurant',stationary:'Stationary',apotek:'Apotek',singtrade:'SingTrade / Hotel',sembako:'Grosir / Sembako'};
    const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const el = (tag, cls, html) => { const node=document.createElement(tag); node.className=cls; if(html) node.innerHTML=html; return node; };
    const heading = (number,title,description) => el('div','section-heading',`<span class="section-number">${number}</span><div><h2>${title}</h2><p>${description}</p></div>`);
    const formatId = value => new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(Math.round(Number(value)||0));

    let megaSnapshot = null;
    let fitSnapshot = null;
    let ready = false;
    let paperWidthMm = 58;
    let userPaperWidthMm = 58;
    let activeFitMemory = '1';
    let lastFitDateKey = '';

    const megaFooter = 'NB: Barang yg sudah dibeli tidak dapat\n    ditukar/dikembalikan.\n    Mohon periksa kembali barang anda\n    sebelum meninggalkan counter kami.';
    const fitCashiers = ['KASIR-01', 'KASIR-02', 'KASIR-03'];
    const fitMonths = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    const FIT_DEFAULTS = {
        '1': {
            title: 'Memori 1',
            desc: 'HR Struk Thermal + Printer Blueprint',
            storeName: 'toko fit solution',
            receiptNo: '261210|00284',
            date: '2026-12-10T15:33',
            customer: '-',
            cashier: 'KASIR-01',
            paymentType: 'Tunai',
            paymentCustom: '',
            cashReceived: 1500000,
            footer: 'Terima Kasih',
            whatsapp: '0813 1678 1678',
            website: 'www.batamit.id',
            items: [
                { qty: 1, unit: 'BOX', unitQty: 50, name: 'HR STRUK THERMAL 80x80mm GOLD | 50-Roll/BOX', price: 575000 },
                { qty: 1, unit: 'PCS', unitQty: 1, name: 'Printer BLUEPRINT BP-LITE80L 80mm USB+LAN+RJ-11 Desktop Thermal Printer', price: 907000 }
            ]
        },
        '2': {
            title: 'Memori 2',
            desc: 'HR Struk Thermal 80x80mm saja',
            storeName: 'toko fit solution',
            receiptNo: '261218|00478',
            date: '2026-12-18T15:22',
            customer: '-',
            cashier: 'KASIR-01',
            paymentType: 'Qris BCA',
            paymentCustom: '',
            cashReceived: 575000,
            footer: 'Terima Kasih',
            whatsapp: '0813 1678 1678',
            website: 'www.batamit.id',
            items: [
                { qty: 1, unit: 'BOX', unitQty: 50, name: 'HR STRUK THERMAL 80x80mm GOLD | 50-Roll/BOX', price: 575000 }
            ]
        }
    };

    const paperPageStyle = document.createElement('style');
    paperPageStyle.id = 'paperPageStyle';
    document.head.append(paperPageStyle);

    function cloneMemory(source) {
        return {
            ...source,
            items: (source.items || []).map(item => ({
                qty: Number(item.qty) || 1,
                unit: String(item.unit || 'PCS'),
                unitQty: Math.max(1, Number(item.unitQty) || 1),
                name: String(item.name || ''),
                price: Number(item.price) || 0
            }))
        };
    }

    function loadFitMemory(slot) {
        const key = slot === '2' ? '2' : '1';
        const fallback = cloneMemory(FIT_DEFAULTS[key]);
        if (!isBeta) return fallback;
        try {
            const raw = localStorage.getItem(`posnew_fit_memory_${key}`);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.items)) return fallback;
            return cloneMemory({ ...fallback, ...parsed });
        } catch (error) {
            return fallback;
        }
    }

    function saveFitMemory(slot, data) {
        if (!isBeta) return false;
        const key = slot === '2' ? '2' : '1';
        try {
            localStorage.setItem(`posnew_fit_memory_${key}`, JSON.stringify(cloneMemory(data)));
            return true;
        } catch (error) {
            return false;
        }
    }

    function resetFitMemory(slot) {
        const key = slot === '2' ? '2' : '1';
        try { localStorage.removeItem(`posnew_fit_memory_${key}`); } catch (error) {}
        applyFitMemory(key, true);
        showFitMemoryStatus(`Memori ${key} dikembalikan ke default.`);
    }

    function showFitMemoryStatus(message) {
        const node = $('fitMemoryStatus');
        if (!node) return;
        node.textContent = message;
        clearTimeout(node._timer);
        node._timer = setTimeout(() => { if (node.textContent === message) node.textContent = ''; }, 3200);
    }

    function formatDateYymmdd(dateValue) {
        if (!dateValue) return '';
        const d = new Date(dateValue);
        if (Number.isNaN(d.getTime())) return '';
        return String(d.getFullYear()).slice(-2)
            + String(d.getMonth() + 1).padStart(2, '0')
            + String(d.getDate()).padStart(2, '0');
    }

    function formatFitDate(dateValue) {
        if (!dateValue) return '';
        const d = new Date(dateValue);
        if (Number.isNaN(d.getTime())) return '';
        const day = String(d.getDate()).padStart(2, '0');
        const month = fitMonths[d.getMonth()];
        const year = d.getFullYear();
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${day} ${month} ${year}, ${hh}.${mm}`;
    }

    function wrapFitName(text, maxCols = 22) {
        const out = [];
        for (const rawLine of String(text || '').split(/\r?\n/)) {
            const words = rawLine.trim().split(/\s+/).filter(Boolean);
            if (!words.length) continue;
            let line = '';
            for (const word of words) {
                if (!line) line = word;
                else if (line.length + 1 + word.length <= maxCols) line += ' ' + word;
                else { out.push(line); line = word; }
            }
            if (line) out.push(line);
        }
        return out.join('\n');
    }

    function fitGlyphs(value) {
        return escape(value).replace(/\|/g, '&#166;');
    }

    function applyPaperSize(mm, options = {}) {
        const size = Number(mm) === 80 ? 80 : 58;
        paperWidthMm = size;
        document.documentElement.style.setProperty('--paper-width', `${size}mm`);
        paperPageStyle.textContent = `@media print { @page { margin: 0 !important; size: ${size}mm auto !important; } }`;
        if (options.adjustSlider) {
            $('inputWidth').value = size === 80 ? 72 : 48;
            if (size === 80 && Number($('inputFontSize').value) < 12) $('inputFontSize').value = 12;
            if (size === 58 && Number($('inputFontSize').value) > 12) $('inputFontSize').value = 11;
        }
        if (options.persist) {
            userPaperWidthMm = size;
            if (isBeta) {
                try { localStorage.setItem('posnew_paper_width', String(size)); } catch (error) {}
            }
        }
        syncPaperUi();
    }

    function syncPaperUi() {
        const is80 = paperWidthMm === 80;
        const isFit = $('templateSelect')?.value === 'tpl-fit';
        const isMega = $('templateSelect')?.value === 'tpl-mega';
        document.querySelectorAll('input[name="paperSize"]').forEach(input => {
            input.checked = Number(input.value) === paperWidthMm;
        });
        const tag = $('headingPaperTag');
        if (tag) tag.innerHTML = `${icon('receipt')}${is80 ? 'Kertas thermal 80×80 mm · Blueprint Lite' : 'Kertas thermal 58 mm'}`;
        const sheet = document.querySelector('.paper-sheet');
        if (sheet) sheet.classList.toggle('is-80mm', is80);
        const fmt = $('printFormatLabel');
        if (fmt) fmt.textContent = is80 ? 'Thermal · 80×80 mm (Blueprint Lite)' : 'Thermal · 58 mm';
        const tip = $('printHelpText');
        if (tip) {
            tip.textContent = is80
                ? 'Blueprint Lite 80×80 mm (area cetak 72 mm): atur kertas 80 mm, Margin Tidak ada, Skala 100%.'
                : 'Pastikan ukuran kertas printer sudah sesuai.';
        }
        const caption = $('paperCaption');
        if (caption) {
            const widthVal = $('inputWidth')?.value || (is80 ? 72 : 48);
            const suffix = isFit ? 'Toko Fit Solution · 80 mm' : isMega ? 'Mega Plastik' : (is80 ? 'Blueprint Lite 80 mm' : 'Ukuran konten');
            caption.textContent = `${widthVal} mm · ${suffix}`;
        }
    }

    function buildLayout() {
        const editor=document.querySelector('.panel');
        const preview=$('print-panel');
        const tabs=document.querySelector('.tabs');
        const disclaimer=editor.querySelector('.disclaimer-alert');
        editor.classList.add('editor-panel');
        const sidebar=el('aside','app-sidebar no-print');
        sidebar.innerHTML=`<a class="brand" href="${location.pathname.endsWith('beta.html')?'beta.html':'index.html'}" aria-label="Struk Studio, beranda"><span class="brand-icon">${icon('receipt')}</span>struk<span style="color:#9baa93">.</span><small>STUDIO</small></a><div class="nav-caption">RUANG KERJA</div>`;
        tabs.setAttribute('aria-label','Kategori bisnis');
        tabs.querySelectorAll('button').forEach(button=>{
            const category=button.getAttribute('onclick').match(/'([^']+)'/)[1];
            button.dataset.category=category;
            button.innerHTML=`${icon(category)}<span>${names[category]}</span>`;
            button.title=names[category];
        });
        sidebar.append(tabs);
        if (isBeta) {
            const shortcutWrap = el('div', 'sidebar-shortcut-wrap');
            shortcutWrap.innerHTML = `<div class="nav-caption">PRESET 80 MM</div><button type="button" class="sidebar-shortcut" id="fitSidebarShortcut">${icon('print')}<span>Toko Fit Solution</span><span class="sidebar-shortcut-badge">80mm</span></button>`;
            shortcutWrap.querySelector('#fitSidebarShortcut').addEventListener('click', () => {
                $('templateSelect').value = 'tpl-fit';
                handleTemplateChange();
            });
            sidebar.append(shortcutWrap);
        }
        sidebar.insertAdjacentHTML('beforeend',`<div class="sidebar-note">${icon('leaf')}<strong>Detail kecil, kesan baik.</strong>Struk yang rapi untuk setiap transaksi Anda.</div><div class="sidebar-bottom">STRUK STUDIO &nbsp; / &nbsp; ${isBeta?'BETA':'THERMAL'}</div>`);
        const main=el('main','app-main');
        main.innerHTML=`<header class="app-topbar no-print"><div class="breadcrumbs">Ruang kerja <span>/</span> <b id="categoryBreadcrumb"></b></div><span class="local-badge"><span class="status-dot"></span>Pratinjau langsung</span></header><div class="page-heading no-print"><div><div class="eyebrow">SEDERHANA. RAPI. SIAP CETAK.</div><h1>Buat struk, tanpa ribet.</h1><p>Atur detail transaksi. Lihat hasilnya. Tinggal cetak.</p></div><span class="heading-tag" id="headingPaperTag">${icon('receipt')}Kertas thermal 58 mm</span><a class="mobile-preview-link" href="#print-panel">Lihat pratinjau ↗</a></div>`;
        const workspace=el('div','workspace');
        main.append(workspace);
        document.body.prepend(sidebar,main);
        workspace.append(editor,preview);

        const templateCard=el('section','editor-card');
        editor.append(templateCard);
        templateCard.append(heading('01','Pilih desain struk','Sesuaikan tampilan dengan karakter bisnis Anda.'));
        const templateGroup=$('templateSelect').closest('.form-group');
        templateGroup.classList.add('template-select-row');
        templateCard.append(templateGroup);
        const megaOption=new Option('Mega Plastik — sesuai referensi','tpl-mega');
        megaOption.hidden=true;megaOption.disabled=true;
        $('templateSelect').append(megaOption);
        if (isBeta) {
            const fitOption = new Option('Toko Fit Solution — 80 mm Blueprint Lite (2 Memori)', 'tpl-fit');
            $('templateSelect').append(fitOption);
        }
        const megaButton=el('button','mega-feature');megaButton.id='megaFeature';megaButton.type='button';megaButton.hidden=true;
        megaButton.innerHTML='<span class="mini-receipt" aria-hidden="true"></span><span><strong>MEGA PLASTIK</strong><small>Desain thermal sesuai struk referensi</small></span><span class="new-badge">58 MM ↗</span>';
        megaButton.addEventListener('click',()=>{$('templateSelect').value='tpl-mega';handleTemplateChange();});
        templateCard.append(megaButton);

        if (isBeta) {
            const fitButton = el('button', 'fit-feature');
            fitButton.id = 'fitFeature';
            fitButton.type = 'button';
            fitButton.innerHTML = '<span class="mini-receipt wide" aria-hidden="true"></span><span><strong>TOKO FIT SOLUTION</strong><small>Blueprint Lite 80×80 mm · 2 Memori siap pakai</small></span><span class="new-badge">80 MM · 2 MEMORI</span>';
            fitButton.addEventListener('click', () => {
                $('templateSelect').value = 'tpl-fit';
                handleTemplateChange();
            });
            templateCard.append(fitButton);
        }

        const businessCard=el('section','editor-card');
        editor.append(businessCard);
        businessCard.append(heading('02','Detail bisnis & transaksi','Informasi yang akan tampil pada struk.'));

        if (isBeta) {
            const fitPanel = el('div', 'fit-panel');
            fitPanel.id = 'fitPanel';
            fitPanel.hidden = true;
            fitPanel.innerHTML = `
                <fieldset class="fit-memory-box">
                    <legend>Pilih Memori Struk</legend>
                    <div class="fit-memory-grid">
                        <label class="fit-mem-card" for="fitMemory1">
                            <input type="radio" name="fitMemory" id="fitMemory1" value="1" checked>
                            <span class="fit-mem-head"><span>Memori 1</span><span class="fit-mem-pill">2 item</span></span>
                            <span class="fit-mem-desc">HR Struk Thermal + Printer Blueprint</span>
                            <span class="fit-mem-meta" id="fitMemMeta1">Rp1.482.000 · Tunai</span>
                        </label>
                        <label class="fit-mem-card" for="fitMemory2">
                            <input type="radio" name="fitMemory" id="fitMemory2" value="2">
                            <span class="fit-mem-head"><span>Memori 2</span><span class="fit-mem-pill">1 item</span></span>
                            <span class="fit-mem-desc">HR Struk Thermal 80x80mm saja</span>
                            <span class="fit-mem-meta" id="fitMemMeta2">Rp575.000 · Qris BCA</span>
                        </label>
                    </div>
                    <div class="fit-mem-actions">
                        <button type="button" class="btn btn-primary" id="fitSaveMemory">${icon('save')}Simpan ke memori</button>
                        <button type="button" class="btn btn-action" id="fitResetMemory">${icon('refresh-cw')}Reset default</button>
                        <span class="fit-mem-status" id="fitMemoryStatus" role="status" aria-live="polite"></span>
                    </div>
                </fieldset>
                <div class="fit-pay-box">
                    <div class="fit-pay-grid">
                        <div class="form-group">
                            <label for="fitPaymentSelect">Cara pembayaran</label>
                            <select id="fitPaymentSelect">
                                <option value="Tunai">Tunai</option>
                                <option value="Qris BCA">Qris BCA</option>
                                <option value="Transfer BCA">Transfer BCA</option>
                                <option value="Debit BCA">Debit BCA</option>
                                <option value="QRIS">QRIS</option>
                                <option value="custom">Lainnya (ketik sendiri)</option>
                            </select>
                        </div>
                        <div class="form-group" id="fitCashGroup">
                            <label for="fitCashReceived">Uang diterima (Rp)</label>
                            <div class="fit-cash-row">
                                <input type="number" id="fitCashReceived" min="0" step="1000" value="1500000" inputmode="numeric">
                                <button type="button" class="btn btn-action" id="fitExactCashBtn" title="Samakan dengan Grand Total">Pas</button>
                            </div>
                        </div>
                        <div class="form-group" id="fitPaymentCustomGroup" hidden>
                            <label for="fitPaymentCustom">Nama metode pembayaran</label>
                            <input type="text" id="fitPaymentCustom" placeholder="Misal: Transfer Mandiri">
                        </div>
                    </div>
                    <div class="fit-cash-note" id="fitCashNote"><span>Kembalian otomatis</span><strong id="fitChangeReadout">Rp18.000</strong></div>
                </div>
                <div class="fit-fields-grid">
                    <div class="form-group">
                        <label for="fitStoreName">Nama toko</label>
                        <input type="text" id="fitStoreName" value="toko fit solution">
                    </div>
                    <div class="form-group">
                        <label for="fitCustomer">Pelanggan</label>
                        <input type="text" id="fitCustomer" value="-">
                    </div>
                    <div class="form-group">
                        <label for="fitCashier">Karyawan</label>
                        <input type="text" id="fitCashier" value="KASIR-01">
                    </div>
                    <div class="form-group">
                        <label for="fitWhatsapp">Whatsapp</label>
                        <input type="text" id="fitWhatsapp" value="0813 1678 1678" autocomplete="off">
                    </div>
                </div>
                <div class="form-group">
                    <label for="fitWebsite">Website</label>
                    <input type="text" id="fitWebsite" value="www.batamit.id" autocomplete="off" autocapitalize="none" spellcheck="false">
                </div>
            `;
            businessCard.append(fitPanel);

            fitPanel.querySelectorAll('input[name="fitMemory"]').forEach(radio => {
                radio.addEventListener('change', () => {
                    if (radio.checked) applyFitMemory(radio.value, true);
                });
            });
            fitPanel.querySelector('#fitSaveMemory').addEventListener('click', () => {
                const payload = captureCurrentFitState();
                const ok = saveFitMemory(activeFitMemory, payload);
                refreshFitMemorySummaries();
                showFitMemoryStatus(ok ? `Tersimpan ke Memori ${activeFitMemory}.` : 'Penyimpanan browser tidak tersedia.');
            });
            fitPanel.querySelector('#fitResetMemory').addEventListener('click', () => resetFitMemory(activeFitMemory));
            fitPanel.querySelector('#fitPaymentSelect').addEventListener('change', () => {
                syncFitPaymentControls();
                updatePreview();
            });
            fitPanel.querySelector('#fitExactCashBtn').addEventListener('click', () => {
                const total = computeFitTotals().total;
                $('fitCashReceived').value = String(total);
                updatePreview();
            });
            ['fitPaymentCustom', 'fitCashReceived', 'fitStoreName', 'fitCustomer', 'fitCashier', 'fitWhatsapp', 'fitWebsite'].forEach(id => {
                fitPanel.querySelector('#' + id).addEventListener('input', () => updatePreview());
            });
        }

        editor.querySelectorAll('.category-fields').forEach(group=>businessCard.append(group));
        const dateGroup=$('transactionDate').closest('.form-group');
        businessCard.append(dateGroup);
        if (isBeta) {
            const dateInputWrap = $('transactionDate').parentElement;
            const dateLabel = dateInputWrap.querySelector('label');
            if (dateLabel) {
                const row = el('div', 'date-label-row');
                dateLabel.before(row);
                row.append(dateLabel);
                const nowBtn = el('button', 'date-now-btn', 'Sekarang');
                nowBtn.type = 'button';
                nowBtn.id = 'setNowDateBtn';
                nowBtn.title = 'Isi tanggal dan waktu saat ini';
                nowBtn.addEventListener('click', () => {
                    const now = new Date();
                    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                    $('transactionDate').value = local;
                    updatePreview();
                });
                row.append(nowBtn);
            }
        }
        businessCard.append($('logoInput').closest('.form-group'));

        const itemsCard=el('section','editor-card');
        editor.append(itemsCard);
        const itemsHeading=el('div','items-heading');itemsHeading.append(heading('03','Daftar barang','Isi barang, jumlah, dan harga satuan.'));
        const actions=el('div','item-actions');
        const shuffle=editor.querySelector('[onclick="shuffleCart()"]');if(shuffle){shuffle.innerHTML=`${icon('shuffle')}Acak`;actions.append(shuffle);}
        const add=editor.querySelector('[onclick="addItem()"]');add.innerHTML=`${icon('plus')}Tambah`;actions.append(add);itemsHeading.append(actions);
        itemsCard.append(itemsHeading,el('div','item-labels','<span>Nama barang</span><span>Jumlah</span><span>Harga satuan</span><span>Total</span><span></span>'),$('itemsContainer'));
        const empty=el('div','empty-cart','Belum ada barang. Pilih Tambah untuk mulai mengisi.');empty.id='emptyCart';itemsCard.append(empty);
        const total=el('div','total-summary','<span>Total transaksi</span>');total.append($('uiGrandTotal'));itemsCard.append(total);

        const finishingCard=el('section','editor-card');editor.append(finishingCard);finishingCard.append(heading('04','Sentuhan akhir','Pesan penutup dan pengaturan kertas.'));
        finishingCard.append($('footerMessage').closest('.form-group'));

        const paperBox = el('fieldset', 'paper-size-box');
        paperBox.innerHTML = `
            <legend>Ukuran kertas &amp; printer</legend>
            <div class="paper-size-options">
                <label class="paper-opt" for="paper58">
                    <input type="radio" name="paperSize" id="paper58" value="58" checked>
                    <strong>Thermal 58 mm</strong>
                    <small>Standar · lebar cetak 48–58 mm</small>
                </label>
                <label class="paper-opt" for="paper80">
                    <input type="radio" name="paperSize" id="paper80" value="80">
                    <strong>Thermal 80×80 mm</strong>
                    <small>Blueprint Lite · lebar cetak 72 mm</small>
                </label>
            </div>
        `;
        paperBox.querySelectorAll('input[name="paperSize"]').forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    applyPaperSize(Number(radio.value), { adjustSlider: true, persist: true });
                    updatePreview();
                }
            });
        });
        finishingCard.append(paperBox);

        const calibration=$('inputMarginLeft').closest('.form-group');calibration.classList.add('calibration-box');
        const details=el('details','calibration-details',`<summary>${icon('sliders')}Pengaturan cetak</summary>`);details.append(calibration);
        const font=$('fontSelect');if(font){const fontGroup=font.parentElement;details.append(fontGroup);}
        finishingCard.append(details);
        const printButton=editor.querySelector('.btn-print');
        editor.replaceChildren(templateCard,businessCard,itemsCard,finishingCard);
        if(disclaimer)editor.append(disclaimer);
        const oldPreviewHeading=preview.querySelector('.no-print');if(oldPreviewHeading)oldPreviewHeading.remove();
        preview.prepend(el('div','preview-heading no-print',`<h2>${icon('eye')}Pratinjau struk</h2><span class="live-label"><span class="status-dot"></span>LIVE</span>`),el('div','paper-caption no-print','<span id="paperCaption">48 mm · Ukuran konten</span>'));
        const paper=el('div','paper-sheet');$('receipt').before(paper);paper.append($('receipt'));
        const mega=el('div','mega-only');mega.id='megaReceipt';$('receipt').append(mega);
        if (isBeta) {
            const fit = el('div', 'fit-only');
            fit.id = 'fitReceipt';
            $('receipt').append(fit);
        }
        const printBottom=el('div','preview-bottom no-print','<div class="print-details"><span>Format kertas</span><strong id="printFormatLabel">Thermal · 58 mm</strong></div>');
        printButton.innerHTML=`${icon('print')}Cetak struk <span class="print-key">Ctrl / ⌘ + P</span>`;printBottom.append(printButton);
        const helpP = el('p', '', 'Pastikan ukuran kertas printer sudah sesuai.');
        helpP.id = 'printHelpText';
        printBottom.append(helpP);
        preview.append(printBottom);
        main.append(el('footer','app-footer no-print',`<span>Dibuat untuk transaksi yang lebih rapi.</span><span><a href="/old/">Versi lama ↗</a> &nbsp; · &nbsp; <a href="${isBeta?'index.html':'beta.html'}">${isBeta?'Versi utama':'Versi beta'} ↗</a></span>`));

        // Addresses support real line breaks instead of single-line input normalization.
        for(const id of ['restoAddress','statAddress','apotekAddress','singAddress','sembakoAddress']){
            const input=$(id);if(!input)continue;
            const area=document.createElement('textarea');area.id=id;area.value=input.getAttribute('value')||input.value;area.setAttribute('oninput','updatePreview()');input.replaceWith(area);
        }
        const labels={templateSelect:'Desain struk',fontSelect:'Jenis huruf',transactionDate:'Tanggal & waktu',logoInput:'Logo bisnis (opsional)',footerMessage:'Pesan di bawah struk',restoName:'Nama restaurant',statName:'Nama toko',apotekName:'Nama apotek',singName:'Nama bisnis',sembakoName:'Nama toko',restoAddress:'Alamat & kontak',statAddress:'Alamat & kontak',singAddress:'Alamat & detail',sembakoAddress:'Alamat & kontak',inputMarginLeft:'Margin kiri',inputWidth:'Lebar konten',inputPadding:'Jarak teks ke tepi',inputFontSize:'Ukuran huruf'};
        Object.entries(labels).forEach(([id,text])=>{const input=$(id);if(!input)return;const label=input.parentElement.querySelector('label');if(label){const value=label.querySelector('.slider-val');label.textContent=text+' ';if(value)label.append(value);label.htmlFor=id;}});
        editor.querySelectorAll('input[id],textarea[id],select[id]').forEach(input=>{const label=input.parentElement.querySelector('label');if(label&&!label.htmlFor)label.htmlFor=input.id;});

        if (isBeta) {
            try {
                const savedPaper = Number(localStorage.getItem('posnew_paper_width'));
                if (savedPaper === 80) userPaperWidthMm = 80;
            } catch (error) {}
        }
        applyPaperSize(userPaperWidthMm, { adjustSlider: userPaperWidthMm === 80, persist: false });
        ready=true;
    }

    function ensureFitMeta(row, unit = 'PCS', unitQty = 1) {
        if (!isBeta) return;
        let meta = row.querySelector('.item-fit-meta');
        if (!meta) {
            meta = el('div', 'item-fit-meta');
            meta.innerHTML = `<label>Satuan <input type="text" class="unit" value="${escape(unit)}" maxlength="10"></label><label>Kuantitas / satuan <input type="number" class="unit-qty" value="${Math.max(1, Number(unitQty) || 1)}" min="1" step="1"></label>`;
            meta.querySelectorAll('input').forEach(input => input.addEventListener('input', () => updatePreview()));
            row.append(meta);
        } else {
            if (arguments.length > 1) {
                meta.querySelector('.unit').value = unit;
                meta.querySelector('.unit-qty').value = Math.max(1, Number(unitQty) || 1);
            }
        }
    }

    function cartRows(){
        return [...$('itemsContainer').querySelectorAll('.item-row')].map(row=>({
            qty: row.querySelector('.qty').value,
            name: row.querySelector('.name').value,
            price: row.querySelector('.price').value,
            unit: row.querySelector('.unit')?.value || 'PCS',
            unitQty: Number(row.querySelector('.unit-qty')?.value) || 1
        }));
    }

    function setRows(items, withFitMeta = false){
        const container=$('itemsContainer');container.replaceChildren();
        items.forEach(item=>{
            const row=el('div','item-row');
            for(const [cls,type] of [['qty','number'],['name','text'],['price','number'],['item-total','text']]){
                const input=document.createElement('input');input.type=type;input.className=cls;
                if(cls==='item-total')input.readOnly=true;else{input.value=item[cls];input.addEventListener('input',()=>updatePreview());}
                if(cls==='qty')input.min='1';if(cls==='price')input.step='any';row.append(input);
            }
            const remove=el('button','btn btn-danger',icon('trash'));remove.type='button';remove.addEventListener('click',()=>removeItem(remove));row.append(remove);
            if (withFitMeta) ensureFitMeta(row, item.unit || 'PCS', item.unitQty || 1);
            container.append(row);
        });
    }

    function enterMega(){
        if(!megaSnapshot){
            megaSnapshot={name:$('statName').value,address:$('statAddress').value,footer:$('footerMessage').value,items:cartRows(),date:$('transactionDate').value,receipt:currentReceiptNo,width:$('inputWidth').value,fontSize:$('inputFontSize').value,paper:paperWidthMm};
            $('statName').value='MEGA PLASTIK';
            $('statAddress').value='Ruko Mega Legenda 2 Blk B3 No. 2\nBatam Centre-0856 6809 9816\nWebsite : www.megapek.com';
            $('footerMessage').value=megaFooter;
            $('transactionDate').value='2026-05-04T11:47';
            applyPaperSize(58);
            $('inputWidth').value=58;
            $('inputFontSize').value=9;
            currentReceiptNo='01000191/MM/MP/05/2026';
            if($('customReceiptNo'))$('customReceiptNo').value=currentReceiptNo;
            // The reference shows rounded rupiah: 9.167 per unit and 55.000 for six.
            // Keep two-decimal input precision; the Mega layout rounds line totals to rupiah.
            let items=[{qty:1,name:'HB BUBBLE PINK 40" 1MX100M',price:260000},{qty:6,name:'OPP TAPE 45MMX100Y BENING S',price:9166.67}];
            if(isBeta){
                try{
                    const saved=JSON.parse(localStorage.getItem('posnew_cart_stationary_mega'));
                    if(Array.isArray(saved)&&saved.length&&saved.every(item=>item&&typeof item.name==='string'&&Number.isFinite(Number(item.qty))&&Number.isFinite(Number(item.price))))items=saved;
                }catch(error){ /* Use the reference items when storage is unavailable. */ }
            }
            setRows(items);
        }
        updatePreview();
    }
    function leaveMega(){
        if(!megaSnapshot)return;
        const snapshot=megaSnapshot;megaSnapshot=null;
        $('statName').value=snapshot.name;$('statAddress').value=snapshot.address;$('footerMessage').value=snapshot.footer;
        $('transactionDate').value=snapshot.date;currentReceiptNo=snapshot.receipt;
        applyPaperSize(snapshot.paper || userPaperWidthMm);
        $('inputWidth').value=snapshot.width;$('inputFontSize').value=snapshot.fontSize;
        if($('customReceiptNo'))$('customReceiptNo').value=currentReceiptNo;
        setRows(snapshot.items);
        if($('templateSelect').value==='tpl-mega')$('templateSelect').value='tpl-1';
    }

    function syncFitPaymentControls() {
        if (!isBeta || !$('fitPaymentSelect')) return;
        const type = $('fitPaymentSelect').value;
        const isCash = type === 'Tunai';
        const isCustom = type === 'custom';
        $('fitCashGroup').hidden = !isCash;
        $('fitCashNote').hidden = !isCash;
        $('fitPaymentCustomGroup').hidden = !isCustom;
    }

    function captureCurrentFitState() {
        return {
            storeName: $('fitStoreName').value,
            receiptNo: currentReceiptNo,
            date: $('transactionDate').value,
            customer: $('fitCustomer').value,
            cashier: $('fitCashier').value,
            paymentType: $('fitPaymentSelect').value,
            paymentCustom: $('fitPaymentCustom').value,
            cashReceived: Number($('fitCashReceived').value) || 0,
            footer: $('footerMessage').value,
            whatsapp: $('fitWhatsapp').value,
            website: $('fitWebsite').value,
            items: cartRows()
        };
    }

    function refreshFitMemorySummaries() {
        if (!isBeta) return;
        for (const slot of ['1', '2']) {
            const mem = loadFitMemory(slot);
            const validItems = mem.items.filter(item => Number(item.qty) > 0 && String(item.name || '').trim());
            const total = validItems.reduce((sum, item) => sum + Math.round((Number(item.qty) || 0) * (Number(item.price) || 0)), 0);
            const payLabel = mem.paymentType === 'custom' ? (mem.paymentCustom || 'Lainnya') : mem.paymentType;
            const metaNode = $('fitMemMeta' + slot);
            if (metaNode) metaNode.textContent = `Rp${formatId(total)} · ${payLabel}`;
            const card = $('fitMemory' + slot)?.closest('.fit-mem-card');
            const pill = card?.querySelector('.fit-mem-pill');
            if (pill) pill.textContent = `${validItems.length} item`;
        }
    }

    function applyFitMemory(slot, triggerPreview = true) {
        const key = slot === '2' ? '2' : '1';
        activeFitMemory = key;
        if (isBeta) {
            try { localStorage.setItem('posnew_fit_active_memory', key); } catch (error) {}
        }
        const mem = loadFitMemory(key);
        const radio = $('fitMemory' + key);
        if (radio) radio.checked = true;
        $('fitStoreName').value = mem.storeName;
        $('fitCustomer').value = mem.customer;
        $('fitCashier').value = mem.cashier;
        $('fitPaymentSelect').value = mem.paymentType;
        $('fitPaymentCustom').value = mem.paymentCustom || '';
        $('fitCashReceived').value = mem.cashReceived;
        $('fitWhatsapp').value = mem.whatsapp;
        $('fitWebsite').value = mem.website;
        $('footerMessage').value = mem.footer;
        $('transactionDate').value = mem.date;
        lastFitDateKey = formatDateYymmdd(mem.date);
        currentReceiptNo = mem.receiptNo;
        if ($('customReceiptNo')) $('customReceiptNo').value = currentReceiptNo;
        setRows(mem.items, true);
        syncFitPaymentControls();
        refreshFitMemorySummaries();
        if (triggerPreview) updatePreview();
    }

    function enterFit() {
        if (!isBeta) return;
        if (!fitSnapshot) {
            fitSnapshot = {
                footer: $('footerMessage').value,
                items: cartRows(),
                date: $('transactionDate').value,
                receipt: currentReceiptNo,
                cashier: currentCashier,
                width: $('inputWidth').value,
                fontSize: $('inputFontSize').value,
                marginLeft: $('inputMarginLeft').value,
                padding: $('inputPadding').value,
                paper: paperWidthMm,
                font: $('fontSelect').value
            };
            applyPaperSize(80);
            $('inputMarginLeft').value = 0;
            $('inputWidth').value = 72;
            $('inputPadding').value = 0;
            $('inputFontSize').value = 13;
            $('fontSelect').value = '';
            let startSlot = activeFitMemory;
            try {
                const storedSlot = localStorage.getItem('posnew_fit_active_memory');
                if (storedSlot === '1' || storedSlot === '2') startSlot = storedSlot;
            } catch (error) {}
            applyFitMemory(startSlot, false);
        }
        updatePreview();
    }

    function leaveFit() {
        if (!fitSnapshot) return;
        const snapshot = fitSnapshot;
        fitSnapshot = null;
        $('footerMessage').value = snapshot.footer;
        $('transactionDate').value = snapshot.date;
        currentReceiptNo = snapshot.receipt;
        currentCashier = snapshot.cashier;
        if ($('customReceiptNo')) $('customReceiptNo').value = currentReceiptNo;
        applyPaperSize(snapshot.paper || userPaperWidthMm);
        $('inputMarginLeft').value = snapshot.marginLeft;
        $('inputWidth').value = snapshot.width;
        $('inputPadding').value = snapshot.padding;
        $('inputFontSize').value = snapshot.fontSize;
        if ($('fontSelect')) $('fontSelect').value = snapshot.font;
        setRows(snapshot.items, false);
        if ($('templateSelect').value === 'tpl-fit') $('templateSelect').value = 'tpl-1';
    }

    function refreshFitReceiptNo() {
        const yymmdd = formatDateYymmdd($('transactionDate').value) || '261210';
        const seq = String(Math.floor(1 + Math.random() * 99999)).padStart(5, '0');
        currentReceiptNo = `${yymmdd}|${seq}`;
        if ($('customReceiptNo')) $('customReceiptNo').value = currentReceiptNo;
        updatePreview();
    }

    function refreshFitCashier() {
        const cur = $('fitCashier').value.trim();
        const idx = fitCashiers.indexOf(cur);
        $('fitCashier').value = fitCashiers[(idx + 1) % fitCashiers.length];
        updatePreview();
    }

    function computeFitTotals() {
        const rows = cartRows().filter(row => Number(row.qty) > 0 && row.name.trim());
        const total = rows.reduce((sum, row) => sum + Math.round((Number(row.qty) || 0) * (Number(row.price) || 0)), 0);
        const totalQty = rows.reduce((sum, row) => sum + (Number(row.qty) || 0) * Math.max(1, Number(row.unitQty) || 1), 0);
        return { rows, total, totalQty };
    }

    function renderMega(){
        const rows=cartRows().filter(row=>Number(row.qty)>0&&row.name.trim());
        const total=rows.reduce((sum,row)=>sum+Math.round(Number(row.qty)*Number(row.price)||0),0);
        const dateValue=$('transactionDate').value;
        const date=dateValue?new Date(dateValue):null;
        const dateText=date?`${String(date.getDate()).padStart(2,'0')} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getMonth()]} ${date.getFullYear()}`:'';
        const time=date?`${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`:'';
        const day=date?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()]:'';
        $('megaReceipt').innerHTML=`<div class="mega-header"><div id="megaLogo"></div><h3>${escape($('statName').value||'MEGA PLASTIK')}</h3><div class="mega-address">${escape($('statAddress').value)}</div></div><div>${escape(currentReceiptNo)}</div><div class="mega-line"><span>${dateText}</span><span>${time}</span></div><div class="mega-rule"></div>${rows.map(row=>`<div class="mega-item">${Number(row.qty)===1?`<div class="mega-line"><span class="mega-item-name">${escape(row.name)}</span><span>${formatId(Number(row.price))}</span></div>`:`<div class="mega-item-name">${escape(row.name)}</div><div class="mega-calculation"><span>${escape(row.qty)}X</span><span>${formatId(Number(row.price))} =</span><span>${formatId(Number(row.qty)*Number(row.price))}</span></div>`}</div>`).join('')}<div class="mega-rule"></div><div class="mega-summary"><span>${rows.length} Item</span><div class="mega-totals"><span>JUMLAH :</span><span>${formatId(total)}</span><span>DISC &nbsp; :</span><span>–</span><span>TOTAL &nbsp;:</span><span>${formatId(total)}</span><span>BAYAR &nbsp;:</span><span>${formatId(total)}</span><span>KEMBALI:</span><span>–</span></div></div><div class="mega-footer">${escape($('footerMessage').value)}</div><div class="mega-thanks">TERIMA KASIH</div><div class="mega-stamp">Kasir, ${time}${date?', '+day+', '+dateText:''}</div>`;
        const logo=$('prevLogo');if(logo.getAttribute('src')&&logo.style.display!=='none'){const copy=logo.cloneNode();copy.removeAttribute('id');copy.style.maxWidth='65%';$('megaLogo').append(copy);}
        $('uiGrandTotal').textContent='Rp '+formatId(total);
        $('itemsContainer').querySelectorAll('.item-row').forEach(row=>{row.querySelector('.item-total').value='Rp '+formatId((Number(row.querySelector('.qty').value)||0)*(Number(row.querySelector('.price').value)||0));});
    }

    function renderFit() {
        if (!isBeta || !$('fitReceipt')) return;
        const dateValue = $('transactionDate').value;
        const newDateKey = formatDateYymmdd(dateValue);
        if (newDateKey && lastFitDateKey && newDateKey !== lastFitDateKey) {
            const match = String(currentReceiptNo || '').match(/^\d{6}([|¦])(\d+)$/);
            if (match) {
                currentReceiptNo = `${newDateKey}${match[1]}${match[2]}`;
                if ($('customReceiptNo')) $('customReceiptNo').value = currentReceiptNo;
            }
        }
        if (newDateKey) lastFitDateKey = newDateKey;

        const { rows, total, totalQty } = computeFitTotals();
        const wMm = Math.max(40, Number($('inputWidth').value) || 72);
        const padMm = Math.max(0, Number($('inputPadding').value) || 0);
        const fSize = Math.max(9, Number($('inputFontSize').value) || 13);
        const innerPx = Math.max(100, (wMm - padMm * 2) * (96 / 25.4));
        const charPx = fSize * 0.494;
        const dashCount = Math.max(20, Math.floor(innerPx / charPx));
        const rule = `<div class="fit-rule" aria-hidden="true">${'-'.repeat(dashCount)}</div>`;
        const storeName = $('fitStoreName').value || 'toko fit solution';
        const customer = $('fitCustomer').value || '-';
        const cashier = $('fitCashier').value || 'KASIR-01';
        const whatsapp = $('fitWhatsapp').value;
        const website = $('fitWebsite').value;
        const footer = $('footerMessage').value || 'Terima Kasih';
        const payType = $('fitPaymentSelect').value;
        const isCash = payType === 'Tunai';
        const payLabel = payType === 'custom' ? ($('fitPaymentCustom').value.trim() || 'Pembayaran') : payType;

        let paymentHtml = '';
        if (isCash) {
            const rawCash = $('fitCashReceived').value;
            const cash = rawCash === '' ? total : (Number(rawCash) || 0);
            const change = Math.max(0, cash - total);
            const short = cash < total;
            const note = $('fitCashNote');
            if (note) {
                note.classList.toggle('is-short', short);
                note.firstElementChild.textContent = short ? 'Uang diterima kurang dari total' : 'Kembalian otomatis';
                $('fitChangeReadout').textContent = short ? `-Rp${formatId(total - cash)}` : `Rp${formatId(change)}`;
            }
            paymentHtml = `
                <div class="fit-sum-row"><span class="fit-sum-label">Tunai :</span><span class="fit-sum-val">Rp${formatId(cash)}</span></div>
                <div class="fit-sum-row"><span class="fit-sum-label">Kembali :</span><span class="fit-sum-val">Rp${formatId(change)}</span></div>
            `;
        } else {
            paymentHtml = `<div class="fit-sum-row"><span class="fit-sum-label">${escape(payLabel)} :</span><span class="fit-sum-val">Rp${formatId(total)}</span></div>`;
        }

        const itemsHtml = rows.map(row => {
            const qty = Number(row.qty) || 0;
            const price = Number(row.price) || 0;
            const lineTotal = Math.round(qty * price);
            const unit = (row.unit || 'PCS').trim() || 'PCS';
            const wrapped = wrapFitName(row.name, 22);
            return `
                <div class="fit-item">
                    <div class="fit-item-name">${fitGlyphs(wrapped)}</div>
                    <div class="fit-item-calc">
                        <span>${escape(qty)} ${escape(unit)} x Rp${formatId(price)}</span>
                        <span>Rp${formatId(lineTotal)}</span>
                    </div>
                </div>
            `;
        }).join('');

        $('fitReceipt').innerHTML = `
            <div class="fit-wrap">
                <div class="fit-header">
                    <div class="fit-logo" id="fitLogo"></div>
                    <div class="fit-header-name">${fitGlyphs(storeName)}</div>
                    <div class="fit-header-no">${fitGlyphs(currentReceiptNo)}</div>
                </div>
                ${rule}
                <div class="fit-meta">
                    <div class="fit-kv"><span>Pelanggan</span><span>:</span><span class="fit-kv-val">${escape(customer)}</span></div>
                    <div class="fit-kv"><span>Transaksi</span><span>:</span><span class="fit-kv-val">${escape(formatFitDate(dateValue))}</span></div>
                    <div class="fit-kv"><span>Karyawan</span><span>:</span><span class="fit-kv-val">${escape(cashier)}</span></div>
                </div>
                ${rule}
                <div class="fit-items">${itemsHtml}</div>
                ${rule}
                <div class="fit-block">
                    <div class="fit-sum-row"><span class="fit-sum-label">Jumlah Item :</span><span class="fit-sum-val">${rows.length}</span></div>
                    <div class="fit-sum-row"><span class="fit-sum-label">Jumlah Kuantitas :</span><span class="fit-sum-val">${totalQty}</span></div>
                </div>
                ${rule}
                <div class="fit-block fit-block-airy">
                    <div class="fit-sum-row"><span class="fit-sum-label">Subtotal :</span><span class="fit-sum-val">Rp${formatId(total)}</span></div>
                </div>
                ${rule}
                <div class="fit-block fit-block-airy">
                    <div class="fit-sum-row"><span class="fit-sum-label">Total :</span><span class="fit-sum-val">Rp${formatId(total)}</span></div>
                </div>
                ${rule}
                <div class="fit-block fit-block-airy">
                    <div class="fit-grand">Grand Total : Rp${formatId(total)}</div>
                </div>
                ${rule}
                <div class="fit-block fit-block-airy">${paymentHtml}</div>
                ${rule}
                <div class="fit-block fit-block-airy">
                    <div class="fit-thanks">${escape(footer)}</div>
                </div>
                ${rule}
                <div class="fit-contact">
                    ${whatsapp ? `<div class="fit-kv"><span>Whatsapp</span><span>:</span><span class="fit-kv-val">${escape(whatsapp)}</span></div>` : ''}
                    ${website ? `<div class="fit-kv"><span>Website</span><span>:</span><span class="fit-kv-val">${escape(website)}</span></div>` : ''}
                </div>
            </div>
        `;

        const logo = $('prevLogo');
        if (logo.getAttribute('src') && logo.style.display !== 'none') {
            const copy = logo.cloneNode();
            copy.removeAttribute('id');
            $('fitLogo').append(copy);
        }
        $('uiGrandTotal').textContent = 'Rp ' + formatId(total);
        $('itemsContainer').querySelectorAll('.item-row').forEach(row => {
            row.querySelector('.item-total').value = 'Rp ' + formatId((Number(row.querySelector('.qty').value) || 0) * (Number(row.querySelector('.price').value) || 0));
        });
    }

    function sync(){
        if(!ready)return;
        const tpl = $('templateSelect').value;
        const isMega = tpl === 'tpl-mega';
        const isFit = isBeta && tpl === 'tpl-fit';
        document.querySelectorAll('[data-lucide]').forEach(node=>{node.outerHTML=icon(node.dataset.lucide);});
        document.querySelectorAll('.tab-btn').forEach(button=>{const active=!isFit&&button.dataset.category===currentTab;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
        const option=$('templateSelect').querySelector('[value="tpl-mega"]');option.hidden=currentTab!=='stationary';option.disabled=currentTab!=='stationary';
        $('megaFeature').hidden=currentTab!=='stationary'||isFit;$('megaFeature').setAttribute('aria-pressed',String(isMega));
        if (isBeta) {
            $('fitFeature').setAttribute('aria-pressed', String(isFit));
            $('fitSidebarShortcut').classList.toggle('active', isFit);
            $('fitSidebarShortcut').setAttribute('aria-pressed', String(isFit));
            $('fitPanel').hidden = !isFit;
            document.querySelector('.editor-panel').classList.toggle('is-fit-mode', isFit);
            $('itemsContainer').classList.toggle('is-fit-mode', isFit);
            if (isFit) syncFitPaymentControls();
        }
        $('categoryBreadcrumb').textContent = isFit ? 'Toko Fit Solution (80 mm)' : names[currentTab];
        syncPaperUi();
        $('emptyCart').hidden=!!$('itemsContainer').children.length;
        $('itemsContainer').querySelectorAll('.item-row').forEach((row,index)=>{
            if (isFit) ensureFitMeta(row);
            for(const [cls,label] of [['name','Nama barang'],['qty','Jumlah'],['price','Harga satuan'],['item-total','Total barang']])row.querySelector('.'+cls).setAttribute('aria-label',label+' '+(index+1));
            const remove=row.querySelector('button');remove.innerHTML=icon('trash');remove.setAttribute('aria-label','Hapus barang '+(index+1));remove.title='Hapus barang';
        });
        if(isMega)renderMega();
        if(isFit)renderFit();
    }
    buildLayout();
    // Refresh uploaded logo for special receipts after the existing FileReader completes.
    new MutationObserver(()=>{
        if(!ready)return;
        if($('templateSelect').value==='tpl-mega')renderMega();
        if($('templateSelect').value==='tpl-fit')renderFit();
    }).observe($('prevLogo'),{attributes:true,attributeFilter:['src','style']});
    window.addEventListener('load',()=>{
        if (isBeta && userPaperWidthMm === 80) {
            applyPaperSize(80, { adjustSlider: true, persist: false });
            updatePreview();
        }
        sync();
    });
    return {
        sync,
        enterMega,
        leaveMega,
        isMega:()=>!!megaSnapshot,
        enterFit,
        leaveFit,
        isFit:()=>!!fitSnapshot,
        refreshFitReceiptNo,
        refreshFitCashier,
        applyFitMemory,
        applyPaperSize
    };
})();
