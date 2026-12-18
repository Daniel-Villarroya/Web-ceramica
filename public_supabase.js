console.log("Executing Mohan Ceramics Public...");

/* ============================================================================
   Requiere que supabase.js defina el cliente:  const db = supabase.createClient(URL, ANON_KEY)
   ============================================================================ */
if (typeof db === "undefined") {
    console.error("Falta el cliente `db`. Comprueba que supabase.js crea el cliente de Supabase.");
}

const btnExplore = document.getElementById("explore_button");
const elementToScroll = document.getElementById("product_grid");
const btnHome = document.getElementById("home_button");

// Enlace de WhatsApp para contactar sobre las piezas
const WHATSAPP_URL = "https://wa.me/34679793227";

// Abre el chat con un saludo y el nombre de la pieza ya escritos (el cliente solo pulsa enviar:
// WhatsApp no permite enviarlo automáticamente). En español o en inglés según su navegador.
function whatsappLink(prod) {
    const spanish = /^(es|ca|gl|eu)\b/i.test(navigator.language || "");
    const text = spanish
        ? `¡Hola! Me interesa esta pieza de Mohan Ceramics: "${prod.name}". ¿Me podrías dar más información?`
        : `Hello! I'm interested in this piece from Mohan Ceramics: "${prod.name}". Could you give me more information?`;
    return WHATSAPP_URL + "?text=" + encodeURIComponent(text);
}

// Correo alternativo, por si WhatsApp no funciona
const CONTACT_EMAIL = "dianadjmohan@gmail.com";

let currentUser = null;
let currentProfile = null;

const PLACEHOLDER_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">' +
    '<rect width="400" height="500" fill="#d9cab7"/>' +
    '<path d="M160 120h80l-10 40c40 30 55 80 40 140-10 40-30 70-70 70s-60-30-70-70c-15-60 0-110 40-140z" fill="#b89f84"/>' +
    '</svg>'
);

function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ============================================================================
   AUTENTICACIÓN
   ============================================================================ */
function createAuthModal() {
    const modal = document.createElement("div");
    modal.id = "auth_modal";
    modal.style.cssText = `
        display: none; position: fixed; inset: 0; z-index: 1000;
        background: rgba(12, 36, 61, 0.75); backdrop-filter: blur(4px);
        justify-content: center; align-items: center;
        font-family: system-ui, -apple-system, sans-serif;
    `;

    const inputStyle = "padding: 10px 12px; border: 1px solid #C5D3DB; border-radius: 10px; font-size: 16px;";
    const labelStyle = "font-size: 0.85rem; font-weight: 600; color: #0C243D;";

    modal.innerHTML = `
        <div style="background: white; padding: 28px; border-radius: 18px; width: 90%; max-width: 380px; position: relative; box-shadow: 0 10px 30px rgba(0,0,0,0.25);">
            <button id="close_auth_modal" type="button" aria-label="Cerrar" style="position: absolute; top: 14px; right: 16px; background: none; border: none; font-size: 22px; cursor: pointer; color: #6B7A87;">×</button>
            <h3 id="auth_modal_title" style="color: #0C243D; margin-bottom: 6px; font-size: 1.35rem;">Iniciar Sesión</h3>
            <p id="auth_modal_sub" style="color: #6B7A87; font-size: 0.9rem; margin-bottom: 18px;">Accede a tu cuenta de Mohan Ceramics.</p>
            <form id="auth_form" style="display: flex; flex-direction: column; gap: 12px;">
                <div id="auth_name_group" style="display: none; flex-direction: column; gap: 4px;">
                    <label for="auth_username" style="${labelStyle}">Nombre de usuario</label>
                    <input id="auth_username" type="text" placeholder="Ej. Ana García" style="${inputStyle}">
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px;">
                    <label for="auth_email" style="${labelStyle}">Correo electrónico</label>
                    <input id="auth_email" type="email" required autocomplete="email" placeholder="tu@email.com" style="${inputStyle}">
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px;">
                    <label for="auth_password" style="${labelStyle}">Contraseña</label>
                    <input id="auth_password" type="password" required minlength="6" autocomplete="current-password" placeholder="Mínimo 6 caracteres" style="${inputStyle}">
                </div>
                <p id="auth_error" role="alert" style="color: #D8453B; font-size: 0.85rem; min-height: 1.1em;"></p>
                <p id="auth_info" style="color: #1E7B4B; font-size: 0.85rem;"></p>
                <button id="auth_submit_btn" type="submit" style="padding: 12px; background: #0B76C2; color: white; border: none; border-radius: 12px; font-weight: bold; font-size: 1rem; cursor: pointer;">Entrar</button>
            </form>
            <p style="margin-top: 16px; text-align: center; font-size: 0.88rem; color: #5B7284;">
                <span id="auth_switch_text">¿No tienes cuenta?</span>
                <button id="auth_switch_btn" type="button" style="background: none; border: none; color: #0B76C2; font-weight: bold; cursor: pointer; text-decoration: underline;">Regístrate</button>
            </p>
        </div>
    `;
    document.body.appendChild(modal);

    let isRegisterMode = false;
    const $ = (id) => modal.querySelector("#" + id);
    const errorEl = $("auth_error");
    const infoEl = $("auth_info");
    const submitBtn = $("auth_submit_btn");

    function setMode(register) {
        isRegisterMode = register;
        errorEl.textContent = "";
        $("auth_modal_title").textContent = register ? "Crear Cuenta" : "Iniciar Sesión";
        $("auth_name_group").style.display = register ? "flex" : "none";
        $("auth_username").required = register;
        $("auth_password").autocomplete = register ? "new-password" : "current-password";
        submitBtn.textContent = register ? "Registrarse" : "Entrar";
        $("auth_switch_text").textContent = register ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?";
        $("auth_switch_btn").textContent = register ? "Inicia sesión" : "Regístrate";
    }

    const close = () => { modal.style.display = "none"; };
    $("close_auth_modal").addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    $("auth_switch_btn").addEventListener("click", () => { infoEl.textContent = ""; setMode(!isRegisterMode); });

    $("auth_form").addEventListener("submit", async (e) => {
        e.preventDefault();
        errorEl.textContent = "";
        infoEl.textContent = "";
        submitBtn.disabled = true;

        const email = $("auth_email").value.trim();
        const password = $("auth_password").value;
        const userName = $("auth_username").value.trim();

        try {
            if (isRegisterMode) {
                const { data, error } = await db.auth.signUp({
                    email,
                    password,
                    options: { data: { user_name: userName } }
                });
                if (error) throw error;

                if (data.session && data.user) {
                    // Registro con sesión inmediata (confirmación de email desactivada)
                    await onUserLoggedIn(data.user, userName);
                    close();
                } else {
                    // Hay que confirmar el correo antes de poder entrar
                    setMode(false);
                    infoEl.textContent = "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.";
                }
            } else {
                const { data, error } = await db.auth.signInWithPassword({ email, password });
                if (error) throw error;
                await onUserLoggedIn(data.user);
                close();
            }
        } catch (err) {
            errorEl.textContent = translateAuthError(err);
        } finally {
            submitBtn.disabled = false;
        }
    });

    modal.setMode = setMode;
    return modal;
}

function translateAuthError(err) {
    const msg = (err && err.message) || "";
    if (/invalid login credentials/i.test(msg)) return "Correo o contraseña incorrectos.";
    if (/already registered|already been registered/i.test(msg)) return "Ese correo ya está registrado.";
    if (/email not confirmed/i.test(msg)) return "Debes confirmar tu correo antes de entrar.";
    if (/password should be at least/i.test(msg)) return "La contraseña debe tener al menos 6 caracteres.";
    if (/rate limit/i.test(msg)) return "Demasiados intentos. Espera un momento.";
    return msg || "Error de autenticación.";
}

const authModal = createAuthModal();
function openAuthModal() {
    authModal.setMode(false);
    authModal.style.display = "flex";
}

const userNameLabel = document.getElementById("user_name");
const loginBtn = document.getElementById("login_button");
const logoutBtn = document.getElementById("logout_button");

function updateAuthUI() {
    const logged = !!currentUser;
    if (loginBtn) loginBtn.hidden = logged;
    if (logoutBtn) logoutBtn.hidden = !logged;
    if (!logged && userNameLabel) userNameLabel.textContent = "Usuario";
}

// Menú de usuario: también se abre con clic/toque (móvil) y se cierra al pulsar fuera
// (Si el menú de usuario no está en el HTML, todo esto simplemente no se activa)
const userBox = document.getElementById("user");
if (userBox) {
    userBox.addEventListener("click", (e) => {
        if (e.target.closest(".user_menu_button")) { userBox.classList.remove("open"); return; }
        userBox.classList.toggle("open");
    });
    document.addEventListener("click", (e) => { if (!userBox.contains(e.target)) userBox.classList.remove("open"); });
}

if (loginBtn) loginBtn.addEventListener("click", openAuthModal);
if (logoutBtn) logoutBtn.addEventListener("click", async () => {
    await db.auth.signOut();
    handleSignedOut();
});

function handleSignedOut() {
    currentUser = null;
    currentProfile = null;
    updateAuthUI();
}

async function onUserLoggedIn(user, preferredName) {
    currentUser = user;

    let { data: perfil } = await db.from("users").select("*").eq("id", user.id).maybeSingle();

    // Si el perfil aún no existe (primer login tras confirmar el correo), se crea ahora
    if (!perfil) {
        const name = preferredName || user.user_metadata?.user_name || user.email.split("@")[0];
        const { data: created } = await db
            .from("users")
            .insert({ id: user.id, user_name: name, email: user.email })
            .select()
            .maybeSingle();
        perfil = created;
    }

    currentProfile = perfil;
    if (userNameLabel) userNameLabel.textContent = perfil?.user_name || user.email.split("@")[0];
    updateAuthUI();
}

async function initSession() {
    const { data: { session } } = await db.auth.getSession();
    if (session && session.user) await onUserLoggedIn(session.user);
    else updateAuthUI();

    // Sesión caducada o cerrada desde otra pestaña
    db.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT" && currentUser) handleSignedOut();
    });
}

/* ============================================================================
   PRODUCTOS + VISOR 3D
   ============================================================================ */
const MODEL_EXTENSIONS = ["glb", "gltf", "obj", "stl"];

function getExtension(url) {
    try { return new URL(url, location.href).pathname.split(".").pop().toLowerCase(); }
    catch (e) { return ""; }
}

// Convierte una fila de `previews` en { kind: 'image' | 'model', url, ext }
function classifyPreview(p) {
    const type = (p.type || "").toLowerCase();
    const ext = getExtension(p.url);
    if (MODEL_EXTENSIONS.includes(ext)) return { kind: "model", url: p.url, ext };
    if (/3d|model|mesh|glb|gltf|obj|stl/.test(type)) return { kind: "model", url: p.url, ext: "glb" };
    return { kind: "image", url: p.url };
}

class ModelViewer {
    constructor(container, url, ext) {
        this.container = container;
        this.disposed = false;
        this.raf = null;

        this.loadingEl = document.createElement("div");
        this.loadingEl.className = "model-loading";
        this.loadingEl.textContent = "Cargando 3D…";
        container.appendChild(this.loadingEl);

        if (typeof THREE === "undefined") {
            this.loadingEl.textContent = "3D no disponible";
            return;
        }

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        container.appendChild(this.renderer.domElement);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
        this.camera.position.set(0, 0.35, 4);
        this.camera.lookAt(0, 0, 0);

        this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a68, 1.1));
        const key = new THREE.DirectionalLight(0xffffff, 1.4);
        key.position.set(3, 4, 5);
        this.scene.add(key);
        const rim = new THREE.DirectionalLight(0xffffff, 0.6);
        rim.position.set(-4, 2, -3);
        this.scene.add(rim);

        this.pivot = new THREE.Group();
        this.scene.add(this.pivot);

        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(container);
        this.resize();

        this.load(url, ext);

        const tick = () => {
            if (this.disposed) return;
            this.pivot.rotation.y += 0.012;
            this.renderer.render(this.scene, this.camera);
            this.raf = requestAnimationFrame(tick);
        };
        tick();
    }

    resize() {
        if (this.disposed || !this.renderer) return;
        const w = this.container.clientWidth || 220;
        const h = this.container.clientHeight || 290;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
    }

    defaultMaterial() {
        return new THREE.MeshStandardMaterial({ color: 0xe6d8c3, roughness: 0.55, metalness: 0.05 });
    }

    load(url, ext) {
        const onError = (err) => {
            console.error("No se pudo cargar el modelo 3D:", url, err);
            if (!this.disposed) this.loadingEl.textContent = "No se pudo cargar el 3D";
        };

        try {
            if (ext === "obj") {
                new THREE.OBJLoader().load(url, (obj) => {
                    obj.traverse(o => { if (o.isMesh) o.material = this.defaultMaterial(); });
                    this.addModel(obj);
                }, undefined, onError);
            } else if (ext === "stl") {
                new THREE.STLLoader().load(url, (geometry) => {
                    geometry.computeVertexNormals();
                    this.addModel(new THREE.Mesh(geometry, this.defaultMaterial()));
                }, undefined, onError);
            } else {
                new THREE.GLTFLoader().load(url, (gltf) => this.addModel(gltf.scene), undefined, onError);
            }
        } catch (err) {
            onError(err);
        }
    }

    // Centra el modelo y lo escala para que quepa siempre en el recuadro
    addModel(model) {
        if (this.disposed) return;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        model.position.sub(center);
        const holder = new THREE.Group();
        holder.add(model);
        holder.scale.setScalar(1.7 / maxDim);
        this.pivot.add(holder);

        if (this.loadingEl) { this.loadingEl.remove(); this.loadingEl = null; }
    }

    dispose() {
        this.disposed = true;
        if (this.raf) cancelAnimationFrame(this.raf);
        if (this.resizeObserver) this.resizeObserver.disconnect();
        if (this.scene) {
            this.scene.traverse(o => {
                if (o.geometry) o.geometry.dispose();
                if (o.material) {
                    (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
                        Object.values(m).forEach(v => { if (v && v.isTexture) v.dispose(); });
                        m.dispose();
                    });
                }
            });
        }
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.forceContextLoss();
            this.renderer.domElement.remove();
        }
        if (this.loadingEl) this.loadingEl.remove();
    }
}

let myProducts = [];

async function fetchProductsFromDB() {
    const container = document.getElementById("product_grid");
    container.innerHTML = '<p style="color: white; font-family: sans-serif;">Cargando piezas...</p>';

    const [{ data, error }] = await Promise.all([
        db.from("products").select(`*, previews ( url, type )`).order("created_at", { ascending: false }),
        fetchSale()
    ]);

    if (error) {
        console.error(error);
        container.innerHTML = '<p style="color: white; font-family: sans-serif;">No se pudieron cargar los productos: ' + escapeHtml(error.message || "error de conexión") + '</p>';
        return;
    }

    myProducts = (data || []).map(item => {
        const media = (item.previews || []).filter(p => p.url).map(classifyPreview);
        const firstImage = media.find(m => m.kind === "image");
        return {
            id: item.id,
            name: item.title,
            desc: item.description || "",
            price: item.price === null || item.price === undefined ? null : Number(item.price),
            sold: item.sold === true,
            sellerId: item.seller_id,
            media: media.length > 0 ? media : [{ kind: "image", url: PLACEHOLDER_IMG }],
            img: firstImage ? firstImage.url : PLACEHOLDER_IMG
        };
    });

    renderProducts(myProducts);
    renderSale();
}

const ARROW_SVG = '<svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg"><path d="M5.70711 9.71069C5.31658 10.1012 5.31658 10.7344 5.70711 11.1249L10.5993 16.0123C11.3805 16.7927 12.6463 16.7924 13.4271 16.0117L18.3174 11.1213C18.708 10.7308 18.708 10.0976 18.3174 9.70708C17.9269 9.31655 17.2937 9.31655 16.9032 9.70708L12.7176 13.8927C12.3271 14.2833 11.6939 14.2832 11.3034 13.8927L7.12132 9.71069C6.7308 9.32016 6.09763 9.32016 5.70711 9.71069Z" fill="white"></path></svg>';

function renderProducts(products) {
    const container = document.getElementById("product_grid");
    container.innerHTML = "";
    priceRefreshers = [];

    if (products.length === 0) {
        container.innerHTML = '<p style="color: white; font-family: sans-serif;">Próximamente nuevas piezas disponibles.</p>';
        return;
    }

    products.forEach((prod) => {
        const card = document.createElement("div");
        card.className = "card";
        card.id = "card" + prod.id;

        card.innerHTML = `
            <div class="card-media"></div>
            <div class="card-info"><h4>${escapeHtml(prod.name)}</h4></div>
            <div class="card-text-fade"></div>
            <span class="badge-3d">3D</span>
            <div class="card-price${prod.sold ? " sold" : ""}"></div>

            <div class="img-arrows" style="${prod.media.length <= 1 ? "display:none;" : ""}">
                <div class="img-arrow-circle arrow-prev">${ARROW_SVG}</div>
                <div class="img-arrow-circle arrow-next">${ARROW_SVG}</div>
            </div>

            <a class="card-button" href="${escapeHtml(whatsappLink(prod))}" target="_blank" rel="noopener noreferrer">
                <h4 class="card-button-text">Contact us</h4>
            </a>
        `;

        const priceBox = card.querySelector(".card-price");
        const refreshPrice = () => {
            priceBox.innerHTML = priceHtml(prod, true);
            priceBox.classList.toggle("on-sale", saleIsOn() && !prod.sold);
            priceBox.classList.toggle("on-request", prod.price === null);
        };
        refreshPrice();
        priceRefreshers.push(refreshPrice);

        const mediaBox = card.querySelector(".card-media");
        let index = 0;
        let viewer = null;
        let visible = false;

        // Muestra la imagen o el modelo 3D actual dentro del mismo recuadro
        function showMedia() {
            if (viewer) { viewer.dispose(); viewer = null; }
            mediaBox.innerHTML = "";

            const item = prod.media[index];
            card.classList.toggle("is-3d", item.kind === "model");

            if (item.kind === "image") {
                const img = document.createElement("img");
                img.className = "card-img";
                img.alt = prod.name;
                img.src = item.url;
                img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMG; };
                mediaBox.appendChild(img);
            } else if (visible) {
                viewer = new ModelViewer(mediaBox, item.url, item.ext);
            }
        }

        // Solo se crea el visor 3D mientras la tarjeta está en pantalla (límite de contextos WebGL)
        const observer = new IntersectionObserver((entries) => {
            const nowVisible = entries[0].isIntersecting;
            if (nowVisible === visible) return;
            visible = nowVisible;
            if (prod.media[index].kind === "model") showMedia();
        }, { rootMargin: "150px" });
        observer.observe(card);

        card.querySelector(".arrow-prev").addEventListener("click", (e) => {
            e.stopPropagation();
            index = (index - 1 + prod.media.length) % prod.media.length;
            showMedia();
        });

        card.querySelector(".arrow-next").addEventListener("click", (e) => {
            e.stopPropagation();
            index = (index + 1) % prod.media.length;
            showMedia();
        });

        // El enlace de WhatsApp solo abre WhatsApp: que el clic no abra también la previsualización
        card.querySelector(".card-button").addEventListener("click", (e) => e.stopPropagation());

        // Clic en la tarjeta (o Enter con el teclado) -> previsualización
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", "Ver " + prod.name);
        card.addEventListener("click", () => openProductPreview(prod));
        card.addEventListener("keydown", (e) => {
            if (e.target === card && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                openProductPreview(prod);
            }
        });

        showMedia();
        container.appendChild(card);
    });
}

/* ============================================================================
   PRECIO + PREVISUALIZACIÓN DE PRODUCTO
   ============================================================================ */
// price = null en la base de datos significa "Under request".
// En la tarjeta (short = true) se muestra solo "Under request" para que no choque con "Contactar".
function formatPrice(price, short = false) {
    if (price === null || price === undefined || price === "" || isNaN(Number(price))) return short ? "Under request" : "Price Under request";
    const n = Number(price);
    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
        maximumFractionDigits: 2
    }).format(n);
}

// Ventana flotante centrada con toda la información de UNA pieza:
// fotos (lista con scroll horizontal), título, precio, descripción y botón de contacto.
function createPreviewModal() {
    const modal = document.createElement("div");
    modal.id = "preview_modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "preview_title");

    modal.innerHTML = `
        <div class="preview-panel">
            <button type="button" class="preview-close" aria-label="Cerrar">×</button>

            <div class="preview-media">
                <div class="preview-gallery" aria-label="Imágenes del producto"></div>
                <button type="button" class="preview-img-arrow img-prev" aria-label="Imagen anterior">${ARROW_SVG}</button>
                <button type="button" class="preview-img-arrow img-next" aria-label="Imagen siguiente">${ARROW_SVG}</button>
                <div class="preview-dots"></div>
            </div>

            <div class="preview-body">
                <h2 class="preview-title" id="preview_title"></h2>
                <p class="preview-price"></p>
                <p class="preview-desc"></p>
                <a class="preview-chat" href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer">Contact us</a>
                <p class="preview-email">
                    ¿No te funciona WhatsApp? Escríbenos a / WhatsApp not working? Email us at
                    <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
                </p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const panel = modal.querySelector(".preview-panel");
    const media = modal.querySelector(".preview-media");
    const gallery = modal.querySelector(".preview-gallery");
    const dotsBox = modal.querySelector(".preview-dots");
    const prevBtn = modal.querySelector(".img-prev");
    const nextBtn = modal.querySelector(".img-next");
    const titleEl = modal.querySelector(".preview-title");
    const priceEl = modal.querySelector(".preview-price");
    const descEl = modal.querySelector(".preview-desc");
    const chatLink = modal.querySelector(".preview-chat");
    const emailLink = modal.querySelector(".preview-email a");
    const closeBtn = modal.querySelector(".preview-close");

    let current = null;
    let viewers = [];
    let tiles = [];
    let active = 0;

    function currentIndex() {
        return gallery.clientWidth ? Math.round(gallery.scrollLeft / gallery.clientWidth) : 0;
    }

    function updateControls() {
        active = Math.max(0, Math.min(tiles.length - 1, currentIndex()));
        prevBtn.disabled = active === 0;
        nextBtn.disabled = active === tiles.length - 1;
        [...dotsBox.children].forEach((d, i) => d.classList.toggle("on", i === active));
    }

    function goTo(i) {
        i = Math.max(0, Math.min(tiles.length - 1, i));
        gallery.scrollTo({ left: i * gallery.clientWidth, behavior: "smooth" });
    }

    function refreshPrice() {
        if (!current) return;
        priceEl.innerHTML = priceHtml(current, false);
        priceEl.classList.toggle("on-request", !current.sold && current.price === null);
        priceEl.classList.toggle("sold", current.sold);
        priceEl.classList.toggle("on-sale", saleIsOn() && !current.sold);
    }

    function open(prod) {
        current = prod;
        viewers.forEach(v => v.dispose());
        viewers = [];
        gallery.innerHTML = "";
        dotsBox.innerHTML = "";

        tiles = prod.media.map((item, i) => {
            const tile = document.createElement("div");
            tile.className = "preview-tile";
            gallery.appendChild(tile);
            if (prod.media.length > 1) {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.setAttribute("aria-label", "Imagen " + (i + 1));
                dot.addEventListener("click", () => goTo(i));
                dotsBox.appendChild(dot);
            }
            return { tile, item };
        });
        media.classList.toggle("multiple", tiles.length > 1);

        titleEl.textContent = prod.name;
        refreshPrice();
        chatLink.href = whatsappLink(prod);
        emailLink.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(prod.name);
        descEl.textContent = prod.desc || "";
        descEl.hidden = !prod.desc;

        modal.classList.add("open");
        gallery.scrollLeft = 0;
        panel.scrollTop = 0;

        // Se rellenan con la ventana ya visible (el visor 3D necesita medir su tamaño)
        tiles.forEach(({ tile, item }) => {
            if (item.kind === "model") {
                viewers.push(new ModelViewer(tile, item.url, item.ext));
                const badge = document.createElement("span");
                badge.className = "preview-badge-3d";
                badge.textContent = "3D";
                tile.appendChild(badge);
            } else {
                const img = document.createElement("img");
                img.alt = prod.name;
                img.src = item.url;
                img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMG; };
                tile.appendChild(img);
            }
        });

        updateControls();
        closeBtn.focus({ preventScroll: true });
    }

    function close() {
        if (!modal.classList.contains("open")) return;
        modal.classList.remove("open");
        viewers.forEach(v => v.dispose());
        viewers = [];
        gallery.innerHTML = "";
        current = null;
    }

    let scrollRaf = null;
    gallery.addEventListener("scroll", () => {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => { scrollRaf = null; updateControls(); });
    }, { passive: true });

    prevBtn.addEventListener("click", () => goTo(active - 1));
    nextBtn.addEventListener("click", () => goTo(active + 1));
    closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

    document.addEventListener("keydown", (e) => {
        if (!modal.classList.contains("open")) return;
        if (e.key === "Escape") close();
        else if (e.key === "ArrowLeft") goTo(active - 1);
        else if (e.key === "ArrowRight") goTo(active + 1);
    });

    // Que la rueda/el dedo sobre el fondo no muevan la página de detrás
    modal.addEventListener("wheel", (e) => {
        if (!panel.contains(e.target)) e.preventDefault();
    }, { passive: false });
    modal.addEventListener("touchmove", (e) => {
        if (!panel.contains(e.target)) e.preventDefault();
    }, { passive: false });

    modal.openFor = open;
    modal.refreshPrice = refreshPrice;
    return modal;
}

const previewModal = createPreviewModal();
function openProductPreview(prod) {
    previewModal.openFor(prod);
    trackProductView(prod);
}

/* ============================================================================
   REBAJAS
   Se crean desde la app de admin (tabla `sales`). Se aplican a TODOS los productos
   hasta la fecha ends_at. Si la tabla no existe o falla, la web funciona sin rebajas.
   ============================================================================ */
// OJO: si cambias los temas, cámbialos también en App/appScript.js
const SALE_THEMES = {
    general:     { name: "General",       bg: "#0C243D", fg: "#FFFFFF", accent: "#31C8FF", icon: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1.3"/>' },
    navidad:     { name: "Navidad",       bg: "#8F1A2B", fg: "#FFFFFF", accent: "#F6D77A", icon: '<path d="M12 2l4.5 6H14l4 5h-3l4.5 6h-15L9 13H6l4-5H7.5z"/><path d="M12 19v3"/>' },
    enero:       { name: "Enero",         bg: "#DCEFFA", fg: "#0C243D", accent: "#0B6AAE", icon: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>' },
    sanvalentin: { name: "San Valentín",  bg: "#B3164F", fg: "#FFFFFF", accent: "#FFD6E4", icon: '<path d="M12 21C5 15.5 2.5 12 2.5 8.3A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 9.5 1.8C21.5 12 19 15.5 12 21z"/>' },
    primavera:   { name: "Primavera",     bg: "#F9D5E2", fg: "#4A1530", accent: "#A81E5B", icon: '<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="6" r="3.3"/><circle cx="17.7" cy="10.1" r="3.3"/><circle cx="15.5" cy="16.9" r="3.3"/><circle cx="8.5" cy="16.9" r="3.3"/><circle cx="6.3" cy="10.1" r="3.3"/>' },
    verano:      { name: "Verano",        bg: "#FFC93C", fg: "#3A2400", accent: "#A62A0B", icon: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>' },
    otono:       { name: "Otoño",         bg: "#7A3B12", fg: "#FFFFFF", accent: "#FFC978", icon: '<path d="M5 19C3 9 10 3 21 3c0 11-6 18-16 16z"/><path d="M3 21L15 9"/>' },
    blackfriday: { name: "Black Friday",  bg: "#0A0A0A", fg: "#FFFFFF", accent: "#FFD400", icon: '<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>' }
};
function getSaleTheme(key) {
    return SALE_THEMES[key] || SALE_THEMES.general;
}

function saleIcon(theme) {
    return `<svg class="sale-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${theme.icon}</svg>`;
}

// Pasa los colores del tema al CSS (--sale-bg, --sale-fg, --sale-accent)
function paintSaleTheme(el, theme) {
    el.style.setProperty("--sale-bg", theme.bg);
    el.style.setProperty("--sale-fg", theme.fg);
    el.style.setProperty("--sale-accent", theme.accent);
}

let activeSale = null;       // { title, percent, theme, endsAt } o null
let priceRefreshers = [];    // una función por tarjeta: vuelve a pintar su precio

async function fetchSale() {
    try {
        const { data, error } = await db
            .from("sales")
            .select("title, percent, theme, ends_at")
            .gt("ends_at", new Date().toISOString())
            .order("created_at", { ascending: false })
            .limit(1);
        if (error) { console.warn("No se pudieron leer las rebajas:", error.message); return; }
        const row = data && data[0];
        activeSale = row
            ? { title: row.title, percent: Number(row.percent), theme: row.theme, endsAt: new Date(row.ends_at) }
            : null;
    } catch (e) {
        console.warn("No se pudieron leer las rebajas:", e);
    }
}

function saleIsOn() {
    return !!activeSale && activeSale.endsAt.getTime() > Date.now();
}

// Precio rebajado, redondeado a céntimos
function salePrice(price) {
    return Math.round(price * (100 - activeSale.percent)) / 100;
}

// Siempre en hora de España, aunque el cliente esté en otro país
function saleDate(locale, options) {
    return new Intl.DateTimeFormat(locale, { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...options }).format(activeSale.endsAt);
}

function renderSale() {
    const bar = document.getElementById("sale_bar");
    const panel = document.getElementById("sale_panel");
    const on = saleIsOn();
    bar.hidden = !on;
    panel.hidden = !on;

    if (on) {
        const theme = getSaleTheme(activeSale.theme);
        const icon = saleIcon(theme);
        const title = escapeHtml(activeSale.title);
        const long = { weekday: "long", day: "numeric", month: "long" };
        paintSaleTheme(bar, theme);
        paintSaleTheme(panel, theme);

        bar.innerHTML = `
            ${icon}
            <span class="sale-bar-text">
                <strong>${title} · −${activeSale.percent}%</strong>
                <span>Todos los productos / All products</span>
                <span>Hasta / Until ${escapeHtml(saleDate("es-ES", { day: "2-digit", month: "2-digit" }))}</span>
            </span>
            ${icon}`;

        panel.innerHTML = `
            <div class="sale-panel-percent">−${activeSale.percent}%</div>
            <div class="sale-panel-text">
                <h2>${title}</h2>
                <p><strong>En todos los productos</strong> hasta el ${escapeHtml(saleDate("es-ES", long))} (hora de España).</p>
                <p><strong>On all products</strong> until ${escapeHtml(saleDate("en-GB", long))} (Spain time).</p>
            </div>
            ${icon}`;
    }

    // La barra es fija: su altura empuja el logo y el texto de portada
    document.documentElement.style.setProperty("--sale-bar-h", (on ? bar.offsetHeight : 0) + "px");
    priceRefreshers.forEach(refresh => refresh());
    previewModal.refreshPrice();
}

window.addEventListener("resize", () => {
    const bar = document.getElementById("sale_bar");
    document.documentElement.style.setProperty("--sale-bar-h", bar.offsetHeight + "px");
});

// Al llegar la hora de fin, los precios normales vuelven solos sin recargar la página
setInterval(() => {
    if (activeSale && !saleIsOn()) {
        activeSale = null;
        renderSale();
    }
}, 5000);

// HTML del precio: en rebajas, precio nuevo arriba y el original tachado debajo.
// Los vendidos no cambian; los de "Under request" muestran solo el porcentaje.
function priceHtml(prod, short) {
    if (prod.sold) return "Sold";
    const original = escapeHtml(formatPrice(prod.price, short));
    if (!saleIsOn()) return original;

    const off = `<span class="price-off">−${activeSale.percent}%</span>`;
    if (prod.price === null || isNaN(prod.price)) return `<span class="price-now">${original}</span>${off}`;
    return `<ins class="price-now">${escapeHtml(formatPrice(salePrice(prod.price)))}</ins>`
        + `<span class="price-before"><del>${original}</del>${off}</span>`;
}

/* ============================================================================
   ESTADÍSTICAS (visitas a la web y aperturas de cada producto)
   Si algo falla (sin conexión, tablas sin crear...) la web sigue funcionando igual.
   ============================================================================ */
// Identificador anónimo de este navegador: se crea la primera vez y se reutiliza
// en las siguientes visitas, para poder contar personas distintas (no identifica a nadie).
function getVisitorId() {
    try {
        let id = localStorage.getItem("mc_visitor_id");
        if (!id) {
            id = crypto.randomUUID();
            localStorage.setItem("mc_visitor_id", id);
        }
        return id;
    } catch (e) {
        return null; // navegación privada estricta o navegador sin soporte
    }
}

// Una visita por sesión del navegador: recargar la página no cuenta como visita nueva
async function trackSiteVisit() {
    try {
        if (sessionStorage.getItem("mc_visit_counted")) return;
        const { error } = await db.from("site_visits").insert({ visitor_id: getVisitorId() });
        if (error) { console.warn("No se pudo guardar la visita:", error.message); return; }
        sessionStorage.setItem("mc_visit_counted", "1");
    } catch (e) {
        console.warn("No se pudo guardar la visita:", e);
    }
}

// Cada vez que alguien abre un producto se guarda una fila
async function trackProductView(prod) {
    try {
        if (!prod || prod.id === undefined || prod.id === null) return;
        const { error } = await db.from("product_views").insert({ product_id: prod.id });
        if (error) console.warn("No se pudo guardar la vista del producto:", error.message);
    } catch (e) {
        console.warn("No se pudo guardar la vista del producto:", e);
    }
}

/* ============================================================================
   NAVEGACIÓN
   ============================================================================ */
if (btnHome) btnHome.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

btnExplore.addEventListener("click", () => {
    // En rebajas se baja hasta el cartel, que está justo encima de los productos
    const target = saleIsOn() ? document.getElementById("sale_panel") : elementToScroll;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
});

(async function initPublicApp() {
    if (typeof db === "undefined") {
        document.getElementById("product_grid").innerHTML = '<p style="color: white; font-family: sans-serif;">No se encontró el cliente de Supabase (`db`). Revisa supabase.js.</p>';
        return;
    }
    updateAuthUI();
    trackSiteVisit();
    await fetchProductsFromDB();
    await initSession();
})();
