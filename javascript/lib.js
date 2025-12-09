// Base de Datos
const rawData = [
    {id:1, name: "El Hobbit", price: 320.00, category: "cafe", img: src="../libros-img/elhobit.jpg",genero:"Fantasía",ranked:"4.5"
        ,description:"El Hobbit es una novela de fantasía escrita por J.R.R. Tolkien y publicada en 1937. Sirve como precuela de su épica obra, El Señor de los Anillos."},
    {id:2, name: "El Principito", price: 300.00, category: "cafe", img: src= "../libros-img/elprincipito.jpg",genero:"Fábula Filosófica",ranked:"4.5"
        ,description:"El Principito es la obra más famosa del escritor y aviador francés Antoine de Saint-Exupéry. Aunque a menudo se clasifica como literatura infantil."},
    {id:3, name: "El Diario de Ana Frank", price: 400.00, category: "accesorios", img: src= "../libros-img/diariodeanafrank.jpg",genero:"Autobiografía",ranked:"4.5"
        ,description:"Una joven judía alemana que se escondió con su familia en Ámsterdam durante la ocupación nazi en la Segunda Guerra Mundial. "},
    {id:4, name: "Hamlet", price: 400.00, category: "dulce", img:src= "../libros-img/hamlet.jpg",genero:"Tragedia / Drama",ranked:"4.5"
        ,description:"Una de las tragedias más famosas y complejas de William Shakespeare, escrita alrededor del año 1600. Es una obra fundamental ...."},
    {id:5, name: "El Codigo de Da Vinci", price: 350.00, category: "cafe", img:src= "../libros-img/codigodavinci.jpg",genero:"Thriller de Misterio",ranked:"4.5"
        ,description:"Es la segunda novela de la serie de thrillers de misterio de Dan Brown, protagonizada por el experto en simbología de Harvard, Robert Langdon"},
    {id:6, name: "100 Años de Soledad", price: 300.00, category: "accesorios", img:src= "../libros-img/100añosdesoledad.jpg",genero:"Novela",ranked:"4.5"
        ,description:"La obra cumbre del escritor colombiano Gabriel García Márquez, figura central del Boom latinoamericano y ganador del Premio Nobel"}
];
const cart = new Map();

const wishlist = new Set();

const createNotifier = () => {
    const toastEl = document.getElementById("toast");
    let timeoutId;

    return (message) => {
        toastEl.textContent = message;
        toastEl.classList.add('toast--visible');

        if(timeoutId) clearTimeout(timeoutId);

        timeoutId = setTimeout(() =>{
            toastEl.classList.remove('toast--visible');
        },3000);
    };
};

/*Notificaciones en pantalla*/

const  notify = createNotifier();//Instancia del closure


// Funcion logica Buscador

const handleSearch = (allProducts) => {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm.length > 0){
        document.querySelectorAll('.filter-btn').forEach( b => b.classList.remove('filter-btn--active'));

        document.querySelector('[data-cat="all"]').classList.add('filter-btn--active');
    }else{
        document.querySelector('[data-cat="all"]').classList.add('filter-btn--active');
    }
    const filtered = allProducts.filter(p =>
    p.name.toLowerCase().includes(searchTerm)
    );
    renderCatalog(filtered);
} ;
// Termina Buscador


const fetchProducts = () => {
    return new Promise((resolve, reject) =>{
        setTimeout(()=>{
            //Simulamos Exito
            resolve(rawData);
            //Si quisieramos simular error: reject("Error de servidor")
        },1500);
    });
};

//Funcion Principal de inicializacion
async function initApp() {
    try {
        //Tema 3: Async /Await
        const products = await fetchProducts();

        //Ocultar Loader
        document.getElementById('loader').classList.add('hidden');
        document.getElementById('catalogo').classList.remove('hidden');

        //Render inicial
        renderCatalog(products);
        setupFilters(products);

        //botón de finalizar compra
        document.getElementById('btn-checkout').addEventListener('click', checkout);

    //     Listener para la busqueda
        const searchInput = document.getElementById('search-input');
        searchInput.addEventListener('input',() => handleSearch(products));

    } catch (error) {
        console.error("Error cargando productos:",error);
        document.getElementById('loader').textContent = "Error cargando el catálogo.";
    }
}

const renderCatalog = (productsList) => {
    const container = document.getElementById('catalogo');

//     Tema 3: Uso de .map() para generar un array de strings HTML
//     Tema 2: Template Literals (``) para interpola variables
    const cardsHtml = productsList.map(product => {
        const isFav = wishlist.has(product.id); //Tema 2: Set.has()
        return `
        <article class="producto">
<!--        codigo para crear los elementos de cada producto libro-->
<button class="producto__fav-btn ${isFav ? 'producto__fav-btn--active': ''}"
onclick="toggleWishlist(${product.id})">
<i class="fas fa-heart"></i>
</button>
<img src="${product.img}" alt="${product.name}" class="producto__imagen">
<div class="producto__contenido">
<div class="producto-fl">
<span class="producto-genero">${product.genero}</span>
<i class="fa-solid fa-star" id="star"></i>
<span class="producto-ranked">${product.ranked}</span></div>
<h3 class="producto__titulo">${product.name}</h3>
<div class="descripcion">
<span class="producto__descripcion">${product.description}</span>
</div>
<div class="producto__precio">$${product.price.toFixed(2)}</div>
<button class="producto__btn" onclick="addToCart(${product.id})">
Añadir al carrito
</div>
</article>
`;
    }) .join (''); //Unimos el array en un solo string
    container.innerHTML = cardsHtml;
};

const setupFilters = (allProducts) => {
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn =>{
        btn.addEventListener('click', (e) => {
            buttons.forEach(b=> b.classList.remove('filter-btn--active'));
            e.target.classList.add('filter-btn--active');
            const category = e.target.dataset.cat;
            const filtered = category === 'all'
                ? allProducts
                : allProducts.filter(p => p.category === category);
            renderCatalog(filtered);
        });
    });
};

/*Logica dek Carrito (USO de MAP)*/

const addToCart = (id) => {
    ///Tema 2: MAp .get() y Map.set()
    if(cart.has(id)){
        cart.set(id,cart.get(id) +1);
    } else {
        cart.set(id,1);
    }
    updateCartUI();
    notify("Producto añadido al carrito");
};
const removeFromCart = (id) => {
    cart.delete(id); // Tema 2: Map.delete()
    updateCartUI();
};

//Funcion para finalizar compra
const checkout = () => {
    if (cart.size === 0) {
        notify("¡ Tu carrito está vacio!");
        return;
    }
    //Simulacion de proceso de compra
    notify("¡Gracias por tu pedido! La compra ha sido finalizada con éxito.");

    //Vaciar el carrito (Tema 2: Map.clear())
    cart.clear();

    //Actualizar la interfaz (carrito vacío y cerar modal)
    updateCartUI();
    toggleCart();
};

const updateCartUI = () => {
    const container = document.getElementById('cart-items-container');
    const badge = document.getElementById('badge-cart');
    const totalEl= document.getElementById('cart-total-price');

    //Calcular cantidad total de items (Tema 2: Iteración sobre Map)

    let totalItems = 0;
    let totalPrice = 0;

    if(cart.size === 0){
        container.innerHTML = '<p style="color:#888; text-align: center; margin-top: 50px;"> El carrito está vacio </p>'
        badge.classList.add('hidden');
    } else {
        let html = '';
        for (const [id, qty] of cart){
            //     Tema 3: find() para buscar el objeto completo en el array original
            const product = rawData.find(p => p.id === id);
            totalItems += qty;
            totalPrice += (product.price * qty);
            html += `
            <div class="cart-item">
            <div>
            <strong>${product.name}</strong><br>
            <small>${qty} x $${product.price.toFixed(2)}</small>
            </div>
            <div style="display:flex;align-items: center;gap:10px;">
            <span style="font-weight: bold;">$${(product.price * qty).toFixed(2)}</span>
            <button onclick="removeFromCart(${id})" style="color:red; border: none; background: none;cursor: pointer;">
            <i class="fas fa-trash"></i>
            </button>
            </div>
            </div>
`;
        }
        container.innerHTML = html;
        badge.textContent = totalItems;
        badge.classList.remove('hidden');
    }
    totalEl.textContent = '$' + totalPrice.toFixed(2);
};

/*Logica de Favoritos (Uso de SET)*/

const toggleWishlist = (id) => {
    if (wishlist.has(id)) {
        wishlist.delete(id);
        notify("Eliminado de Favoritos");
    } else {
        wishlist.add(id);
        notify("Añadido a Favoritos");
    }

    // Actualizar UI Badge
    const badge = document.getElementById('badge-fav');
    badge.textContent = wishlist.size;
    if (wishlist.size > 0) badge.classList.remove('hidden');
    else badge.classList.add('hidden');

    const activeBtn = document.querySelector('.filter-btn--active');
    const category = activeBtn.dataset.cat;
    const filtered = category === 'all' ? rawData : rawData.filter(p => p.category === category);
    renderCatalog(filtered);
};
// UI Helpers
const toggleCart = () => {
    document.getElementById('cart-modal').classList.toggle('cart-modal--open');
};
document.getElementById('btn-cart').addEventListener('click', toggleCart);

initApp();
