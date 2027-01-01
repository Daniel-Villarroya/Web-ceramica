/* ============================================================================
   IDIOMAS DE LA WEB (español, inglés y alemán)
   Se muestra el idioma configurado en el navegador del visitante.
   Si su idioma no es ninguno de los tres, se muestra en inglés.

   - Para cambiar un texto: edítalo aquí abajo, en los tres idiomas.
   - Para probar un idioma: añade ?lang=es, ?lang=en o ?lang=de a la dirección.
   ============================================================================ */
(function () {
    const TEXTS = {
        es: {
            // Portada
            logo_alt: "Logotipo de la artista",
            description: "<span>Artesanía en cerámica de gres cocida a alta temperatura.</span> <br> <br>"
                + "Escultura hecha a mano, inspirada en la belleza de los colores y las formas. <br> <br>"
                + "Piezas únicas de figuras semiabstractas, modeladas a mano y cocidas a alta temperatura, con acabados esmaltados o naturales.",
            explore: "Ver productos",

            // Avisos encima de los productos
            info_photos: "Se envían fotos y videos de las piezas por Whatsapp sin compromiso.",
            info_shipping: "Envío no incluido, precio bajo pedido.",
            info_pickup: "Punto de recogida en Inca, Mallorca, Islas Baleares.",

            // Productos
            loading_products: "Cargando piezas...",
            products_error: "No se pudieron cargar los productos: {error}",
            connection_error: "error de conexión",
            no_products: "Próximamente nuevas piezas disponibles.",
            load_error: "Error cargando la web: {error}. Revisa tu conexión y vuelve a intentarlo.",
            view_product: "Ver {name}",
            contact: "Contactar",
            sold: "Vendido",
            on_request_short: "Bajo pedido",
            on_request: "Precio bajo pedido",
            loading_3d: "Cargando 3D…",
            no_3d: "3D no disponible",
            error_3d: "No se pudo cargar el 3D",

            // Ventana de producto
            close: "Cerrar",
            product_images: "Imágenes del producto",
            prev_image: "Imagen anterior",
            next_image: "Imagen siguiente",
            image_n: "Imagen {n}",
            email_hint: "¿No te funciona WhatsApp? Escríbenos a",
            whatsapp_text: '¡Hola! Me interesa esta pieza de Mohan Ceramics: "{name}". ¿Me podrías dar más información?',

            // Rebajas
            sale_label: "Rebajas",
            sale_all: "Todos los productos",
            sale_until: "Hasta {date}",
            sale_detail: "<strong>En todos los productos</strong> hasta el {date} (hora de España).",

            // Cuenta de usuario
            user: "Usuario",
            login_title: "Iniciar Sesión",
            register_title: "Crear Cuenta",
            auth_sub: "Accede a tu cuenta de Mohan Ceramics.",
            username: "Nombre de usuario",
            username_example: "Ej. Ana García",
            email: "Correo electrónico",
            email_example: "tu@email.com",
            password: "Contraseña",
            password_hint: "Mínimo 6 caracteres",
            login: "Entrar",
            register: "Registrarse",
            no_account: "¿No tienes cuenta?",
            have_account: "¿Ya tienes cuenta?",
            switch_register: "Regístrate",
            switch_login: "Inicia sesión",
            account_created: "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.",
            err_credentials: "Correo o contraseña incorrectos.",
            err_registered: "Ese correo ya está registrado.",
            err_unconfirmed: "Debes confirmar tu correo antes de entrar.",
            err_password: "La contraseña debe tener al menos 6 caracteres.",
            err_rate: "Demasiados intentos. Espera un momento.",
            err_auth: "Error de autenticación."
        },

        en: {
            logo_alt: "The logo of the artist",
            description: "<span>High-temperature stoneware ceramic handicraft.</span> <br> <br>"
                + "Handcrafted sculpture inspired by the beauty of colors and shapes. <br> <br>"
                + "Unique pieces of semi-abstract figures, hand-modeled and fired at high temperature, with glazed or natural finishes.",
            explore: "Explore products",

            info_photos: "More photos and videos can be sent in Whatsapp without compromise.",
            info_shipping: "Shipping not included, price under request.",
            info_pickup: "Pickup point Inca, Mallorca, Balearic Islands.",

            loading_products: "Loading pieces...",
            products_error: "The products could not be loaded: {error}",
            connection_error: "connection error",
            no_products: "New pieces coming soon.",
            load_error: "Error loading the website: {error}. Check your connection and try again.",
            view_product: "View {name}",
            contact: "Contact us",
            sold: "Sold",
            on_request_short: "Under request",
            on_request: "Price Under request",
            loading_3d: "Loading 3D…",
            no_3d: "3D not available",
            error_3d: "The 3D model could not be loaded",

            close: "Close",
            product_images: "Product images",
            prev_image: "Previous image",
            next_image: "Next image",
            image_n: "Image {n}",
            email_hint: "WhatsApp not working? Email us at",
            whatsapp_text: 'Hello! I\'m interested in this piece from Mohan Ceramics: "{name}". Could you give me more information?',

            sale_label: "Sale",
            sale_all: "All products",
            sale_until: "Until {date}",
            sale_detail: "<strong>On all products</strong> until {date} (Spain time).",

            user: "User",
            login_title: "Log In",
            register_title: "Create Account",
            auth_sub: "Access your Mohan Ceramics account.",
            username: "Username",
            username_example: "E.g. Anna Smith",
            email: "Email",
            email_example: "you@email.com",
            password: "Password",
            password_hint: "At least 6 characters",
            login: "Log in",
            register: "Sign up",
            no_account: "Don't have an account?",
            have_account: "Already have an account?",
            switch_register: "Sign up",
            switch_login: "Log in",
            account_created: "Account created. Check your email to confirm it, then log in.",
            err_credentials: "Incorrect email or password.",
            err_registered: "That email is already registered.",
            err_unconfirmed: "You must confirm your email before logging in.",
            err_password: "The password must be at least 6 characters long.",
            err_rate: "Too many attempts. Please wait a moment.",
            err_auth: "Authentication error."
        },

        de: {
            logo_alt: "Logo der Künstlerin",
            description: "<span>Kunsthandwerk aus hochgebrannter Steinzeugkeramik.</span> <br> <br>"
                + "Handgefertigte Skulpturen, inspiriert von der Schönheit der Farben und Formen. <br> <br>"
                + "Halbabstrakte Figuren als Einzelstücke, von Hand modelliert und bei hoher Temperatur gebrannt, glasiert oder naturbelassen.",
            explore: "Produkte entdecken",

            info_photos: "Weitere Fotos und Videos der Stücke senden wir Ihnen gerne unverbindlich per WhatsApp.",
            info_shipping: "Versand nicht inbegriffen, Preis auf Anfrage.",
            info_pickup: "Abholung in Inca, Mallorca, Balearen.",

            loading_products: "Stücke werden geladen...",
            products_error: "Die Produkte konnten nicht geladen werden: {error}",
            connection_error: "Verbindungsfehler",
            no_products: "Neue Stücke sind bald verfügbar.",
            load_error: "Fehler beim Laden der Website: {error}. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
            view_product: "{name} ansehen",
            contact: "Kontakt",
            sold: "Verkauft",
            on_request_short: "Auf Anfrage",
            on_request: "Preis auf Anfrage",
            loading_3d: "3D wird geladen…",
            no_3d: "3D nicht verfügbar",
            error_3d: "3D-Modell konnte nicht geladen werden",

            close: "Schließen",
            product_images: "Produktbilder",
            prev_image: "Vorheriges Bild",
            next_image: "Nächstes Bild",
            image_n: "Bild {n}",
            email_hint: "WhatsApp funktioniert nicht? Schreiben Sie uns an",
            whatsapp_text: 'Hallo! Ich interessiere mich für dieses Stück von Mohan Ceramics: "{name}". Könnten Sie mir mehr Informationen geben?',

            sale_label: "Rabattaktion",
            sale_all: "Alle Produkte",
            sale_until: "Bis {date}",
            sale_detail: "<strong>Auf alle Produkte</strong> bis {date} (spanische Zeit).",

            user: "Benutzer",
            login_title: "Anmelden",
            register_title: "Konto erstellen",
            auth_sub: "Melden Sie sich bei Ihrem Mohan-Ceramics-Konto an.",
            username: "Benutzername",
            username_example: "Z. B. Anna Schmidt",
            email: "E-Mail",
            email_example: "name@email.com",
            password: "Passwort",
            password_hint: "Mindestens 6 Zeichen",
            login: "Anmelden",
            register: "Registrieren",
            no_account: "Noch kein Konto?",
            have_account: "Haben Sie schon ein Konto?",
            switch_register: "Registrieren",
            switch_login: "Anmelden",
            account_created: "Konto erstellt. Bitte bestätigen Sie es über die E-Mail, die Sie erhalten haben, und melden Sie sich dann an.",
            err_credentials: "E-Mail oder Passwort ist falsch.",
            err_registered: "Diese E-Mail ist bereits registriert.",
            err_unconfirmed: "Sie müssen Ihre E-Mail bestätigen, bevor Sie sich anmelden.",
            err_password: "Das Passwort muss mindestens 6 Zeichen lang sein.",
            err_rate: "Zu viele Versuche. Bitte warten Sie einen Moment.",
            err_auth: "Fehler bei der Anmeldung."
        }
    };

    // Formato de fechas y precios de cada idioma
    const LOCALES = { es: "es-ES", en: "en-GB", de: "de-DE" };

    // Recorre los idiomas del navegador por orden de preferencia y se queda con el primero que tengamos
    function detectLanguage() {
        const forced = new URLSearchParams(location.search).get("lang");
        const wanted = [forced].concat(navigator.languages || [], navigator.language);
        for (const tag of wanted) {
            const code = String(tag || "").toLowerCase().split("-")[0];
            if (Object.hasOwn(TEXTS, code)) return code;
            if (["ca", "gl", "eu"].includes(code)) return "es"; // catalán, gallego y euskera -> español
        }
        return "en";
    }

    const lang = detectLanguage();

    // t("view_product", { name: "Jarrón" }) -> "Ver Jarrón"
    function t(key, values) {
        const text = TEXTS[lang][key] ?? TEXTS.en[key] ?? key;
        return text.replace(/\{(\w+)\}/g, (match, name) => (values && name in values ? values[name] : match));
    }

    // Rellena los textos fijos de index.html
    function translatePage() {
        document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
        document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
        document.querySelectorAll("[data-i18n-alt]").forEach(el => { el.alt = t(el.dataset.i18nAlt); });
        document.querySelectorAll("[data-i18n-label]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
    }

    document.documentElement.lang = lang;
    window.t = t;
    window.LOCALE = LOCALES[lang];
    window.translatePage = translatePage;
})();
