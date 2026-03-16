// 1. CONFIGURACIÓN DE LA ESCENA 3D
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020205); 
scene.fog = new THREE.Fog(0x020205, 5, 25);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableZoom = false;

// --- VARIABLES GLOBALES Y SISTEMA DE COMETAS ---
let lastTime = 0;
let flashTimer = 0; 
let isFlashing = false;
let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;

let cometsParticles;
const cometsCount = 60; 
const cometGeometry = new THREE.BufferGeometry();
const cometPositions = new Float32Array(cometsCount * 3);
const cometVelocities = new Float32Array(cometsCount * 3);

// Configuración de temas por sección
const themes = {
    'inicio': { color: 0x007AFF, text: "VIAJA AL MAÑANA" },
    'hoteles': { color: 0x00FFCC, text: "DESTINOS ELITE" },
    'paquetes': { color: 0xFF00FF, text: "MISIONES LUXURY" },
    'transporte vip': { color: 0xFFD600, text: "MOVILIDAD AVANZADA" },
    'actividades acuáticas': { color: 0x00F0FF, text: "EXPERIENCIAS MARINAS" },
    'sobre nosotros': { color: 0x007AFF, text: "NUESTRA MISIÓN" },
    'contacto': { color: 0xFFFFFF, text: "CONEXIÓN DUNCAN" }
};

// 2. LUCES
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x007AFF, 2);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// 3. OBJETOS (NÚCLEO Y ANILLO)
const coreGroup = new THREE.Group();
scene.add(coreGroup);

const particleGeometry = new THREE.SphereGeometry(3.2, 80, 80);
const particleMaterial = new THREE.PointsMaterial({
    color: 0x007AFF,
    size: 0.05,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
coreGroup.add(particles);

const ring = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.05, 16, 100),
    new THREE.MeshStandardMaterial({ 
        color: 0x007AFF, 
        emissive: 0x007AFF, 
        emissiveIntensity: 3, 
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    })
);
ring.rotation.x = Math.PI / 2;
coreGroup.add(ring);

// --- CREACIÓN DE COMETAS ---
for (let i = 0; i < cometsCount; i++) {
    cometPositions[i * 3] = (Math.random() - 0.5) * 40; 
    cometPositions[i * 3 + 1] = (Math.random() - 0.5) * 40; 
    cometPositions[i * 3 + 2] = -20 - Math.random() * 30; 

    cometVelocities[i * 3] = (Math.random() - 0.5) * 0.05; 
    cometVelocities[i * 3 + 1] = -0.1 - Math.random() * 0.2; 
    cometVelocities[i * 3 + 2] = 0.4 + Math.random() * 0.8; 
}

cometGeometry.setAttribute('position', new THREE.BufferAttribute(cometPositions, 3));
const cometMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.12,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
});

cometsParticles = new THREE.Points(cometGeometry, cometMaterial);
scene.add(cometsParticles);

// 4. DATOS LOCALES
const hotelesVIP = [
    { nombre: "Nexus Prime Oasis", estrellas: "★★★★★", ciudad: "Dubai Cartagena", img: "imagenes/hotel1.jpg" },
    { nombre: "Aetheria Sky Resort", estrellas: "★★★★★", ciudad: "El Prado", img: "imagenes/hotel2.jpg" },
    { nombre: "Orbital Grand Hotel", estrellas: "★★★★★", ciudad: "Dann Carlton", img: "imagenes/hotel3.jpg" }
];

const paquetesVIP = [
    { hotel: "Marte Luxury Expedition", dias: 5, precio: "12,500", incluye: "Vuelo Privado + Traje Espacial", img: "imagenes/paquete1.jpg" },
    { hotel: "Aetheria Sky Resort", dias: 7, precio: "8,200", incluye: "Tour Helicóptero + Suite Diamante", img: "imagenes/paquete2.jpg" },
    { hotel: "Zenith Garden Bali", dias: 10, precio: "5,500", incluye: "Spa Ilimitado + Chef Privado", img: "imagenes/paquete3.jpg" }
];

const acuaticasVIP = [
    { nombre: "Deep Sea Expedition", desc: "Exploración en cápsula de cristal.", img: "imagenes/acuatico1.jpg" }
];

const transporteVIP = [
    { nombre: "Aero-Drone Nexus", desc: "Transporte autónomo ultra rápido.", img: "imagenes/transporte1.jpg" }
];

// 5. NAVEGACIÓN Y EVENTOS
const navLinks = document.querySelectorAll('.nav-link');
const screens = {
    'hoteles': document.getElementById('hotels-screen'),
    'paquetes': document.getElementById('packages-screen'),
    'transporte vip': document.getElementById('transport-screen'),
    'actividades acuáticas': document.getElementById('aquatic-screen'),
    'sobre nosotros': document.getElementById('sobre nosotros-screen'),
    'contacto': document.getElementById('contacto-screen')
};
const heroContent = document.getElementById('hero-content');
const title = document.getElementById('main-title');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        isFlashing = true; // ESTALLIDO DE ENERGÍA

        const key = link.innerText.toLowerCase().trim();
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        Object.values(screens).forEach(s => { if(s) s.style.display = 'none'; });
        if(heroContent) heroContent.style.display = 'none';

        if (key === 'inicio') {
            if(heroContent) heroContent.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        } else if (screens[key]) {
            screens[key].style.display = 'block';
            document.body.style.overflow = 'auto';
        }

        const theme = themes[key] || themes['inicio'];
        particles.material.color.setHex(theme.color);
        ring.material.color.setHex(theme.color);
        pointLight.color.setHex(theme.color);
        if(title) title.innerText = theme.text;
    });
});

// 6. ANIMACIÓN PRINCIPAL
function animate(time) {
    requestAnimationFrame(animate);
    const deltaTime = time - lastTime;
    lastTime = time;

    // Pulso constante
    const pulseFactor = Math.sin(time * 0.002) * 0.1 + 1;
    particles.scale.set(pulseFactor, pulseFactor, pulseFactor);
    ring.material.emissiveIntensity = 2 + Math.sin(time * 0.005) * 1;

    // Control del Estallido
    if (isFlashing) {
        flashTimer += deltaTime;
        if (flashTimer < 300) {
            particles.material.size = 0.15;
            ring.scale.set(1.2, 1.2, 1.2);
        } else {
            isFlashing = false;
            flashTimer = 0;
            particles.material.size = 0.05;
            ring.scale.set(1, 1, 1);
        }
    }

    // Movimiento de Cometas
    if (cometsParticles) {
        const pos = cometsParticles.geometry.attributes.position.array;
        for (let i = 0; i < cometsCount; i++) {
            pos[i * 3] += cometVelocities[i * 3];
            pos[i * 3 + 1] += cometVelocities[i * 3 + 1];
            pos[i * 3 + 2] += cometVelocities[i * 3 + 2];

            if (pos[i * 3 + 2] > 10 || pos[i * 3 + 1] < -20) {
                pos[i * 3] = (Math.random() - 0.5) * 40;
                pos[i * 3 + 1] = 15 + Math.random() * 10;
                pos[i * 3 + 2] = -30;
            }
        }
        cometsParticles.geometry.attributes.position.needsUpdate = true;
    }

    coreGroup.rotation.y += 0.003;
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;
    coreGroup.rotation.x = targetY * 0.4;
    coreGroup.rotation.z = targetX * 0.4;

    controls.update();
    renderer.render(scene, camera);
}
animate(0);

// 7. RENDER DE CONTENIDO (COMPLETO)
function renderContent() {
    // 7.1 Paquetes
    const pContainer = document.getElementById('packages-container');
    if(pContainer) {
        pContainer.innerHTML = paquetesVIP.map((p, index) => `
            <div class="package-card" style="animation-delay: ${index * 0.1}s">
                <div class="hotel-img-container">
                    <img src="${p.img}" style="width:100%; height:100%; object-fit:cover;">
                    <span class="package-tag">MISIÓN ELITE</span>
                </div>
                <div class="package-content">
                    <h3>${p.hotel.toUpperCase()}</h3>
                    <p style="color: rgba(255,255,255,0.6); font-size: 0.85rem;">${p.incluye}</p>
                    <span class="package-price">$${p.precio} <small>USD</small></span>
                    <button class="btn-book">INICIAR RESERVA</button>
                </div>
            </div>`).join('');
    }

    // 7.2 Hoteles
    const hContainer = document.getElementById('hotels-container');
    if(hContainer) {
        hContainer.innerHTML = hotelesVIP.map((h, index) => `
            <div class="hotel-card" style="animation-delay: ${index * 0.1}s">
                <div class="hotel-img-container"><img src="${h.img}" style="width:100%; height:100%; object-fit:cover;"></div>
                <div class="hotel-info">
                    <div class="hotel-stars">${h.estrellas}</div>
                    <h3>${h.nombre}</h3>
                    <span class="hotel-city">${h.ciudad.toUpperCase()}</span>
                </div>
            </div>`).join('');
    }

    // 7.3 Transporte VIP (Faltaba esto)
    const tContainer = document.getElementById('transport-container');
    if(tContainer) {
        tContainer.innerHTML = transporteVIP.map((t, index) => `
            <div class="hotel-card" style="animation-delay: ${index * 0.1}s">
                <div class="hotel-img-container"><img src="${t.img}" style="width:100%; height:100%; object-fit:cover;"></div>
                <div class="hotel-info">
                    <h3>${t.nombre.toUpperCase()}</h3>
                    <p style="color: #aaa; font-size: 0.8rem; margin-bottom: 10px;">${t.desc}</p>
                    <span class="transport-tag" style="background: var(--neon-green); color: black; padding: 4px 10px; font-size: 0.7rem; font-weight: bold; border-radius: 4px;">STATUS: DISPONIBLE 24/7</span>
                </div>
            </div>`).join('');
    }

    // 7.4 Actividades Acuáticas (Faltaba esto)
    const aContainer = document.getElementById('aquatic-container');
    if(aContainer) {
        aContainer.innerHTML = acuaticasVIP.map((a, index) => `
            <div class="hotel-card" style="animation-delay: ${index * 0.1}s">
                <div class="hotel-img-container"><img src="${a.img}" style="width:100%; height:100%; object-fit:cover;"></div>
                <div class="hotel-info">
                    <h3>${a.nombre.toUpperCase()}</h3>
                    <p style="color: #aaa; font-size: 0.8rem;">${a.desc}</p>
                    <button class="btn-book" style="margin-top:15px">VER EXPERIENCIA</button>
                </div>
            </div>`).join('');
    }
}
renderContent();

// 8. EVENTOS DE VENTANA Y PRELOADER
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) / 1000;
    mouseY = (e.clientY - window.innerHeight / 2) / 1000;
});

window.addEventListener('DOMContentLoaded', () => {
    const progressBar = document.getElementById('progress-bar');
    const loadPercentage = document.getElementById('load-percentage');
    const loaderWrapper = document.getElementById('loader-wrapper');
    const statusMsg = document.querySelector('.status-msg');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 4) + 1;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => loaderWrapper.classList.add('loader-hidden'), 600);
        }
        if(progressBar) progressBar.style.width = progress + '%';
        if(loadPercentage) loadPercentage.innerText = progress + '%';
    }, 60);

    // Menu Móvil
    const btn = document.getElementById('mobile-menu');
    const nav = document.getElementById('nav-menu');
    if (btn && nav) {
        btn.onclick = () => nav.classList.toggle('active');
        nav.querySelectorAll('a').forEach(link => {
            link.onclick = () => nav.classList.remove('active');
        });
    }
});


// --- SISTEMA DE AUDIO ÉPICO ---

// 1. Crear el objeto de audio
const hoverSound = new Audio('hover.mp3'); // Asegúrate de que el nombre coincida
hoverSound.volume = 0.2; // Volumen bajo para que sea elegante

// 2. Seleccionar los elementos que activarán el sonido
const interactiveElements = document.querySelectorAll('.nav-link, .btn-cta, .btn-book, .logo');

// 3. Añadir el evento de reproducción
interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        // Reiniciar el sonido por si ya estaba sonando
        hoverSound.currentTime = 0;
        
        // Intentar reproducir (los navegadores bloquean audio automático sin interacción previa)
        hoverSound.play().catch(error => {
            console.log("Audio esperando interacción del usuario.");
        });
    });
});

const clickSound = new Audio('click.mp3');
clickSound.volume = 0.4;

document.querySelectorAll('.nav-link, .btn-cta').forEach(el => {
    el.addEventListener('click', () => {
        clickSound.currentTime = 0;
        clickSound.play();
    });
});

// --- SISTEMA DE AUDIO ÉPICO DUNCAN ---

// 1. Configuración del audio
const uiHoverSound = new Audio('hover.mp3'); 
uiHoverSound.volume = 0.15; // Volumen sutil, profesional

// 2. Función para reproducir sin retraso
const playHover = () => {
    uiHoverSound.currentTime = 0; // Reinicia el audio para que suene cada vez
    uiHoverSound.play().catch(() => {
        // Bloqueo preventivo de navegadores hasta el primer clic
    });
};

// 3. Aplicar a todos los elementos interactivos
function initAudio() {
    const targets = document.querySelectorAll('.nav-link, .btn-cta, .btn-book, .logo, .hotel-card, .package-card');
    
    targets.forEach(target => {
        target.style.pointerEvents = 'auto'; // Asegura que detecte el mouse
        target.addEventListener('mouseenter', playHover);
    });
}

// Ejecutar después de que la página cargue
window.addEventListener('DOMContentLoaded', initAudio);

// También ejecutamos cada vez que se renderice contenido nuevo (Hoteles/Paquetes)
const originalRender = renderContent;
renderContent = function() {
    originalRender();
    initAudio(); 
};


// --- SISTEMA DE ARRANQUE FORZADO DUNCAN ---
const music = document.getElementById('loading-music');

// Función que "despierta" el audio
const arrancarAudio = () => {
    if (music.paused) {
        music.play().then(() => {
            // Sube el volumen gradualmente para que sea épico
            let vol = 0;
            music.volume = 0;
            const fadeIn = setInterval(() => {
                if (vol < 0.4) {
                    vol += 0.05;
                    music.volume = vol;
                } else {
                    clearInterval(fadeIn);
                }
            }, 100);
        }).catch(err => console.log("Navegador bloqueando... esperando interacción."));
    }
};

// Escucha CUALQUIER movimiento para soltar el sonido
window.addEventListener('mousemove', arrancarAudio, { once: true });
window.addEventListener('touchstart', arrancarAudio, { once: true });
window.addEventListener('mousedown', arrancarAudio, { once: true });
window.addEventListener('keydown', arrancarAudio, { once: true });

// --- LÓGICA DE LA BARRA Y APAGADO ---
window.addEventListener('DOMContentLoaded', () => {
    const progressBar = document.getElementById('progress-bar');
    const loadPercentage = document.getElementById('load-percentage');
    const loaderWrapper = document.getElementById('loader-wrapper');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 4) + 1;
        
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // Cuando termina la carga, desvanecemos la música
            let fadeOut = setInterval(() => {
                if (music.volume > 0.05) {
                    music.volume -= 0.05;
                } else {
                    music.pause();
                    clearInterval(fadeOut);
                    // Ocultamos el loader solo cuando el sonido calla
                    if(loaderWrapper) loaderWrapper.classList.add('loader-hidden');
                }
            }, 100);
        }

        if(progressBar) progressBar.style.width = progress + '%';
        if(loadPercentage) loadPercentage.innerText = progress + '%';
    }, 70);
});