/* --- GLOBAL THEME & VISITS --- */
(function () {
    // Solo contar si estamos en el index
    if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname.indexOf('.html') === -1) {
        if (!sessionStorage.getItem('countedView')) {
            let views = localStorage.getItem('pageViews') || 0;
            localStorage.setItem('pageViews', parseInt(views) + 1);
            sessionStorage.setItem('countedView', '1');
        }
    }
    // Leer tema
    const themeStr = localStorage.getItem('selectedTheme');
    if (themeStr) {
        try {
            const theme = JSON.parse(themeStr);
            for (let key in theme) {
                document.documentElement.style.setProperty(key, theme[key]);
            }
        } catch (e) { }
    }
})();

/* --- INTERACTIVE STARFIELD BACKGROUND --- */
(function () {
    const c = document.getElementById('stars-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    let stars = [];
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    function resize() {
        c.width = window.innerWidth;
        c.height = window.innerHeight;
    }

    function initStars() {
        stars = [];
        const count = Math.min(250, Math.floor((c.width * c.height) / 6000));
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * c.width,
                y: Math.random() * c.height,
                r: Math.random() * 1.5 + 0.3,
                depth: Math.random() * 0.7 + 0.1,
                alpha: Math.random(),
                speed: Math.random() * 0.008 + 0.002,
                twinkle: Math.random() * Math.PI * 2,
                color: Math.random() > 0.85 ? 'rgba(0, 245, 255, ' : Math.random() > 0.90 ? 'rgba(191, 0, 255, ' : 'rgba(255, 255, 255, '
            });
        }
    }

    window.addEventListener('mousemove', (e) => {
        mouse.targetX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
        mouse.targetY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    });

    window.addEventListener('touchmove', (e) => {
        if(e.touches.length > 0) {
            mouse.targetX = (e.touches[0].clientX - window.innerWidth / 2) / (window.innerWidth / 2);
            mouse.targetY = (e.touches[0].clientY - window.innerHeight / 2) / (window.innerHeight / 2);
        }
    });

    function draw() {
        ctx.clearRect(0, 0, c.width, c.height);

        mouse.x += (mouse.targetX - mouse.x) * 0.08;
        mouse.y += (mouse.targetY - mouse.y) * 0.08;

        stars.forEach(s => {
            s.twinkle += s.speed;
            const currentAlpha = Math.max(0.2, 0.4 + Math.sin(s.twinkle) * 0.6);
            
            let renderX = s.x - (mouse.x * 40 * s.depth);
            let renderY = s.y - (mouse.y * 40 * s.depth);

            if (renderX < 0) renderX += c.width;
            if (renderX > c.width) renderX -= c.width;
            if (renderY < 0) renderY += c.height;
            if (renderY > c.height) renderY -= c.height;

            ctx.beginPath();
            ctx.arc(renderX, renderY, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.color + currentAlpha + ')';
            ctx.fill();
        });

        if (mouse.x !== 0 || mouse.y !== 0) {
            const actualMouseX = (mouse.x * (window.innerWidth / 2)) + (window.innerWidth / 2);
            const actualMouseY = (mouse.y * (window.innerHeight / 2)) + (window.innerHeight / 2);
            const gradient = ctx.createRadialGradient(actualMouseX, actualMouseY, 0, actualMouseX, actualMouseY, 150);
            gradient.addColorStop(0, 'rgba(0, 245, 255, 0.04)');
            gradient.addColorStop(0.5, 'rgba(191, 0, 255, 0.02)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(actualMouseX, actualMouseY, 150, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', () => {
        resize();
        initStars();
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            resize();
            initStars();
            draw();
        });
    } else {
        resize();
        initStars();
        draw();
    }
})();


document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('loginBtn');
    const modal = document.getElementById('loginModal');
    const closeBtn = document.getElementById('closeModal');
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');

    // Abre el modal
    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.add('active');
        errorMsg.style.display = 'none';
        loginForm.reset();
    });

    // Cierra el modal
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    // Cierra modal al hacer clic afuera
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    // Manejar el login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        // Validacion estetica
        if (user === '72049325' && pass === '280624') {
            // Guarda estado en localStorage
            localStorage.setItem('isAdmin', 'true');
            // Redirige al panel
            window.location.href = 'admin.html';
        } else {
            errorMsg.style.display = 'block';
        }
    });

    // Cerrar modal de tareas
    const tasksModal = document.getElementById('tasksModal');
    const closeTasksBtn = document.getElementById('closeTasksModal');

    if (closeTasksBtn && tasksModal) {
        closeTasksBtn.addEventListener('click', () => {
            tasksModal.classList.remove('active');
        });

        tasksModal.addEventListener('click', (e) => {
            if (e.target === tasksModal) {
                tasksModal.classList.remove('active');
            }
        });
    }

    // Modal Sugerencias
    const sugFab = document.getElementById('sugerenciaFab');
    const sugModal = document.getElementById('sugModal');
    const closeSug = document.getElementById('closeSugModal');
    const sugForm = document.getElementById('sugForm');

    if (sugFab && sugModal) {
        sugFab.addEventListener('click', () => sugModal.classList.add('active'));
        closeSug.addEventListener('click', () => sugModal.classList.remove('active'));
        sugForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nom = document.getElementById('sugNombre').value;
            const msj = document.getElementById('sugMensaje').value;

            let arr = JSON.parse(localStorage.getItem('sugerencias') || '[]');
            arr.push({ nombre: nom, mensaje: msj, fecha: new Date().toLocaleDateString() });
            localStorage.setItem('sugerencias', JSON.stringify(arr));

            alert('¡Sugerencia enviada correctamente!');
            sugForm.reset();
            sugModal.classList.remove('active');
        });
    }

    // --- SCROLL REVEAL ANIMATION ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.project-card, .hero h1, .hero p, .section-title').forEach(el => {
        revealObserver.observe(el);
    });
});

// Datos de ejemplo para las tareas de cada semana
const datosSemanas = {
    'Semana 1': [
        { 
            tarea: 'Mapa Conceptual sobre Fundamentos', 
            enlace: 'https://www.canva.com/design/DAHHBpr5Gvw/nMm9XSrg8bU2spAY2yg0Pg/view?embed',
            tipo: 'canva'
        }
    ],
    'Semana 2': [
        { 
            tarea: 'Cuadro Comparativo de DBMS', 
            enlace: 'dbms_semana2.png',
            tipo: 'imagen' 
        },
        { 
            tarea: 'Manual de Instalación', 
            enlace: 'https://view.genially.com/69f27cf68b77c8e97e748cff',
            tipo: 'genially' 
        },
        { 
            tarea: 'Modelado de Datos', 
            imagenes: ['modelado_1.png', 'modelado 2.jpg', 'modelado 3.jpg'],
            tipo: 'galeria' 
        }
    ],
    'Semana 3': [
        { 
            tarea: 'Modelado y Normalización', 
            enlace: 'modelado y normalizacion.png',
            tipo: 'imagen' 
        },
        { 
            tarea: 'Diagrama de Base de Datos 1', 
            enlace: 'diagrama 1.png',
            tipo: 'imagen' 
        },
        { 
            tarea: 'Diagrama de Base de Datos 2', 
            enlace: 'diagrama 2.png',
            tipo: 'imagen' 
        }
    ],
    'Semana 4': [
        { tarea: 'Guía visual de Estilos', enlace: 'https://www.canva.com/' },
        { tarea: 'Borrador del Proyecto', enlace: '#' }
    ],
    'Semana 5': [
        { 
            tarea: 'Resumen del Proyecto', 
            enlace: 'resumen.png',
            tipo: 'imagen' 
        }
    ],
    'Semana 6': [
        { tarea: 'Reporte de Errores', enlace: 'https://www.canva.com/' }
    ],
    'Semana 7': [
        { tarea: 'Optimización Final', enlace: 'https://www.canva.com/' }
    ],
    'Semana 8': [
        { tarea: 'Presentación Final del Proyecto', enlace: 'https://www.canva.com/' }
    ]
};

let currentSemana = '';

// Funcion global para abrir las semanas
window.abrirTareas = function (semanaName) {
    currentSemana = semanaName;
    const modal = document.getElementById('tasksModal');
    const title = document.getElementById('tasksModalTitle');
    const bodyContainer = document.getElementById('tasksModalBody');
    const modalContent = document.querySelector('#tasksModal .modal-content');

    if (modal && title && bodyContainer) {
        // Reset modal size
        modalContent.style.maxWidth = "500px";
        modalContent.style.width = "90%";
        
        title.innerText = "Trabajos de la " + semanaName;

        let htmlContent = '<ul style="text-align: left; margin-top: 20px; line-height: 2; padding-left: 20px; list-style-type: none;">';

        const tareas = datosSemanas[semanaName] || [];

        tareas.forEach((t, i) => {
            if (t.tipo === 'imagen') {
                htmlContent += `
                    <li style="margin-bottom: 20px; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid var(--primary);">
                        🖼️ <strong>Trabajo ${i + 1}:</strong> ${t.tarea} <br>
                        <div class="btn-actions">
                            <a href="${t.enlace}" target="_blank" class="btn-view">
                                👁️ Ver
                            </a>
                            <a href="${t.enlace}" download="Cuadro_Comparativo_DBMS.png" class="btn-download">
                                📥 Descargar
                            </a>
                        </div>
                    </li>`;
            } else if (t.tipo === 'genially') {
                htmlContent += `
                    <li style="margin-bottom: 20px; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid var(--secondary);">
                        ✨ <strong>Trabajo ${i + 1}:</strong> ${t.tarea} <br>
                        <div class="btn-actions">
                            <button onclick="embedRecurso('${t.enlace}', '${t.tarea}', 'var(--secondary)')" class="btn-view" style="width:100%; flex:none; cursor:pointer;">
                                🌐 Ver Genially
                            </button>
                        </div>
                    </li>`;
            } else if (t.tipo === 'galeria') {
                htmlContent += `
                    <li style="margin-bottom: 20px; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid var(--gold);">
                        📸 <strong>Trabajo ${i + 1}:</strong> ${t.tarea} <br>
                        <div class="btn-actions">
                            <button onclick='verGaleria(${JSON.stringify(t.imagenes)})' class="btn-view" style="width:100%; flex:none; cursor:pointer;">
                                🖼️ Ver Galería
                            </button>
                        </div>
                    </li>`;
            } else if (t.tipo === 'canva') {
                htmlContent += `
                    <li style="margin-bottom: 20px; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid var(--primary);">
                        🎨 <strong>Trabajo ${i + 1}:</strong> ${t.tarea} <br>
                        <div class="btn-actions">
                            <button onclick="embedRecurso('${t.enlace}', '${t.tarea}', 'var(--primary)')" class="btn-view" style="width:100%; flex:none; cursor:pointer;">
                                🖌️ Ver en la Página
                            </button>
                        </div>
                    </li>`;
            } else {
                htmlContent += `
                    <li style="margin-bottom: 20px; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid rgba(255,126,103,0.3);">
                        📝 <strong>Trabajo ${i + 1}:</strong> ${t.tarea} <br>
                        <a href="${t.enlace}" target="_blank" style="display:inline-block; margin-top: 10px; padding: 6px 12px; background: #FF7E67; color: white; text-decoration: none; border-radius: 6px; font-size: 0.85em; font-weight: bold;">
                            ${t.enlace.includes('canva') ? '🎨 Ver en Canva' : '📥 Descargar Archivo'}
                        </a>
                    </li>`;
            }
        });

        if (tareas.length === 0) {
            htmlContent += '<li>Pronto se subirán los trabajos de esta semana.</li>';
        }

        htmlContent += '</ul>';
        bodyContainer.innerHTML = htmlContent;

        modal.classList.add('active');
    }
};

window.embedRecurso = function(url, titulo, color = 'var(--secondary)') {
    const bodyContainer = document.getElementById('tasksModalBody');
    const modalContent = document.querySelector('#tasksModal .modal-content');
    const title = document.getElementById('tasksModalTitle');

    title.innerText = "Vista: " + titulo;
    modalContent.style.maxWidth = "950px";
    modalContent.style.width = "95%";

    bodyContainer.innerHTML = `
        <div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 100%; background: #000; border-radius: 15px; margin-top: 20px; border: 1px solid ${color}; box-shadow: 0 0 20px rgba(0,245,255,0.2);">
            <iframe src="${url}" frameborder="0" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe>
        </div>
        <button class="btn-primary w-100" style="margin-top: 25px; background: ${color}; color: white;" onclick="abrirTareas(currentSemana)">⬅️ Volver a la lista</button>
    `;
};

window.verGaleria = function(imgs) {
    const bodyContainer = document.getElementById('tasksModalBody');
    const modalContent = document.querySelector('#tasksModal .modal-content');
    const title = document.getElementById('tasksModalTitle');

    title.innerText = "Galería: Modelado de Datos";
    modalContent.style.maxWidth = "800px";
    modalContent.style.width = "95%";

    let galleryHtml = '<div style="display: flex; flex-direction: column; gap: 20px; margin-top: 20px; max-height: 60vh; overflow-y: auto; padding-right: 10px;">';
    imgs.forEach(img => {
        galleryHtml += `<img src="${img}" style="width: 100%; border-radius: 10px; border: 1px solid var(--glass-border); box-shadow: 0 5px 15px rgba(0,0,0,0.5);">`;
    });
    galleryHtml += '</div>';
    galleryHtml += `<button class="btn-primary w-100" style="margin-top: 25px; background: var(--gold); color: black;" onclick="abrirTareas(currentSemana)">⬅️ Volver a la lista</button>`;

    bodyContainer.innerHTML = galleryHtml;
};

/* --- DYNAMIC FLOATING GALAXY ICONS GENERATOR --- */
(function () {
    document.addEventListener('DOMContentLoaded', () => {
        const body = document.body;
        const pageHeight = Math.max(
            body.scrollHeight, body.offsetHeight, 
            document.documentElement.clientHeight, 
            document.documentElement.scrollHeight, 
            document.documentElement.offsetHeight
        );
        const pageWidth = window.innerWidth;
        
        const numGalaxies = Math.min(25, Math.floor(pageHeight / 150)); 
        
        const templates = [
            // Spiral Galaxy
            `<svg viewBox="0 0 100 100" style="width:100%; height:100%;">
                <defs>
                    <radialGradient id="gal1-[ID]" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="var(--primary, #00f5ff)" stop-opacity="1" />
                        <stop offset="40%" stop-color="var(--secondary, #bf00ff)" stop-opacity="0.6" />
                        <stop offset="100%" stop-color="transparent" stop-opacity="0" />
                    </radialGradient>
                </defs>
                <ellipse cx="50" cy="50" rx="40" ry="12" fill="url(#gal1-[ID])" transform="rotate(-25 50 50)" />
                <path d="M 50 50 Q 70 30, 85 45 M 50 50 Q 30 70, 15 55" stroke="var(--primary, #00f5ff)" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.7" stroke-dasharray="1 4" />
                <circle cx="50" cy="50" r="5" fill="#fff" style="filter: drop-shadow(0 0 4px var(--primary, #00f5ff));" />
            </svg>`,
            // Ringed Planet / Saturn style
            `<svg viewBox="0 0 100 100" style="width:100%; height:100%;">
                <defs>
                    <linearGradient id="plan1-[ID]" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="var(--secondary, #bf00ff)" />
                        <stop offset="100%" stop-color="var(--pink, #ff006e)" />
                    </linearGradient>
                </defs>
                <ellipse cx="50" cy="50" rx="42" ry="8" fill="none" stroke="rgba(0, 245, 255, 0.4)" stroke-width="4" transform="rotate(-15 50 50)" />
                <ellipse cx="50" cy="50" rx="35" ry="6" fill="none" stroke="rgba(255, 255, 255, 0.8)" stroke-width="2" transform="rotate(-15 50 50)" />
                <circle cx="50" cy="50" r="18" fill="url(#plan1-[ID])" />
                <path d="M 15 59 A 35 6 0 0 0 78 42" fill="none" stroke="rgba(255, 255, 255, 0.8)" stroke-width="2" transform="rotate(-15 50 50)" />
            </svg>`,
            // Constellation / Cluster
            `<svg viewBox="0 0 100 100" style="width:100%; height:100%;">
                <circle cx="20" cy="30" r="3" fill="#fff" opacity="0.9" />
                <circle cx="50" cy="20" r="4" fill="var(--primary, #00f5ff)" opacity="0.8" />
                <circle cx="80" cy="40" r="3" fill="#fff" opacity="0.9" />
                <circle cx="60" cy="70" r="5" fill="var(--secondary, #bf00ff)" opacity="0.8" />
                <circle cx="30" cy="80" r="3" fill="#fff" opacity="0.9" />
                <line x1="20" y1="30" x2="50" y2="20" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
                <line x1="50" y1="20" x2="80" y2="40" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
                <line x1="80" y1="40" x2="60" y2="70" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
                <line x1="60" y1="70" x2="30" y2="80" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
                <line x1="30" y1="80" x2="20" y2="30" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
            </svg>`,
            // Nebula swirl
            `<svg viewBox="0 0 100 100" style="width:100%; height:100%;">
                <defs>
                    <radialGradient id="neb1-[ID]" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="var(--pink, #ff006e)" stop-opacity="0.8" />
                        <stop offset="60%" stop-color="var(--secondary, #bf00ff)" stop-opacity="0.3" />
                        <stop offset="100%" stop-color="transparent" stop-opacity="0" />
                    </radialGradient>
                </defs>
                <path d="M 50 15 A 35 35 0 1 1 15 50" fill="none" stroke="url(#neb1-[ID])" stroke-width="12" stroke-linecap="round" opacity="0.6" style="filter: blur(4px);" />
                <circle cx="50" cy="50" r="10" fill="#fff" opacity="0.4" style="filter: blur(2px);" />
            </svg>`
        ];

        for (let i = 0; i < numGalaxies; i++) {
            const container = document.createElement('div');
            container.className = 'floating-galaxy-icon';
            
            const templateIdx = Math.floor(Math.random() * templates.length);
            const template = templates[templateIdx].replace(/\[ID\]/g, i);
            
            container.innerHTML = template;
            
            const size = Math.floor(Math.random() * 60) + 30; 
            const posX = Math.floor(Math.random() * (pageWidth - size - 40)) + 20;
            const posY = Math.floor(Math.random() * (pageHeight - size - 100)) + 50; 
            const opacity = (Math.random() * 0.18) + 0.08; 
            const rotDuration = Math.floor(Math.random() * 40) + 30; 
            const floatDuration = Math.floor(Math.random() * 12) + 8; 

            container.style.cssText = `
                position: absolute;
                left: ${posX}px;
                top: ${posY}px;
                width: ${size}px;
                height: ${size}px;
                opacity: ${opacity};
                z-index: 1;
                pointer-events: none;
                animation: galaxyFloat ${floatDuration}s ease-in-out infinite alternate;
            `;
            
            if(container.firstChild) {
                container.firstChild.style.animation = `galaxyRotate ${rotDuration}s linear infinite`;
            }
            
            body.appendChild(container);
        }
    });
})();