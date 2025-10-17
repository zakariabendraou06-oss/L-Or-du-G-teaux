// script.js — Langue, panier (localStorage), upload images locales, navigation douce

(function(){
  // Language buttons
  const btnFRs = document.querySelectorAll('#btn-fr');
  const btnARs = document.querySelectorAll('#btn-ar');
  const doc = document.documentElement;

  function setLang(lang){
    if(lang === 'ar'){ 
      doc.lang='ar'; 
      doc.dir='rtl'; 
    } else { 
      doc.lang='fr'; 
      doc.dir='ltr'; 
    }
    document.querySelectorAll('[data-fr]').forEach(el=>{
      el.textContent = (lang==='ar') ? el.getAttribute('data-ar') : el.getAttribute('data-fr');
    });
    localStorage.setItem('ldg_lang', lang);
    updateWhatsAppLink(lang);
  }
  
  // attach event listeners (buttons may exist on multiple pages)
  btnFRs.forEach(b => b.addEventListener('click', ()=> setLang('fr')));
  btnARs.forEach(b => b.addEventListener('click', ()=> setLang('ar')));
  setLang(localStorage.getItem('ldg_lang') || 'fr');

  function updateWhatsAppLink(lang){
    const wa = document.getElementById('whatsapp-link');
    const msg = (lang==='ar') ? "السلام عليكم، أريد طلباً من L'Or du Gâteaux" : "Bonjour, je souhaite commander chez L'Or du Gâteaux";
    if(wa) wa.href = "https://wa.me/212600000000?text=" + encodeURIComponent(msg);
  }

  // CART using localStorage
  const CART_KEY = 'ldg_cart';
  
  function loadCart(){ 
    const raw = localStorage.getItem(CART_KEY); 
    return raw ? JSON.parse(raw) : []; 
  }
  
  function saveCart(c){ 
    localStorage.setItem(CART_KEY, JSON.stringify(c)); 
    updateCartCount(); 
  }

  function updateCartCount(){
    const cart = loadCart();
    const count = cart.reduce((s,it)=> s + it.qty, 0);
    document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
  }

  function addToCart(item){
    const cart = loadCart();
    const found = cart.find(i=> i.id === item.id);
    if(found) found.qty += item.qty;
    else cart.push(item);
    saveCart(cart);
  }
  
  function removeFromCart(id){ 
    let cart = loadCart(); 
    cart = cart.filter(i=> i.id !== id); 
    saveCart(cart); 
  }
  
  function changeQty(id, delta){ 
    const cart = loadCart(); 
    const it = cart.find(i=> i.id === id); 
    if(!it) return; 
    it.qty += delta; 
    if(it.qty<=0) removeFromCart(id); 
    else saveCart(cart); 
  }

  // Add to cart buttons
  document.addEventListener('click', (e)=>{
    if(e.target.matches('.add-cart')){
      const pid = e.target.getAttribute('data-id');
      const productEl = document.querySelector(`.product[data-id="${pid}"]`);
      if(!productEl) return;
      const id = pid;
      const nameFr = productEl.getAttribute('data-name-fr') || productEl.querySelector('h3')?.textContent || 'Produit';
      const nameAr = productEl.getAttribute('data-name-ar') || nameFr;
      const price = parseFloat(productEl.getAttribute('data-price') || '0');
      addToCart({id, nameFr, nameAr, price, qty: 1});
      alert((doc.lang==='ar') ? 'تمت الإضافة إلى السلة' : 'Ajouté au panier');
    }
    if(e.target.matches('.remove-item')){
      const id = e.target.getAttribute('data-id'); 
      removeFromCart(id); 
      renderCart();
    }
    if(e.target.matches('.qty-increase')){ 
      changeQty(e.target.getAttribute('data-id'), 1); 
      renderCart(); 
    }
    if(e.target.matches('.qty-decrease')){ 
      changeQty(e.target.getAttribute('data-id'), -1); 
      renderCart(); 
    }
  });

  // Render cart page
  function renderCart(){
    const container = document.getElementById('cart-contents');
    const summary = document.getElementById('cart-summary');
    const empty = document.getElementById('empty-note');
    const totalEl = document.getElementById('cart-total');
    if(!container) return;
    const cart = loadCart();
    container.innerHTML = '';
    if(cart.length === 0){
      summary.style.display = 'none';
      empty.style.display = 'block';
      updateCartCount();
      return;
    }
    empty.style.display = 'none';
    summary.style.display = 'flex';
    let total = 0;
    cart.forEach(it=>{
      total += it.price * it.qty;
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
          <div>
            <strong>${(doc.lang==='ar')? it.nameAr : it.nameFr}</strong>
            <div style="margin-top:4px; color:#666;">${it.price} DH x ${it.qty} = ${it.price*it.qty} DH</div>
          </div>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button class="qty-decrease" data-id="${it.id}">-</button>
            <button class="qty-increase" data-id="${it.id}">+</button>
            <button class="remove-item" data-id="${it.id}">Suppr</button>
          </div>
        </div>
      `;
      container.appendChild(div);
    });
    totalEl.textContent = total;
    updateCartCount();
  }

  // Checkout and clear
  document.addEventListener('click', function(e){
    if(e.target && e.target.id === 'clear-cart'){
      if(confirm((doc.lang==='ar')? 'هل تريد إفراغ السلة؟' : 'Vider le panier ?')){ 
        saveCart([]); 
        renderCart(); 
      }
    }
    if(e.target && e.target.id === 'checkout'){
      const cart = loadCart();
      if(cart.length === 0){ 
        alert((doc.lang==='ar')? 'السلة فارغة' : 'Le panier est vide'); 
        return; 
      }
      let msg = (doc.lang==='ar')? "السلام عليكم، أريد الطلب:\n" : "Bonjour, je souhaite commander:\n";
      cart.forEach(it=>{ 
        const name = (doc.lang==='ar')? it.nameAr : it.nameFr; 
        msg += `- ${name} x${it.qty} = ${it.price*it.qty} DH\n`; 
      });
      const total = cart.reduce((s,i)=> s + i.price*i.qty, 0);
      msg += (doc.lang==='ar')? `المجموع: ${total} DH` : `Total: ${total} DH`;
      const waNumber = '212676815784'; // *REMPLACE PAR TON VRAI NUMÉRO*
      const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
      window.open(url,'_blank');
    }
  });

  // Init on load
  document.addEventListener('DOMContentLoaded', function(){
    updateCartCount();
    if(document.getElementById('cart-contents')) renderCart();

    // clickable placeholders to add local image (owner convenience)
    ['hero-photo','p1-photo','p2-photo','p3-photo'].forEach(id=>{
      const el = document.getElementById(id); 
      if(!el) return;
      el.style.cursor = 'pointer';
      el.title = (doc.lang==='ar') ? 'اضغط لإضافة صورة' : 'Cliquez pour ajouter une photo';
      el.addEventListener('click', ()=>{
        const inp = document.createElement('input'); 
        inp.type='file'; 
        inp.accept='image/*';
        inp.onchange = e=>{
          const f = e.target.files[0]; 
          if(!f) return;
          const url = URL.createObjectURL(f);
          el.style.backgroundImage = `url(${url})`; 
          el.style.backgroundSize='cover'; 
          el.style.backgroundPosition='center';
          el.textContent='';
        };
        inp.click();
      });
    });

    // Smooth anchors
    document.querySelectorAll('a[href^="#"]').forEach(a=>{
      a.addEventListener('click', function(e){
        const href = this.getAttribute('href');
        if(href.startsWith('#')){ 
          e.preventDefault(); 
          const target = document.querySelector(href);
          if(target) {
            target.scrollIntoView({behavior:'smooth'});
          }
        }
      });
    });
  });

})();