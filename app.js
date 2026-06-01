/* ==========================================================================
   APP.JS - LÓGICA TRIDIMENSIONAL Y DE SIMULACIÓN
   Implementa Three.js, partículas de nebulosas, texturas procedurales, órbitas
   keplerianas, cinemática de cámara, audio procedural y vinculación de UI.
   ========================================================================== */

// 1. Datos Científicos de los Cuerpos Celestes (En Español)
const OBJECTS_DATA = {
    "proxima-star": {
        name: "Próxima Centauri",
        badge: "Enana Roja",
        tagline: "Nuestra estrella vecina más cercana",
        description: "Próxima Centauri es una estrella enana roja de tipo M6Ve. Tiene aproximadamente el 12.2% de la masa de nuestro Sol y solo el 15.4% de su radio. A pesar de ser la estrella más cercana al Sistema Solar (4.24 años luz), es demasiado tenue para ser vista a simple vista. Es una estrella fulgurante muy activa magnéticamente, lo que significa que sufre aumentos repentinos y masivos de brillo debido a tormentas solares gigantescas.",
        stats: ["0.122 M☉", "0.154 R☉", "3,042 K", "83 Días"],
        semiMajor: "N/A (Centro)",
        orbitalPeriod: "N/A",
        eccentricity: "N/A",
        habitability: "Inhabitable (Estrella)",
        habitabilityClass: "text-glow-red",
        factTitle: "Una Vecina Activa",
        factDesc: "Próxima Centauri experimenta fulguraciones tan violentas que pueden multiplicar su brillo por 8 en cuestión de minutos, emitiendo ráfagas letales de rayos X y radiación ultravioleta."
    },
    "proxima-d": {
        name: "Próxima Centauri d",
        badge: "Sub-Tierra",
        tagline: "El susurro más cercano y veloz del sistema",
        description: "Descubierto en 2022, Próxima d es uno de los exoplanetas más ligeros jamás encontrados, con solo el 26% de la masa terrestre. Orbita extremadamente cerca de su estrella, a tan solo el 2.9% de la distancia Tierra-Sol (0.029 UA). Debido a esta proximidad extrema, su órbita es increíblemente rápida, tardando solo 5.1 días en completar una vuelta. Su superficie es un páramo estéril calcinado por la intensa radiación térmica de la enana roja.",
        stats: ["0.26 M⊕", "0.81 R⊕", "360 K (+87 °C)", "5.12 Días"],
        semiMajor: "0.0288 UA (4.3 millones km)",
        orbitalPeriod: "5.12 días terrestres",
        eccentricity: "0.04 (Casi circular)",
        habitability: "Ninguna (Demasiado Caliente)",
        habitabilityClass: "text-glow-red",
        factTitle: "Un Peso Pluma Cósmico",
        factDesc: "Próxima d es tan ligero que su gravedad apenas es una cuarta parte de la de la Tierra. El planeta fue detectado usando el método de velocidad radial gracias al instrumento ESPRESSO del VLT."
    },
    "proxima-b": {
        name: "Próxima Centauri b",
        badge: "Análogo Terrestre",
        tagline: "Un mundo potencialmente habitable a la vuelta de la esquina",
        description: "Próxima b es un exoplaneta de tamaño y masa terrestre (1.07 M⊕) que orbita dentro de la zona de habitabilidad de Próxima Centauri. A una distancia de 0.0485 UA, recibe la cantidad de calor justa para que el agua líquida pueda existir en su superficie. Sin embargo, al estar tan cerca de su estrella, está probablemente acoplado por marea (un lado siempre mira al sol y el otro está en oscuridad perpetua) y es bombardeado constantemente por vientos estelares de alta energía.",
        stats: ["1.07 M⊕", "1.03 R⊕", "234 K (-39 °C)", "11.18 Días"],
        semiMajor: "0.0485 UA (7.2 millones km)",
        orbitalPeriod: "11.18 días terrestres",
        eccentricity: "0.02 (Circular)",
        habitability: "Alta (En Zona Habitable)",
        habitabilityClass: "text-glow-green",
        factTitle: "Mundo de Dos Caras",
        factDesc: "Si posee atmósfera, Próxima b podría albergar un 'océano de ojo de buey' en el punto que mira directamente a la estrella, rodeado de glaciares masivos en su hemisferio nocturno perpetuo."
    },
    "proxima-c": {
        name: "Próxima Centauri c",
        badge: "Súper-Tierra",
        tagline: "El gigante gélido en los confines del sistema",
        description: "Próxima c es una súper-Tierra o mini-Neptuno unas 7 veces más masivo que nuestro planeta. Se sitúa mucho más lejos de la estrella, a 1.48 UA (aproximadamente la distancia de Marte al Sol). Al estar tan alejado de una estrella enana roja fría, Próxima c recibe muy poca energía, lo que lo convierte en un mundo extremadamente gélido con temperaturas de hasta 39 K (-234 °C). Algunas hipótesis sugieren que podría estar rodeado de un sistema de anillos de polvo o hielo.",
        stats: ["7.0 M⊕", "2.1 R⊕", "39 K (-234 °C)", "5.2 Años"],
        semiMajor: "1.48 UA (221 millones km)",
        orbitalPeriod: "1,928 días (5.28 años)",
        eccentricity: "0.04",
        habitability: "Ninguna (Desierto de Hielo)",
        habitabilityClass: "text-glow-blue",
        factTitle: "El Anillo de Polvo Lejano",
        factDesc: "Observaciones del radiotelescopio ALMA revelaron cinturones de polvo frío alrededor de Próxima c, lo que sugiere que podría albergar un sistema de anillos similar al de los gigantes gaseosos."
    }
};

// 2. Estado Global de la Aplicación
const state = {
    time: 0,
    timeScale: 1.0,      // 0 = Pausado, 1 = 1x, 10 = 10x, 100 = 100x
    showOrbits: true,
    showGrid: false,
    showGlow: true,
    cameraMode: 'free',  // 'free', 'cinematic', 'orbit'
    focusedObjectId: 'proxima-star',
    soundEnabled: false,
    flareActive: false,
    flareProgress: 0,
    cameraTargetObj: null,
    audioInitialized: false
};

// 3. Variables de Three.js y Sonido
let scene, camera, renderer, controls;
let starMesh, starGlowMesh, starLight;
let planets = {};
let orbitLines = {};
let cosmicGrid;
let starfieldPoints, nebulaClouds = [];
let flareParticles;
let clock = new THREE.Clock();

// Variables de Audio (Web Audio API)
let audioCtx;
let ambientOsc1, ambientOsc2, ambientFilter, ambientGain;
let soundMuteNode;

// ==========================================================================
// 4. Inicialización e Interfaz de Usuario (UI)
// ==========================================================================

window.addEventListener('DOMContentLoaded', () => {
    // Inicializar Motor 3D
    init3D();
    
    // Crear escena visualmente hermosa (estrellas, nebulosas, planetas)
    buildCosmos();
    
    // Vincular Eventos de la Interfaz de Usuario
    setupUIEvents();
    
    // Ocultar cargador tras una breve animación de carga procedural
    simulateLoading();
    
    // Bucle de animación principal
    animate();
});

// Simular barra de carga premium
function simulateLoading() {
    const progressBar = document.getElementById('progress-bar');
    const loader = document.getElementById('loader-overlay');
    let width = 15;
    
    const interval = setInterval(() => {
        if (width >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.classList.add('hidden');
                }, 800);
            }, 300);
        } else {
            width += Math.random() * 15;
            if (width > 100) width = 100;
            progressBar.style.width = width + '%';
        }
    }, 100);
}

// ==========================================================================
// 5. Creación del Entorno 3D (Three.js Core)
// ==========================================================================

function init3D() {
    const canvas = document.getElementById('simulation-canvas');
    
    // Escena
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020208, 0.001);
    
    // Cámara
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.set(0, 35, 75);
    
    // Renderizador WebGL Premium
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    
    // Controles Orbitales Interactivos
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 300;
    controls.minDistance = 3.5;
    controls.enablePan = true;
    
    // Luces
    // Luz Ambiental cósmica sutil (azul/púrpura muy oscura para el lado sombreado)
    const ambientLight = new THREE.AmbientLight(0x0a0c24, 0.4);
    scene.add(ambientLight);
    
    // Luz Puntual en el centro (Próxima Centauri)
    starLight = new THREE.PointLight(0xff5511, 3.5, 300, 1.2);
    scene.add(starLight);
    
    // Escuchar cambios de tamaño
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==========================================================================
// 6. Generación del Cosmos Procedural (Aestética Premium)
// ==========================================================================

function buildCosmos() {
    // A. Fondo de Estrellas (Starfield)
    const starsCount = 4000;
    const starsGeo = new THREE.BufferGeometry();
    const starsPositions = new Float32Array(starsCount * 3);
    const starsColors = new Float32Array(starsCount * 3);
    
    const colorPalette = [
        new THREE.Color(0xffffff), // Blanca
        new THREE.Color(0xaaccff), // Azulada
        new THREE.Color(0xffddaa), // Ámbar/Amarilla
        new THREE.Color(0xff9988)  // Roja fría
    ];
    
    for (let i = 0; i < starsCount; i++) {
        // Distribuir estrellas en una esfera gigante
        const radius = 350 + Math.random() * 600;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        
        starsPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        starsPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        starsPositions[i * 3 + 2] = radius * Math.cos(phi);
        
        // Asignar color aleatorio de la paleta cósmica
        const starColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        starsColors[i * 3] = starColor.r;
        starsColors[i * 3 + 1] = starColor.g;
        starsColors[i * 3 + 2] = starColor.b;
    }
    
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starsColors, 3));
    
    // Crear textura de estrella circular suave
    const starTexture = createCircleTexture('#ffffff', 64);
    
    const starsMaterial = new THREE.PointsMaterial({
        size: 1.5,
        map: starTexture,
        transparent: true,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    
    starfieldPoints = new THREE.Points(starsGeo, starsMaterial);
    scene.add(starfieldPoints);
    
    // B. Nebulosas Espaciales Procedurales (Luz Cósmica)
    const nebulaCount = 5;
    const nebulaColors = [0x5f00a3, 0xa3005f, 0x004da3, 0x00a382];
    
    nebulaColors.forEach((colorHex, idx) => {
        const particleCount = 15;
        const nebulaGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        // Nube centralizada pero dispersa
        const center = new THREE.Vector3(
            (Math.random() - 0.5) * 150,
            (Math.random() - 0.5) * 60,
            (Math.random() - 0.5) * 150
        );
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = center.x + (Math.random() - 0.5) * 80;
            positions[i * 3 + 1] = center.y + (Math.random() - 0.5) * 40;
            positions[i * 3 + 2] = center.z + (Math.random() - 0.5) * 80;
        }
        
        nebulaGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        // Textura suave de nebulosa/humo
        const nebTex = createNebulaSpriteTexture(colorHex);
        
        const nebulaMat = new THREE.PointsMaterial({
            size: 120 + Math.random() * 80,
            map: nebTex,
            transparent: true,
            opacity: 0.12,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const nebPoints = new THREE.Points(nebulaGeo, nebulaMat);
        scene.add(nebPoints);
        nebulaClouds.push(nebPoints);
    });
    
    // C. Rejilla Cósmica (Grid de referencia astrofísica)
    const gridHelper = new THREE.GridHelper(160, 40, 0x00ffff, 0x111133);
    gridHelper.position.y = -0.1;
    gridHelper.material.opacity = 0.15;
    gridHelper.material.transparent = true;
    cosmicGrid = gridHelper;
    // Oculta por defecto según estado inicial
    scene.add(cosmicGrid);
    cosmicGrid.visible = state.showGrid;
    
    // D. Próxima Centauri (Enana Roja Central)
    buildStar();
    
    // E. Generación de Exoplanetas (b, c, d)
    buildPlanets();
    
    // F. Generación del Sistema de Partículas para Fulguraciones (Flares)
    buildFlareSystem();
}

// ==========================================================================
// 7. Generación de Texturas Procedurales en Canvas 2D
// ==========================================================================

// Textura circular suave para estrellas
function createCircleTexture(color, size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    const grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    grad.addColorStop(0, color);
    grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
}

// Textura gaseosa difusa para nebulosas
function createNebulaSpriteTexture(colorHex) {
    const canvas = document.createElement('canvas');
    const size = 128;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    const color = new THREE.Color(colorHex);
    const rgbStr = `${Math.floor(color.r*255)}, ${Math.floor(color.g*255)}, ${Math.floor(color.b*255)}`;
    
    const grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    grad.addColorStop(0, `rgba(${rgbStr}, 1)`);
    grad.addColorStop(0.3, `rgba(${rgbStr}, 0.4)`);
    grad.addColorStop(0.7, `rgba(${rgbStr}, 0.08)`);
    grad.addColorStop(1, `rgba(${rgbStr}, 0)`);
    
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
}

// Genera una textura de plasma animable para Próxima Centauri
function createPlasmaTexture() {
    const canvas = document.createElement('canvas');
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // Crear fondo de plasma detallado con bandas y turbulencia simulada
    ctx.fillStyle = '#ff1a00';
    ctx.fillRect(0, 0, size, size);
    
    // Pintar manchas solares oscuras y líneas de convección magnética
    for (let i = 0; i < 60; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const radius = 10 + Math.random() * 40;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, 'rgba(51, 10, 0, 0.7)');
        grad.addColorStop(0.4, 'rgba(153, 20, 0, 0.3)');
        grad.addColorStop(1, 'rgba(255, 26, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Filamentos incandescentes superpuestos (Rojo-Naranja brillante)
    for (let i = 0; i < 40; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const radius = 15 + Math.random() * 50;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, 'rgba(255, 204, 0, 0.9)');
        grad.addColorStop(0.3, 'rgba(255, 102, 0, 0.5)');
        grad.addColorStop(0.7, 'rgba(204, 15, 0, 0.2)');
        grad.addColorStop(1, 'rgba(204, 15, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

// Textura de Próxima d (Mundo basáltico con lava brillante)
function createPlanetDTexture() {
    const canvas = document.createElement('canvas');
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // Fondo basáltico gris oscuro
    ctx.fillStyle = '#1e1c24';
    ctx.fillRect(0, 0, size, size);
    
    // Grietas volcánicas aleatorias
    ctx.strokeStyle = '#ff3c00';
    ctx.lineWidth = 2.0;
    
    for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * size, Math.random() * size);
        for (let j = 0; j < 5; j++) {
            ctx.lineTo(Math.random() * size, Math.random() * size);
        }
        ctx.shadowColor = '#ff6600';
        ctx.shadowBlur = 10;
        ctx.stroke();
    }
    
    // Áreas de mar de lava
    ctx.shadowBlur = 0;
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const radius = 10 + Math.random() * 35;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, '#ffa600');
        grad.addColorStop(0.4, '#ff3300');
        grad.addColorStop(0.8, '#591100');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI*2);
        ctx.fill();
    }
    
    return new THREE.CanvasTexture(canvas);
}

// Textura de Próxima b (Planeta acoplado por marea: Océano de Ojo de Buey + Glaciares)
function createPlanetBTexture() {
    const canvas = document.createElement('canvas');
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // 1. Hemisferio nocturno gélido (Lado derecho de la textura: glaciares y hielo oscuro)
    ctx.fillStyle = '#060a1c'; // Azul nocturno profundo
    ctx.fillRect(0, 0, size, size);
    
    // Pincelar hielo nocturno (blanco/azul muy suave)
    for (let i = 0; i < 20; i++) {
        const x = size/2 + Math.random() * (size/2);
        const y = Math.random() * size;
        const radius = 30 + Math.random() * 80;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, 'rgba(166, 204, 255, 0.45)');
        grad.addColorStop(0.6, 'rgba(40, 77, 140, 0.15)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI*2);
        ctx.fill();
    }
    
    // 2. Hemisferio diurno (Lado izquierdo de la textura: desierto rojizo + océano en el centro diurno)
    // Fondo de desierto arcilloso rojo/óxido
    ctx.fillStyle = '#7a3e2a';
    ctx.fillRect(0, 0, size/2, size);
    
    // Detalles áridos del desierto
    for (let i = 0; i < 30; i++) {
        const x = Math.random() * (size/2);
        const y = Math.random() * size;
        const radius = 15 + Math.random() * 50;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, '#9c5237');
        grad.addColorStop(0.5, '#5c2d1c');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI*2);
        ctx.fill();
    }
    
    // 3. El Océano de Ojo de Buey (Justo en el punto subestelar, p.ej. en X: 128, Y: 256)
    const subX = 128;
    const subY = 256;
    const oceanRadius = 75;
    
    const oceanGrad = ctx.createRadialGradient(subX, subY, 0, subX, subY, oceanRadius);
    oceanGrad.addColorStop(0, '#00ffd5'); // Centro líquido templado turquesa
    oceanGrad.addColorStop(0.3, '#005b82'); // Océano azul profundo
    oceanGrad.addColorStop(0.7, '#243b35'); // Zonas costeras pantanosas
    oceanGrad.addColorStop(0.9, '#a66953'); // Transición a dunas áridas
    oceanGrad.addColorStop(1, 'transparent');
    
    ctx.fillStyle = oceanGrad;
    ctx.beginPath();
    ctx.arc(subX, subY, oceanRadius, 0, Math.PI*2);
    ctx.fill();
    
    // 4. Anillo de nubes de tormenta en la zona crepuscular (límite diurno/nocturno en X: 256)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 15;
    
    // Nubes sinuosas en el centro
    ctx.beginPath();
    ctx.moveTo(256, 0);
    for (let y = 0; y <= size; y += 40) {
        const cx = 256 + Math.sin(y/20) * 15 + (Math.random()-0.5)*10;
        ctx.lineTo(cx, y);
    }
    ctx.shadowColor = 'white';
    ctx.shadowBlur = 15;
    ctx.stroke();
    ctx.shadowBlur = 0; // Desactivar sombra
    
    return new THREE.CanvasTexture(canvas);
}

// Textura de Próxima c (Mundo gigante helado con franjas gaseosas)
function createPlanetCTexture() {
    const canvas = document.createElement('canvas');
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // Fondo azul gélido
    ctx.fillStyle = '#3a4e8c';
    ctx.fillRect(0, 0, size, size);
    
    // Pintar bandas gaseosas horizontales de diferentes colores y anchos
    const bands = [
        { y: 0, h: 60, col: '#2a3b70' },
        { y: 60, h: 40, col: '#536dbf' },
        { y: 100, h: 80, col: '#7692e6' },
        { y: 180, h: 30, col: '#3a4e8c' },
        { y: 210, h: 90, col: '#8ea6ff' },
        { y: 300, h: 50, col: '#2c3966' },
        { y: 350, h: 70, col: '#536dbf' },
        { y: 420, h: 92, col: '#222b4d' }
    ];
    
    bands.forEach(b => {
        ctx.fillStyle = b.col;
        ctx.fillRect(0, b.y, size, b.h);
        
        // Agregar turbulencias gaseosas en los bordes de la banda
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, b.y + b.h/2);
        for (let x = 0; x <= size; x += 15) {
            ctx.lineTo(x, b.y + b.h/2 + Math.sin(x/10) * 4);
        }
        ctx.stroke();
    });
    
    // Zonas polares más brillantes (glaciares de metano/nitrógeno)
    const northPolarGrad = ctx.createLinearGradient(0, 0, 0, 40);
    northPolarGrad.addColorStop(0, 'rgba(255,255,255,0.6)');
    northPolarGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = northPolarGrad;
    ctx.fillRect(0, 0, size, 40);
    
    const southPolarGrad = ctx.createLinearGradient(0, size, 0, size - 40);
    southPolarGrad.addColorStop(0, 'rgba(255,255,255,0.6)');
    southPolarGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = southPolarGrad;
    ctx.fillRect(0, size - 40, size, 40);
    
    return new THREE.CanvasTexture(canvas);
}

// ==========================================================================
// 8. Construcción de los Cuerpos Celestes (Star & Planets)
// ==========================================================================

function buildStar() {
    // Esfera central de la estrella (Red dwarf)
    const starGeo = new THREE.SphereGeometry(3.0, 64, 64);
    const starTex = createPlasmaTexture();
    
    const starMat = new THREE.MeshBasicMaterial({
        map: starTex,
        color: 0xffaa88
    });
    
    starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.position.set(0, 0, 0);
    scene.add(starMesh);
    
    // Corona atmosférica brillante (Atmosphere Glow)
    const glowGeo = new THREE.SphereGeometry(3.3, 32, 32);
    
    // Corona aditiva simple con desvanecimiento de borde
    const glowMat = new THREE.MeshBasicMaterial({
        color: 0xff3c00,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide
    });
    
    starGlowMesh = new THREE.Mesh(glowGeo, glowMat);
    scene.add(starGlowMesh);
}

function buildPlanets() {
    // Definir configuración visual de los planetas
    const planetConfigs = [
        {
            id: 'proxima-d',
            radius: 0.55,      // Sub-Tierra
            orbitRadius: 10,  // Escalado para visualización
            period: 5.12,
            textureCreator: createPlanetDTexture,
            color: 0xffaa66,
            hasRings: false
        },
        {
            id: 'proxima-b',
            radius: 0.8,       // Análogo terrestre
            orbitRadius: 18,  // Escalado para visualización
            period: 11.18,
            textureCreator: createPlanetBTexture,
            color: 0x99ffcc,
            hasRings: false,
            hasAtmosphere: true
        },
        {
            id: 'proxima-c',
            radius: 1.6,       // Súper-Tierra grande
            orbitRadius: 36,  // Escalado para visualización
            period: 25.0,     // Escalado visual de período
            textureCreator: createPlanetCTexture,
            color: 0x88bbff,
            hasRings: true
        }
    ];
    
    planetConfigs.forEach(cfg => {
        // A. Crear la órbita (Línea elegante)
        const orbitGeo = new THREE.BufferGeometry();
        const orbitVertices = [];
        const segments = 128;
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            orbitVertices.push(cfg.orbitRadius * Math.cos(angle), 0, cfg.orbitRadius * Math.sin(angle));
        }
        
        orbitGeo.setAttribute('position', new THREE.Float32BufferAttribute(orbitVertices, 3));
        
        const orbitMat = new THREE.LineBasicMaterial({
            color: cfg.color,
            transparent: true,
            opacity: 0.25,
            blending: THREE.AdditiveBlending
        });
        
        const orbitLine = new THREE.Line(orbitGeo, orbitMat);
        scene.add(orbitLine);
        orbitLines[cfg.id] = orbitLine;
        
        // B. Crear el grupo pivot para la translación orbital
        const pivot = new THREE.Group();
        scene.add(pivot);
        
        // C. Crear un contenedor local del planeta (planetGroup) para independizar órbita y rotación propia
        const planetGroup = new THREE.Group();
        planetGroup.position.set(cfg.orbitRadius, 0, 0);
        pivot.add(planetGroup);
        
        // D. Crear el cuerpo planetario (Mesh)
        const planetGeo = new THREE.SphereGeometry(cfg.radius, 32, 32);
        const planetTex = cfg.textureCreator();
        
        const planetMat = new THREE.MeshStandardMaterial({
            map: planetTex,
            roughness: 0.85,
            metalness: 0.05
        });
        
        const planetMesh = new THREE.Mesh(planetGeo, planetMat);
        planetMesh.castShadow = true;
        planetMesh.receiveShadow = true;
        planetGroup.add(planetMesh);
        
        let iceRings = null;
        
        // E. Agregar anillos espectaculares de partículas de hielo en Próxima c (Astronómicamente Estables)
        if (cfg.hasRings) {
            // Grupo intermedio para fijar la inclinación sin que los anillos bamboleen con el spin del planeta
            const ringGroup = new THREE.Group();
            ringGroup.rotation.x = Math.PI / 6;   // 30 grados de inclinación axial
            ringGroup.rotation.z = Math.PI / 12;  // 15 grados para el plano visual
            planetGroup.add(ringGroup);
            
            // Crear el sistema de miles de partículas de hielo gélido
            const particleCount = 3600;
            const ringGeo = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            
            const minRadius = cfg.radius * 1.5;
            const maxRadius = cfg.radius * 2.8;
            
            for (let i = 0; i < particleCount; i++) {
                const r = minRadius + Math.random() * (maxRadius - minRadius);
                const angle = Math.random() * Math.PI * 2;
                
                positions[i*3] = r * Math.cos(angle);
                positions[i*3 + 1] = (Math.random() - 0.5) * 0.05; // Espesor vertical mínimo
                positions[i*3 + 2] = r * Math.sin(angle);
                
                // Color blanco de hielo glaseado con matices azulados celestes
                const isBlueTone = Math.random() > 0.45;
                colors[i*3] = isBlueTone ? 0.78 : 0.96;     // R
                colors[i*3 + 1] = isBlueTone ? 0.88 : 0.98; // G
                colors[i*3 + 2] = 1.0;                      // B (azul gélido brillante)
            }
            
            ringGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            ringGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const iceTex = createCircleTexture('#ffffff', 32);
            
            const ringMat = new THREE.PointsMaterial({
                size: 0.07,
                map: iceTex,
                transparent: true,
                opacity: 0.85,
                vertexColors: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            
            iceRings = new THREE.Points(ringGeo, ringMat);
            ringGroup.add(iceRings);
        }
        
        // F. Agregar una atmósfera sutil y brillante para Próxima b
        if (cfg.hasAtmosphere) {
            const atmosGeo = new THREE.SphereGeometry(cfg.radius * 1.08, 32, 32);
            const atmosMat = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.25,
                blending: THREE.AdditiveBlending,
                side: THREE.BackSide
            });
            const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
            planetMesh.add(atmosMesh);
        }
        
        // Guardar referencias
        planets[cfg.id] = {
            mesh: planetMesh,
            group: planetGroup,
            ring: iceRings,
            pivot: pivot,
            config: cfg,
            orbitAngle: Math.random() * Math.PI * 2 // Ángulo inicial aleatorio
        };
    });
}

// ==========================================================================
// 9. Sistema de Fulguraciones Solares (Partículas CME)
// ==========================================================================

function buildFlareSystem() {
    const particleCount = 600;
    const flareGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const directions = [];
    const lifetimes = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
        // Inicializar todas en el centro (dentro del sol)
        positions[i*3] = 0;
        positions[i*3 + 1] = 0;
        positions[i*3 + 2] = 0;
        
        // Dirección tridimensional aleatoria radial
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 6.0 + Math.random() * 12.0;
        
        directions.push(new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.sin(phi) * Math.sin(theta) * speed,
            Math.cos(phi) * speed
        ));
        
        lifetimes[i] = 0.0; // Inactivos
    }
    
    flareGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const flareTex = createCircleTexture('#ff5500', 32);
    const flareMat = new THREE.PointsMaterial({
        size: 2.2,
        map: flareTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        color: 0xff9900
    });
    
    flareParticles = new THREE.Points(flareGeo, flareMat);
    scene.add(flareParticles);
    flareParticles.visible = false;
    
    // Guardar direcciones en objeto para actualizar
    flareParticles.userData = {
        directions: directions,
        lifetimes: lifetimes,
        speeds: directions.map(d => d.length())
    };
}

// Activa el disparo de una gran tormenta solar
function triggerSolarFlare() {
    if (state.flareActive) return;
    
    state.flareActive = true;
    state.flareProgress = 0.0;
    flareParticles.visible = true;
    
    const positions = flareParticles.geometry.attributes.position.array;
    const lifetimes = flareParticles.userData.lifetimes;
    
    // Reiniciar posiciones y tiempos de vida
    for (let i = 0; i < lifetimes.length; i++) {
        positions[i*3] = (Math.random()-0.5) * 1.5;
        positions[i*3 + 1] = (Math.random()-0.5) * 1.5;
        positions[i*3 + 2] = (Math.random()-0.5) * 1.5;
        lifetimes[i] = 0.1 + Math.random() * 0.9; // Tiempos de vida aleatorios
    }
    flareParticles.geometry.attributes.position.needsUpdate = true;
    
    // Efecto de sonido del flare (procedural)
    playSynthFlareSound();
    
    // Destello de luz masivo en el centro
    const originalLightIntensity = starLight.intensity;
    starLight.color.setHex(0xffaa66);
    starLight.intensity = 7.5;
    
    // Toast flotante
    showToast("¡Tormenta Solar masiva en Próxima Centauri!");
    
    // Suavizar el destello
    let flashTimer = 0;
    const flashInterval = setInterval(() => {
        flashTimer += 0.05;
        if (flashTimer >= 1.0) {
            starLight.intensity = originalLightIntensity;
            starLight.color.setHex(0xff5511);
            clearInterval(flashInterval);
        } else {
            // Lerp de vuelta
            starLight.intensity = THREE.MathUtils.lerp(7.5, originalLightIntensity, flashTimer);
        }
    }, 50);
}

// Actualización de partículas del flare solar
function updateSolarFlare(delta) {
    if (!state.flareActive) return;
    
    const positions = flareParticles.geometry.attributes.position.array;
    const directions = flareParticles.userData.directions;
    const lifetimes = flareParticles.userData.lifetimes;
    let anyAlive = false;
    
    for (let i = 0; i < lifetimes.length; i++) {
        if (lifetimes[i] > 0) {
            lifetimes[i] -= delta * 0.45; // Se desvanecen en unos 2 segundos
            
            // Mover partícula radialmente
            positions[i*3] += directions[i].x * delta;
            positions[i*3 + 1] += directions[i].y * delta;
            positions[i*3 + 2] += directions[i].z * delta;
            
            anyAlive = true;
        } else {
            // Ocultar muertas
            positions[i*3] = 9999;
            positions[i*3+1] = 9999;
            positions[i*3+2] = 9999;
        }
    }
    
    flareParticles.geometry.attributes.position.needsUpdate = true;
    
    // Cambiar color/escala del flare
    flareParticles.material.opacity = Math.max(0, 1 - state.flareProgress);
    state.flareProgress += delta * 0.45;
    
    if (!anyAlive || state.flareProgress >= 1.0) {
        state.flareActive = false;
        flareParticles.visible = false;
    }
}

// ==========================================================================
// 10. Web Audio API - Sintetizador de Audio Procedural
// ==========================================================================

function initAudio() {
    if (state.audioInitialized) return;
    
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        
        // Nodo de volumen general silenciable
        soundMuteNode = audioCtx.createGain();
        soundMuteNode.gain.setValueAtTime(state.soundEnabled ? 1.0 : 0.0, audioCtx.currentTime);
        soundMuteNode.connect(audioCtx.destination);
        
        // 1. Sintetizar zumbido cósmico de fondo (Ambient Space Hum)
        ambientOsc1 = audioCtx.createOscillator();
        ambientOsc2 = audioCtx.createOscillator();
        ambientFilter = audioCtx.createBiquadFilter();
        ambientGain = audioCtx.createGain();
        
        ambientOsc1.type = 'triangle';
        ambientOsc1.frequency.setValueAtTime(55.0, audioCtx.currentTime); // Nota La (A1) muy baja
        
        ambientOsc2.type = 'triangle';
        ambientOsc2.frequency.setValueAtTime(55.4, audioCtx.currentTime); // Desafinado sutil para batimiento analógico
        
        ambientFilter.type = 'lowpass';
        ambientFilter.frequency.setValueAtTime(120, audioCtx.currentTime);
        ambientFilter.Q.setValueAtTime(1.0, audioCtx.currentTime);
        
        ambientGain.gain.setValueAtTime(0.04, audioCtx.currentTime); // Súper sutil y agradable
        
        // Conexiones
        ambientOsc1.connect(ambientFilter);
        ambientOsc2.connect(ambientFilter);
        ambientFilter.connect(ambientGain);
        ambientGain.connect(soundMuteNode);
        
        // Iniciar osciladores
        ambientOsc1.start();
        ambientOsc2.start();
        
        // Modulación lenta de filtro (LFO) para sensación orgánica de nebulosa respirando
        const lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        lfo.frequency.value = 0.05; // 20 segundos por ciclo
        lfoGain.gain.value = 40; // Rango de barrido de frecuencia
        
        lfo.connect(lfoGain);
        lfoGain.connect(ambientFilter.frequency);
        lfo.start();
        
        state.audioInitialized = true;
        console.log("Sintetizador Procedural Iniciado Correctamente.");
    } catch(e) {
        console.error("Web Audio API no soportada por el navegador:", e);
    }
}

// Reproduce un timbre acústico futurista tipo Sci-Fi (Chime)
function playSynthChimeSound() {
    if (!state.audioInitialized || !state.soundEnabled) return;
    
    const now = audioCtx.currentTime;
    
    // Crear cadena de osciladores para formar un acorde de séptima flotante
    const notes = [261.63, 329.63, 392.00, 493.88]; // Do4, Mi4, Sol4, Si4 (Cmaj7)
    
    notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 1.5, now); // Transportar una quinta arriba
        
        // Envolvente: ataque rapidísimo, decaimiento largo exponencial
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.06 / notes.length, now + 0.03 + (idx*0.015));
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
        
        osc.connect(gainNode);
        gainNode.connect(soundMuteNode);
        
        osc.start(now);
        osc.stop(now + 2.0);
    });
}

// Reproduce el rugido del flare solar (ruido de barrido y explosión sorda)
function playSynthFlareSound() {
    if (!state.audioInitialized || !state.soundEnabled) return;
    
    const now = audioCtx.currentTime;
    
    // 1. Acorde Sawtooth de baja frecuencia (Rumble)
    const baseFreqs = [45, 67, 90];
    baseFreqs.forEach(freq => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, now);
        filter.frequency.exponentialRampToValueAtTime(30, now + 2.2);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(soundMuteNode);
        
        osc.start(now);
        osc.stop(now + 2.8);
    });
    
    // 2. Ruido blanco barrido (Simula gas solar propagándose)
    // Crear buffer de ruido blanco manualmente
    const bufferSize = audioCtx.sampleRate * 2.0; // 2 segundos
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.Q.value = 4.0;
    noiseFilter.frequency.setValueAtTime(800, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(80, now + 1.8);
    
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.08, now + 0.2);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    
    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(soundMuteNode);
    
    noiseNode.start(now);
    noiseNode.stop(now + 2.2);
}

// Alternar el volumen general
function toggleMute() {
    state.soundEnabled = !state.soundEnabled;
    
    // Asegurar que AudioContext esté activo
    if (state.soundEnabled) {
        initAudio();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }
    
    if (soundMuteNode) {
        const now = audioCtx.currentTime;
        soundMuteNode.gain.linearRampToValueAtTime(state.soundEnabled ? 1.0 : 0.0, now + 0.15);
    }
    
    // Actualizar botones de UI
    const soundOnIcon = document.querySelector('.icon-sound-on');
    const soundOffIcon = document.querySelector('.icon-sound-off');
    
    if (state.soundEnabled) {
        soundOnIcon.classList.remove('hidden');
        soundOffIcon.classList.add('hidden');
        playSynthChimeSound();
    } else {
        soundOnIcon.classList.add('hidden');
        soundOffIcon.classList.remove('hidden');
    }
}

// ==========================================================================
// 11. Mecánicas del Bucle de Animación y Simulación Física
// ==========================================================================

function animate() {
    requestAnimationFrame(animate);
    
    // Calcular delta de tiempo
    const delta = clock.getDelta();
    
    // Avanzar tiempo de simulación basado en la escala de tiempo activa
    if (state.timeScale > 0) {
        // Multiplicar el delta real por la velocidad del simulador
        const timeStep = delta * state.timeScale;
        state.time += timeStep;
        
        // Actualizar visualización del tiempo de simulación (Día actual)
        document.getElementById('simulation-time-display').innerText = `Día de Simulación: ${state.time.toFixed(1)}`;
        
        // A. Órbitas Keplerianas: Rotación y translación de exoplanetas
        Object.keys(planets).forEach(id => {
            const planet = planets[id];
            
            // Velocidad angular inversamente proporcional al período orbital
            // Factor 0.25 para hacer la animación agradable a la vista
            const angularSpeed = (2 * Math.PI / planet.config.period) * 0.25;
            planet.orbitAngle += angularSpeed * timeStep;
            
            // Actualizar posición orbital del grupo del planeta (que contiene al planeta y sus anillos)
            planet.group.position.x = planet.config.orbitRadius * Math.cos(planet.orbitAngle);
            planet.group.position.z = planet.config.orbitRadius * Math.sin(planet.orbitAngle);
            
            // Rotación del planeta sobre su propio eje (día sidéreo)
            if (id === 'proxima-b') {
                // Acoplamiento de marea (Tidally Locked): rota en sentido contrario al actual
                // y con desfase de 270 grados (Math.PI * 1.5) para que el ojo de buey (lado diurno) mire directamente al sol.
                planet.mesh.rotation.y = -planet.orbitAngle + Math.PI * 1.5;
            } else {
                planet.mesh.rotation.y += 1.2 * timeStep;
            }
            
            // Animar la rotación lenta y majestuosa de las partículas en el anillo de hielo
            if (planet.ring) {
                planet.ring.rotation.y += 0.05 * timeStep;
            }
        });
    }
    
    // B. Rotación de Próxima Centauri (Convección de plasma solar)
    if (starMesh) {
        // Rotación muy majestuosa y lenta
        starMesh.rotation.y += 0.05 * delta;
        
        // Animar las coordenadas de la textura de plasma para simular flujo dinámico
        if (starMesh.material.map) {
            starMesh.material.map.offset.x += 0.003 * delta;
            starMesh.material.map.offset.y += 0.001 * delta;
        }
    }
    
    // C. Efecto de Respiración de la Corona (Atmosphere Glow breathing)
    if (starGlowMesh && state.showGlow) {
        starGlowMesh.visible = true;
        const glowScale = 1.0 + Math.sin(Date.now() * 0.0015) * 0.03;
        starGlowMesh.scale.set(glowScale, glowScale, glowScale);
        starGlowMesh.rotation.y -= 0.02 * delta;
    } else if (starGlowMesh) {
        starGlowMesh.visible = false;
    }
    
    // D. Actualizar Partículas del Flare
    updateSolarFlare(delta);
    
    // E. Control Cinemático y Seguimiento de Cámara
    updateCameraMovement(delta);
    
    // Actualizar controles orbitales interactivos
    controls.update();
    
    // Renderizado final
    renderer.render(scene, camera);
}

// Maneja la navegación cinemática y de enfoque de la cámara
function updateCameraMovement(delta) {
    let targetPos = new THREE.Vector3(0, 0, 0); // Foco por defecto: Próxima Centauri
    
    if (state.focusedObjectId !== 'proxima-star') {
        const focusedPlanet = planets[state.focusedObjectId];
        if (focusedPlanet) {
            // Foco en el planeta seleccionado
            // En Three.js, la posición global del objeto hijo se calcula
            // multiplicando por la matriz del pivot, o leyéndola de getWorldPosition
            focusedPlanet.mesh.getWorldPosition(targetPos);
        }
    }
    
    // 1. Suavizar transición del foco de OrbitControls (Target Lerp)
    controls.target.lerp(targetPos, 0.08);
    
    // 2. Modos de Cámara Especiales
    if (state.cameraMode === 'cinematic') {
        // Órbita automatizada cinemática majestuosa
        const radius = (state.focusedObjectId === 'proxima-star') ? 65 : 8;
        const speed = 0.08 * state.time; // Se mueve en función del tiempo del simulador
        
        const destCamX = targetPos.x + radius * Math.cos(speed);
        const destCamZ = targetPos.z + radius * Math.sin(speed);
        const destCamY = targetPos.y + radius * 0.35 * Math.sin(speed * 0.5) + (radius * 0.25);
        
        camera.position.lerp(new THREE.Vector3(destCamX, destCamY, destCamZ), 0.05);
    } else if (state.cameraMode === 'orbit' && state.focusedObjectId !== 'proxima-star') {
        // Modo de seguimiento dinámico: La cámara viaja *junto* al planeta en su órbita,
        // manteniendo una distancia constante para permitir la inspección rotacional de cerca
        const focusedPlanet = planets[state.focusedObjectId];
        if (focusedPlanet) {
            const planetPos = new THREE.Vector3();
            focusedPlanet.mesh.getWorldPosition(planetPos);
            
            // Mantener un offset relativo constante
            const relativeOffset = new THREE.Vector3(0, focusedPlanet.config.radius * 2.2, focusedPlanet.config.radius * 4.5);
            // Rotar el offset para seguir la órbita de forma fluida
            const angle = focusedPlanet.orbitAngle;
            const rotatedOffset = new THREE.Vector3(
                relativeOffset.x * Math.cos(angle) - relativeOffset.z * Math.sin(angle),
                relativeOffset.y,
                relativeOffset.x * Math.sin(angle) + relativeOffset.z * Math.cos(angle)
            );
            
            const destCamPos = planetPos.add(rotatedOffset);
            camera.position.lerp(destCamPos, 0.05);
        }
    }
}

// Vuelo cinematográfico de cámara rápido al pulsar en la barra de navegación
function flyToTarget(targetId) {
    state.focusedObjectId = targetId;
    
    // Cambiar al modo libre si estábamos en órbita para no entrar en bucle de anclaje rígido
    if (state.cameraMode === 'orbit' && targetId === 'proxima-star') {
        state.cameraMode = 'free';
        document.getElementById('camera-mode-select').value = 'free';
    }
    
    let targetPos = new THREE.Vector3(0, 0, 0);
    let cameraOffset = new THREE.Vector3(0, 15, 35); // Vuelo por defecto a la estrella
    
    if (targetId !== 'proxima-star') {
        const planet = planets[targetId];
        if (planet) {
            planet.mesh.getWorldPosition(targetPos);
            // Zoom cercano adaptado al radio del planeta
            const radiusFactor = planet.config.radius * 4.5;
            cameraOffset.set(0, radiusFactor * 0.7, radiusFactor * 1.5);
        }
    }
    
    const targetCameraPos = targetPos.clone().add(cameraOffset);
    
    // Generar animación fly-to lerp rápida usando bucle de tiempo
    let t = 0;
    const interval = setInterval(() => {
        t += 0.06;
        if (t >= 1.0) {
            camera.position.copy(targetCameraPos);
            clearInterval(interval);
        } else {
            // Lerp de posición de cámara
            camera.position.lerp(targetCameraPos, 0.12);
        }
    }, 16);
    
    // Sonido al navegar
    playSynthChimeSound();
}

// ==========================================================================
// 12. Vinculación y Eventos de la Interfaz de Usuario (UI Logic)
// ==========================================================================

function setupUIEvents() {
    // A. Navegación inferior (Cambio de Foco de Planetas)
    const dockItems = document.querySelectorAll('.dock-item');
    dockItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remover activo anterior
            dockItems.forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            
            const target = item.getAttribute('id');
            let objId = '';
            switch (target) {
                case 'nav-star': objId = 'proxima-star'; break;
                case 'nav-d': objId = 'proxima-d'; break;
                case 'nav-b': objId = 'proxima-b'; break;
                case 'nav-c': objId = 'proxima-c'; break;
            }
            
            // Volar la cámara hacia el objetivo
            flyToTarget(objId);
            
            // Actualizar panel lateral informativo
            updateInfoPanel(objId);
        });
    });
    
    // B. Panel de Información Lateral - Cerrar
    document.getElementById('close-sidebar-btn').addEventListener('click', () => {
        document.getElementById('info-panel').classList.add('hidden');
        // Deseleccionar dock visual
        dockItems.forEach(el => el.classList.remove('active'));
        document.getElementById('nav-star').classList.add('active');
        flyToTarget('proxima-star');
    });
    
    // C. Panel de Control - Velocidades del tiempo
    const timeBtns = document.querySelectorAll('.time-btn');
    timeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            timeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const id = btn.getAttribute('id');
            if (id === 'time-pause') state.timeScale = 0.0;
            else if (id === 'time-1x') state.timeScale = 1.0;
            else if (id === 'time-10x') state.timeScale = 10.0;
            else if (id === 'time-100x') state.timeScale = 100.0;
            
            playSynthChimeSound();
        });
    });
    
    // D. Panel de Control - Filtros Visuales Toggles
    document.getElementById('toggle-orbits').addEventListener('change', (e) => {
        state.showOrbits = e.target.checked;
        Object.keys(orbitLines).forEach(id => {
            orbitLines[id].visible = state.showOrbits;
        });
        playSynthChimeSound();
    });
    
    document.getElementById('toggle-grid').addEventListener('change', (e) => {
        state.showGrid = e.target.checked;
        cosmicGrid.visible = state.showGrid;
        playSynthChimeSound();
    });
    
    document.getElementById('toggle-glow').addEventListener('change', (e) => {
        state.showGlow = e.target.checked;
        playSynthChimeSound();
    });
    
    // E. Panel de Control - Selector de Modos de Cámara
    const cameraSelect = document.getElementById('camera-mode-select');
    cameraSelect.addEventListener('change', (e) => {
        state.cameraMode = e.target.value;
        playSynthChimeSound();
    });
    
    // F. Panel de Control - Desatar Fulguración Solar (Flare)
    document.getElementById('flare-btn').addEventListener('click', () => {
        triggerSolarFlare();
    });
    
    // G. Cabecera - Alternar Sonido Cósmico Mute
    document.getElementById('sound-toggle-btn').addEventListener('click', () => {
        toggleMute();
    });
    
    // H. Cabecera - Modal de Ayuda
    const modal = document.getElementById('controls-modal');
    document.getElementById('info-toggle-btn').addEventListener('click', () => {
        modal.classList.remove('hidden');
        if (state.soundEnabled) playSynthChimeSound();
    });
    
    document.getElementById('close-modal-btn').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
    
    document.getElementById('understand-btn').addEventListener('click', () => {
        modal.classList.add('hidden');
        // Inicializar audio de manera segura tras primera interacción explícita del usuario
        if (state.soundEnabled) {
            initAudio();
        }
    });
    
    // Cerrar modal al pulsar fuera de él
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
}

// Actualiza los textos e infografía del panel lateral de forma fluida
function updateInfoPanel(objectId) {
    const data = OBJECTS_DATA[objectId];
    const panel = document.getElementById('info-panel');
    
    if (!data) {
        panel.classList.add('hidden');
        return;
    }
    
    // Ocultar y mostrar con efecto de transición CSS suave
    panel.classList.add('hidden');
    
    setTimeout(() => {
        document.getElementById('obj-type').innerText = data.badge;
        // Asignar clase de borde del badge según tipo
        const badgeEl = document.getElementById('obj-type');
        badgeEl.className = 'object-badge';
        if (objectId === 'proxima-star') badgeEl.style.color = 'var(--color-star)';
        else if (objectId === 'proxima-d') badgeEl.style.color = 'var(--color-planet-d)';
        else if (objectId === 'proxima-b') badgeEl.style.color = 'var(--color-planet-b)';
        else if (objectId === 'proxima-c') badgeEl.style.color = 'var(--color-planet-c)';
        
        document.getElementById('obj-name').innerText = data.name;
        document.getElementById('obj-tagline').innerText = data.tagline;
        document.getElementById('obj-description').innerText = data.description;
        
        // Métricas
        document.getElementById('val-stat-1').innerHTML = data.stats[0];
        document.getElementById('val-stat-2').innerHTML = data.stats[1];
        document.getElementById('val-stat-3').innerHTML = data.stats[2];
        document.getElementById('val-stat-4').innerHTML = data.stats[3];
        
        // Datos orbitales
        document.getElementById('val-semi-major').innerText = data.semiMajor;
        document.getElementById('val-orbital-period').innerText = data.orbitalPeriod;
        document.getElementById('val-eccentricity').innerText = data.eccentricity;
        
        const habEl = document.getElementById('val-habitability');
        habEl.innerText = data.habitability;
        habEl.className = data.habitabilityClass;
        
        // Curiosidad
        document.getElementById('fact-title').innerText = data.factTitle;
        document.getElementById('fact-desc').innerText = data.factDesc;
        
        // Re-mostrar panel informativo animado
        panel.classList.remove('hidden');
    }, 200);
}

// ==========================================================================
// 13. Funciones de Interfaz Auxiliares (Toast & Canvas helpers)
// ==========================================================================

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3500);
}
