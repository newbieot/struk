/* Shared presentation layer for the classic and beta receipt engines. */
function safeReceiptText(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const studio = (() => {
    const $ = id => document.getElementById(id);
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
        'user-switch': '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 8h6l-2-2M22 12h-6l2 2"/>'
    };
    const icon = name => `<svg class="app-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.receipt}</svg>`;
    const names = {restaurant:'Restaurant',stationary:'Stationary',apotek:'Apotek',singtrade:'SingTrade / Hotel',sembako:'Grosir / Sembako'};
    const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const el = (tag, cls, html) => { const node=document.createElement(tag); node.className=cls; if(html) node.innerHTML=html; return node; };
    const heading = (number,title,description) => el('div','section-heading',`<span class="section-number">${number}</span><div><h2>${title}</h2><p>${description}</p></div>`);
    let megaSnapshot = null;
    let ready = false;
    const megaFooter = 'NB: Barang yg sudah dibeli tidak dapat\n    ditukar/dikembalikan.\n    Mohon periksa kembali barang anda\n    sebelum meninggalkan counter kami.';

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
        sidebar.insertAdjacentHTML('beforeend',`<div class="sidebar-note">${icon('leaf')}<strong>Detail kecil, kesan baik.</strong>Struk yang rapi untuk setiap transaksi Anda.</div><div class="sidebar-bottom">STRUK STUDIO &nbsp; / &nbsp; ${$('fontSelect')?'BETA':'THERMAL'}</div>`);
        const main=el('main','app-main');
        main.innerHTML=`<header class="app-topbar no-print"><div class="breadcrumbs">Ruang kerja <span>/</span> <b id="categoryBreadcrumb"></b></div><span class="local-badge"><span class="status-dot"></span>Pratinjau langsung</span></header><div class="page-heading no-print"><div><div class="eyebrow">SEDERHANA. RAPI. SIAP CETAK.</div><h1>Buat struk, tanpa ribet.</h1><p>Atur detail transaksi. Lihat hasilnya. Tinggal cetak.</p></div><span class="heading-tag">${icon('receipt')}Kertas thermal 58 mm</span><a class="mobile-preview-link" href="#print-panel">Lihat pratinjau ↗</a></div>`;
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
        const megaButton=el('button','mega-feature');megaButton.id='megaFeature';megaButton.type='button';megaButton.hidden=true;
        megaButton.innerHTML='<span class="mini-receipt" aria-hidden="true"></span><span><strong>MEGA PLASTIK</strong><small>Desain thermal sesuai struk referensi</small></span><span class="new-badge">BARU ↗</span>';
        megaButton.addEventListener('click',()=>{$('templateSelect').value='tpl-mega';handleTemplateChange();});
        templateCard.append(megaButton);

        const businessCard=el('section','editor-card');
        editor.append(businessCard);
        businessCard.append(heading('02','Detail bisnis & transaksi','Informasi yang akan tampil pada struk.'));
        editor.querySelectorAll('.category-fields').forEach(group=>businessCard.append(group));
        const dateGroup=$('transactionDate').closest('.form-group');businessCard.append(dateGroup);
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
        const printBottom=el('div','preview-bottom no-print','<div class="print-details"><span>Format kertas</span><strong>Thermal · 58 mm</strong></div>');
        printButton.innerHTML=`${icon('print')}Cetak struk <span class="print-key">Ctrl / ⌘ + P</span>`;printBottom.append(printButton);printBottom.append(el('p','','Pastikan ukuran kertas printer sudah sesuai.'));preview.append(printBottom);
        main.append(el('footer','app-footer no-print',`<span>Dibuat untuk transaksi yang lebih rapi.</span><span><a href="/old/">Versi lama ↗</a> &nbsp; · &nbsp; <a href="${$('fontSelect')?'index.html':'beta.html'}">${$('fontSelect')?'Versi utama':'Versi beta'} ↗</a></span>`));

        // Addresses support real line breaks instead of single-line input normalization.
        for(const id of ['restoAddress','statAddress','apotekAddress','singAddress','sembakoAddress']){
            const input=$(id);if(!input)continue;
            const area=document.createElement('textarea');area.id=id;area.value=input.getAttribute('value')||input.value;area.setAttribute('oninput','updatePreview()');input.replaceWith(area);
        }
        const labels={templateSelect:'Desain struk',fontSelect:'Jenis huruf',transactionDate:'Tanggal & waktu',logoInput:'Logo bisnis (opsional)',footerMessage:'Pesan di bawah struk',restoName:'Nama restaurant',statName:'Nama toko',apotekName:'Nama apotek',singName:'Nama bisnis',sembakoName:'Nama toko',restoAddress:'Alamat & kontak',statAddress:'Alamat & kontak',singAddress:'Alamat & detail',sembakoAddress:'Alamat & kontak',inputMarginLeft:'Margin kiri',inputWidth:'Lebar konten',inputPadding:'Jarak teks ke tepi',inputFontSize:'Ukuran huruf'};
        Object.entries(labels).forEach(([id,text])=>{const input=$(id);if(!input)return;const label=input.parentElement.querySelector('label');if(label){const value=label.querySelector('.slider-val');label.textContent=text+' ';if(value)label.append(value);label.htmlFor=id;}});
        editor.querySelectorAll('input[id],textarea[id],select[id]').forEach(input=>{const label=input.parentElement.querySelector('label');if(label&&!label.htmlFor)label.htmlFor=input.id;});
        ready=true;
    }

    function cartRows(){return [...$('itemsContainer').querySelectorAll('.item-row')].map(row=>({qty:row.querySelector('.qty').value,name:row.querySelector('.name').value,price:row.querySelector('.price').value}));}
    function setRows(items){
        const container=$('itemsContainer');container.replaceChildren();
        items.forEach(item=>{
            const row=el('div','item-row');
            for(const [cls,type] of [['qty','number'],['name','text'],['price','number'],['item-total','text']]){
                const input=document.createElement('input');input.type=type;input.className=cls;
                if(cls==='item-total')input.readOnly=true;else{input.value=item[cls];input.addEventListener('input',()=>updatePreview());}
                if(cls==='qty')input.min='1';if(cls==='price')input.step='any';row.append(input);
            }
            const remove=el('button','btn btn-danger',icon('trash'));remove.type='button';remove.addEventListener('click',()=>removeItem(remove));row.append(remove);container.append(row);
        });
    }

    function enterMega(){
        if(!megaSnapshot){
            megaSnapshot={name:$('statName').value,address:$('statAddress').value,footer:$('footerMessage').value,items:cartRows(),date:$('transactionDate').value,receipt:currentReceiptNo,width:$('inputWidth').value,fontSize:$('inputFontSize').value};
            $('statName').value='MEGA PLASTIK';
            $('statAddress').value='Ruko Mega Legenda 2 Blk B3 No. 2\nBatam Centre-0856 6809 9816\nWebsite : www.megapek.com';
            $('footerMessage').value=megaFooter;
            $('transactionDate').value='2026-05-04T11:47';
            $('inputWidth').value=58;
            $('inputFontSize').value=9;
            currentReceiptNo='01000191/MM/MP/05/2026';
            if($('customReceiptNo'))$('customReceiptNo').value=currentReceiptNo;
            // The reference shows rounded rupiah: 9.167 per unit and 55.000 for six.
            // Keep two-decimal input precision; the Mega layout rounds line totals to rupiah.
            let items=[{qty:1,name:'HB BUBBLE PINK 40" 1MX100M',price:260000},{qty:6,name:'OPP TAPE 45MMX100Y BENING S',price:9166.67}];
            if($('fontSelect')){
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
        $('inputWidth').value=snapshot.width;$('inputFontSize').value=snapshot.fontSize;
        if($('customReceiptNo'))$('customReceiptNo').value=currentReceiptNo;
        setRows(snapshot.items);
        if($('templateSelect').value==='tpl-mega')$('templateSelect').value='tpl-1';
    }
    function renderMega(){
        const number=value=>new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(value);
        const rows=cartRows().filter(row=>Number(row.qty)>0&&row.name.trim());
        const total=rows.reduce((sum,row)=>sum+Math.round(Number(row.qty)*Number(row.price)||0),0);
        const dateValue=$('transactionDate').value;
        const date=dateValue?new Date(dateValue):null;
        const dateText=date?`${String(date.getDate()).padStart(2,'0')} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getMonth()]} ${date.getFullYear()}`:'';
        const time=date?`${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`:'';
        const day=date?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()]:'';
        $('megaReceipt').innerHTML=`<div class="mega-header"><div id="megaLogo"></div><h3>${escape($('statName').value||'MEGA PLASTIK')}</h3><div class="mega-address">${escape($('statAddress').value)}</div></div><div>${escape(currentReceiptNo)}</div><div class="mega-line"><span>${dateText}</span><span>${time}</span></div><div class="mega-rule"></div>${rows.map(row=>`<div class="mega-item">${Number(row.qty)===1?`<div class="mega-line"><span class="mega-item-name">${escape(row.name)}</span><span>${number(Number(row.price))}</span></div>`:`<div class="mega-item-name">${escape(row.name)}</div><div class="mega-calculation"><span>${escape(row.qty)}X</span><span>${number(Number(row.price))} =</span><span>${number(Number(row.qty)*Number(row.price))}</span></div>`}</div>`).join('')}<div class="mega-rule"></div><div class="mega-summary"><span>${rows.length} Item</span><div class="mega-totals"><span>JUMLAH :</span><span>${number(total)}</span><span>DISC &nbsp; :</span><span>–</span><span>TOTAL &nbsp;:</span><span>${number(total)}</span><span>BAYAR &nbsp;:</span><span>${number(total)}</span><span>KEMBALI:</span><span>–</span></div></div><div class="mega-footer">${escape($('footerMessage').value)}</div><div class="mega-thanks">TERIMA KASIH</div><div class="mega-stamp">Kasir, ${time}${date?', '+day+', '+dateText:''}</div>`;
        const logo=$('prevLogo');if(logo.getAttribute('src')&&logo.style.display!=='none'){const copy=logo.cloneNode();copy.removeAttribute('id');copy.style.maxWidth='65%';$('megaLogo').append(copy);}
        $('uiGrandTotal').textContent='Rp '+number(total);
        $('itemsContainer').querySelectorAll('.item-row').forEach(row=>{row.querySelector('.item-total').value='Rp '+number((Number(row.querySelector('.qty').value)||0)*(Number(row.querySelector('.price').value)||0));});
    }
    function sync(){
        if(!ready)return;
        const isMega=$('templateSelect').value==='tpl-mega';
        document.querySelectorAll('[data-lucide]').forEach(node=>{node.outerHTML=icon(node.dataset.lucide);});
        document.querySelectorAll('.tab-btn').forEach(button=>{const active=button.dataset.category===currentTab;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
        const option=$('templateSelect').querySelector('[value="tpl-mega"]');option.hidden=currentTab!=='stationary';option.disabled=currentTab!=='stationary';
        $('megaFeature').hidden=currentTab!=='stationary';$('megaFeature').setAttribute('aria-pressed',String(isMega));
        $('categoryBreadcrumb').textContent=names[currentTab];
        $('paperCaption').textContent=$('inputWidth').value+' mm · '+(isMega?'Mega Plastik':'Ukuran konten');
        $('emptyCart').hidden=!!$('itemsContainer').children.length;
        $('itemsContainer').querySelectorAll('.item-row').forEach((row,index)=>{
            for(const [cls,label] of [['name','Nama barang'],['qty','Jumlah'],['price','Harga satuan'],['item-total','Total barang']])row.querySelector('.'+cls).setAttribute('aria-label',label+' '+(index+1));
            const remove=row.querySelector('button');remove.innerHTML=icon('trash');remove.setAttribute('aria-label','Hapus barang '+(index+1));remove.title='Hapus barang';
        });
        if(isMega)renderMega();
    }
    buildLayout();
    // Refresh uploaded logo for the special receipt after the existing FileReader completes.
    new MutationObserver(()=>{if(ready&&$('templateSelect').value==='tpl-mega')renderMega();}).observe($('prevLogo'),{attributes:true,attributeFilter:['src','style']});
    window.addEventListener('load',sync);
    return {sync,enterMega,leaveMega,isMega:()=>!!megaSnapshot};
})();
