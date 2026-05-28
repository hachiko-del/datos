document.addEventListener('DOMContentLoaded', () => {
    // Verificar si el usuario ha iniciado sesion
    const isAdmin = localStorage.getItem('isAdmin');

    // Si no es admin, lo expulsamos de vuelta al index
    if (!isAdmin || isAdmin !== 'true') {
        window.location.href = 'index.html';
    }

    // Funcionalidad de Cerrar Sesion
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            // Elimina la sesion guardada
            localStorage.removeItem('isAdmin');
            // Redirige
            window.location.href = 'index.html';
        });
    }

    // Leer y Mostrar Estadísticas
    const kpiVisitas = document.getElementById('kpi-visitas');
    const kpiSugerencias = document.getElementById('kpi-sugerencias');
    const kpiArchivos = document.getElementById('kpi-archivos');
    const containerSug = document.getElementById('lista-sugerencias');
    
    let visitas = localStorage.getItem('pageViews') || 0;
    if(kpiVisitas) kpiVisitas.innerText = visitas;
    
    let arraySug = JSON.parse(localStorage.getItem('sugerencias') || '[]');
    if(kpiSugerencias) kpiSugerencias.innerText = arraySug.length;
    
    let archivosCount = JSON.parse(localStorage.getItem('archivosSemanales') || '[]').length;
    if(kpiArchivos) kpiArchivos.innerText = archivosCount;
    
    // Pintar Sugerencias recibidas
    window.renderSugerencias = function() {
        let arraySug = JSON.parse(localStorage.getItem('sugerencias') || '[]');
        if(kpiSugerencias) kpiSugerencias.innerText = arraySug.length;
        
        if(containerSug) {
            if(arraySug.length === 0) {
                containerSug.innerHTML = '<p>No hay mensajes nuevos.</p>';
            } else {
                let html = '';
                arraySug.forEach((sug, index) => {
                    html += `
                    <div style="background:rgba(0,0,0,0.4); padding:20px; border-radius:10px; border-left:4px solid var(--primary);">
                        <h3 style="margin-bottom:10px; display:flex; justify-content:space-between; flex-wrap:wrap;">
                            <span>👤 De: <span style="color:var(--primary);">${sug.nombre}</span></span>
                            <span style="font-size:0.8em; color:var(--text-muted);">${sug.fecha}</span>
                        </h3>
                        <p style="font-style:italic; margin-bottom:15px; line-height:1.5;">"${sug.mensaje}"</p>
                        
                        ${sug.respuesta ? 
                            `<div style="background:rgba(255,255,255,0.05); padding:10px; border-radius:5px; margin-bottom:15px; border-left:2px solid var(--secondary); font-size:0.95em;">
                                <strong style="color:var(--secondary);">💬 Tu respuesta:</strong><br>${sug.respuesta}
                            </div>` : 
                            ''}
                        
                        <div style="display:flex; gap:10px;">
                            <button onclick="responderSugerencia(${index})" class="btn-primary" style="padding:5px 15px; font-size:0.8em;">${sug.respuesta ? 'Editar Respuesta' : 'Responder'}</button>
                            <button onclick="eliminarSugerencia(${index})" class="btn-primary" style="padding:5px 15px; font-size:0.8em; background:rgba(255,0,0,0.1); border-color:#ff4444; color:#ff4444; box-shadow:none;">Eliminar</button>
                        </div>
                    </div>
                    `;
                });
                containerSug.innerHTML = html;
            }
        }
    };
    
    renderSugerencias();

    // ---- ARCHIVOS POR SEMANA ----
    const SEMANAS = ['s1','s2','s3','s4','s5','s6','s7','s8'];

    // Auto-limpiar archivos > 7 dias
    SEMANAS.forEach(function(s) {
        let arr = JSON.parse(localStorage.getItem('archivos_'+s) || '[]');
        const ahora = Date.now();
        const semana = 7*24*60*60*1000;
        const filtrado = arr.filter(a => (ahora - a.fecha) < semana);
        if(filtrado.length !== arr.length) localStorage.setItem('archivos_'+s, JSON.stringify(filtrado));
    });

    // Conectar cada input a su semana
    SEMANAS.forEach(function(s) {
        const inp = document.getElementById('file'+s.toUpperCase());
        if(!inp) return;
        inp.addEventListener('change', function(e) {
            const files = e.target.files;
            if(!files.length) return;

            let pending = files.length;
            let arr = JSON.parse(localStorage.getItem('archivos_'+s) || '[]');

            for(let i=0; i<files.length; i++) {
                (function(file) {
                    const MAX = 4 * 1024 * 1024; // 4 MB limit for preview
                    const meta = {
                        nombre: file.name,
                        tamano: (file.size/1024).toFixed(1)+' KB',
                        fecha: Date.now(),
                        fechaStr: new Date().toLocaleDateString(),
                        tipo: file.type,
                        dataUrl: null
                    };

                    if(file.size <= MAX) {
                        const reader = new FileReader();
                        reader.onload = function(ev) {
                            meta.dataUrl = ev.target.result;
                            arr.push(meta);
                            pending--;
                            if(pending === 0) {
                                try {
                                    localStorage.setItem('archivos_'+s, JSON.stringify(arr));
                                } catch(err) {
                                    // Storage full — save without dataUrl
                                    arr[arr.length-1].dataUrl = null;
                                    localStorage.setItem('archivos_'+s, JSON.stringify(arr));
                                }
                                renderSemana(s);
                                updateKpiArchivos();
                            }
                        };
                        reader.readAsDataURL(file);
                    } else {
                        // File too large — store metadata only
                        arr.push(meta);
                        pending--;
                        if(pending === 0) {
                            localStorage.setItem('archivos_'+s, JSON.stringify(arr));
                            renderSemana(s);
                            updateKpiArchivos();
                        }
                    }
                })(files[i]);
            }
            inp.value = '';
        });
    });

    // Render individual semana
    window.renderSemana = function(s) {
        const cont = document.getElementById('files-'+s);
        const count = document.getElementById('count-'+s);
        if(!cont) return;
        let arr = JSON.parse(localStorage.getItem('archivos_'+s) || '[]');
        if(count) count.textContent = arr.length ? arr.length+' archivo'+(arr.length>1?'s':'')+' subido'+(arr.length>1?'s':'') : '';
        if(!arr.length) { cont.innerHTML = '<p style="font-size:0.78rem;opacity:0.45;letter-spacing:1px;">▸ Sin archivos</p>'; return; }
        cont.innerHTML = arr.map((a,i) => {
            const isImg = a.tipo && a.tipo.startsWith('image/') && a.dataUrl;
            return `
            <div class="file-item" style="align-items: flex-start; gap: 15px;">
              ${isImg ? `<img src="${a.dataUrl}" onclick="verArchivo('${s}',${i})" style="width:50px;height:50px;border-radius:8px;object-fit:cover;cursor:pointer;border:1px solid rgba(0,245,255,0.3);box-shadow:0 0 10px rgba(0,245,255,0.1);">` : `<div style="font-size:1.8rem;width:50px;height:50px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.05);border-radius:8px;">📄</div>`}
              <div style="flex:1;min-width:0;">
                <div class="file-name" style="margin-bottom:4px;">${a.nombre}</div>
                <div class="file-meta">
                  <span class="file-badge">💾 ${a.tamano}</span>
                  <span class="file-badge">📅 ${a.fechaStr}</span>
                  ${a.dataUrl ? '<span class="file-badge" style="background:rgba(0,255,136,0.12);border-color:rgba(0,255,136,0.3);color:#00ff88;">✓ Visualizable</span>' : ''}
                </div>
                <div style="display:flex;gap:8px;margin-top:10px;">
                  ${a.dataUrl ? `<button onclick="verArchivo('${s}',${i})" style="padding:6px 14px;font-size:0.8rem;background:rgba(0,245,255,0.15);color:#00f5ff;border:1px solid rgba(0,245,255,0.4);border-radius:6px;cursor:pointer;font-family:'Rajdhani',sans-serif;font-weight:700;transition:all 0.3s;" onmouseover="this.style.background='rgba(0,245,255,0.3)';this.style.transform='translateY(-1px)'" onmouseout="this.style.background='rgba(0,245,255,0.15)';this.style.transform='none'">👁 VER DIRECTO</button>` : ''}
                  <button class="btn-del-file" onclick="eliminarArchivoSemana('${s}',${i})" style="padding:6px 14px;font-size:0.8rem;">✕ BORRAR</button>
                </div>
              </div>
            </div>`;
        }).join('');
    };

    // Render todas las semanas
    window.renderTodasSemanas = function() {
        SEMANAS.forEach(s => renderSemana(s));
        updateKpiArchivos();
    };

    function updateKpiArchivos() {
        const kpiA = document.getElementById('kpi-archivos');
        if(!kpiA) return;
        let total = 0;
        SEMANAS.forEach(s => { total += JSON.parse(localStorage.getItem('archivos_'+s)||'[]').length; });
        kpiA.innerText = total;
    }

    renderTodasSemanas();

});

// Eliminar archivo de una semana
window.eliminarArchivoSemana = function(s, index) {
    let arr = JSON.parse(localStorage.getItem('archivos_'+s) || '[]');
    arr.splice(index,1);
    localStorage.setItem('archivos_'+s, JSON.stringify(arr));
    if(window.renderSemana) renderSemana(s);
    const kpiA = document.getElementById('kpi-archivos');
    if(kpiA) {
        let total=0;
        ['s1','s2','s3','s4','s5','s6','s7','s8'].forEach(k=>{ total+=JSON.parse(localStorage.getItem('archivos_'+k)||'[]').length; });
        kpiA.innerText=total;
    }
};

// Borrar todos los archivos de todas las semanas
window.borrarTodosPorSemana = function() {
    if(!confirm('¿Borrar TODOS los archivos de todas las semanas?')) return;
    ['s1','s2','s3','s4','s5','s6','s7','s8'].forEach(s => localStorage.removeItem('archivos_'+s));
    if(window.renderTodasSemanas) renderTodasSemanas();
    alert('Todos los archivos han sido eliminados.');
};

// Borrar archivos de UNA sola semana
window.borrarSemana = function(s) {
    const numeros = {'s1':'1','s2':'2','s3':'3','s4':'4','s5':'5','s6':'6','s7':'7','s8':'8'};
    if(!confirm('¿Borrar todos los archivos de la Semana '+numeros[s]+'?')) return;
    localStorage.removeItem('archivos_'+s);
    if(window.renderSemana) renderSemana(s);
    const kpiA = document.getElementById('kpi-archivos');
    if(kpiA) {
        let total=0;
        ['s1','s2','s3','s4','s5','s6','s7','s8'].forEach(k=>{ total+=JSON.parse(localStorage.getItem('archivos_'+k)||'[]').length; });
        kpiA.innerText=total;
    }
};

// Ver/previsualizar archivo
window.verArchivo = function(s, index) {
    const arr = JSON.parse(localStorage.getItem('archivos_'+s) || '[]');
    const a = arr[index];
    if(!a || !a.dataUrl) return;

    // Create or reuse viewer modal
    let modal = document.getElementById('fileViewerModal');
    if(!modal) {
        modal = document.createElement('div');
        modal.id = 'fileViewerModal';
        modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.88);backdrop-filter:blur(12px);display:flex;flex-direction:column;justify-content:center;align-items:center;padding:20px;';
        modal.innerHTML = `
            <div style="max-width:860px;width:100%;background:linear-gradient(135deg,rgba(5,0,40,0.95),rgba(3,0,25,0.98));border:1px solid rgba(0,245,255,0.2);border-radius:18px;overflow:hidden;position:relative;box-shadow:0 20px 60px rgba(0,0,0,0.7);">
                <div style="padding:16px 22px;border-bottom:1px solid rgba(0,245,255,0.15);display:flex;justify-content:space-between;align-items:center;background:rgba(0,245,255,0.04);">
                    <div id="fvTitle" style="font-family:'Orbitron',sans-serif;font-size:0.9rem;color:#00f5ff;letter-spacing:1px;word-break:break-all;"></div>
                    <button onclick="document.getElementById('fileViewerModal').style.display='none'" style="background:rgba(255,0,80,0.15);border:1px solid rgba(255,0,80,0.4);color:#ff4466;width:34px;height:34px;border-radius:8px;cursor:pointer;font-size:1.1rem;flex-shrink:0;margin-left:12px;transition:all 0.3s;" onmouseover="this.style.background='rgba(255,0,80,0.35)'" onmouseout="this.style.background='rgba(255,0,80,0.15)'">✕</button>
                </div>
                <div id="fvBody" style="padding:20px;max-height:72vh;overflow:auto;display:flex;justify-content:center;align-items:flex-start;"></div>
            </div>`;
        document.body.appendChild(modal);
        modal.addEventListener('click', function(e){ if(e.target===modal) modal.style.display='none'; });
    }

    document.getElementById('fvTitle').textContent = '👁 ' + a.nombre;
    const body = document.getElementById('fvBody');
    const tipo = a.tipo || '';

    if(tipo.startsWith('image/')) {
        body.innerHTML = `<img src="${a.dataUrl}" style="max-width:100%;max-height:65vh;border-radius:10px;object-fit:contain;box-shadow:0 0 40px rgba(0,245,255,0.15);">`;
    } else if(tipo === 'application/pdf') {
        body.innerHTML = `<iframe src="${a.dataUrl}" style="width:100%;height:65vh;border:none;border-radius:8px;"></iframe>`;
    } else if(tipo.startsWith('video/')) {
        body.innerHTML = `<video src="${a.dataUrl}" controls style="max-width:100%;max-height:65vh;border-radius:10px;"></video>`;
    } else if(tipo.startsWith('audio/')) {
        body.innerHTML = `<audio src="${a.dataUrl}" controls style="width:100%;margin-top:20px;"></audio>`;
    } else if(tipo.startsWith('text/')) {
        // Decode base64 text
        try {
            const text = atob(a.dataUrl.split(',')[1]);
            body.innerHTML = `<pre style="white-space:pre-wrap;word-break:break-all;color:rgba(255,255,255,0.85);font-size:0.85rem;max-height:65vh;overflow:auto;padding:10px;">${text.replace(/</g,'&lt;')}</pre>`;
        } catch(e) {
            body.innerHTML = '<p style="color:rgba(255,255,255,0.5);">No se puede previsualizar este archivo de texto.</p>';
        }
    } else {
        body.innerHTML = `
            <div style="text-align:center;padding:30px;">
                <div style="font-size:3rem;margin-bottom:12px;">📄</div>
                <p style="color:rgba(255,255,255,0.6);margin-bottom:20px;">Este tipo de archivo no tiene vista previa directa.</p>
                <a href="${a.dataUrl}" download="${a.nombre}" style="background:linear-gradient(135deg,#00f5ff,#bf00ff);color:#000;padding:12px 24px;border-radius:10px;font-weight:700;text-decoration:none;font-family:'Rajdhani',sans-serif;letter-spacing:1px;">⬇ Descargar Archivo</a>
            </div>`;
    }

    modal.style.display = 'flex';
};
window.responderSugerencia = function(index) {
    let arraySug = JSON.parse(localStorage.getItem('sugerencias') || '[]');
    let rpta = prompt("Escribe tu respuesta a " + arraySug[index].nombre + ":", arraySug[index].respuesta || "");
    if(rpta !== null && rpta.trim() !== '') {
        arraySug[index].respuesta = rpta;
        localStorage.setItem('sugerencias', JSON.stringify(arraySug));
        if(window.renderSugerencias) window.renderSugerencias();
    }
};

window.eliminarSugerencia = function(index) {
    if(confirm("¿Estás seguro de que deseas eliminar este mensaje para siempre?")) {
        let arraySug = JSON.parse(localStorage.getItem('sugerencias') || '[]');
        arraySug.splice(index, 1);
        localStorage.setItem('sugerencias', JSON.stringify(arraySug));
        if(window.renderSugerencias) window.renderSugerencias();
    }
};

// Funcionalidad global de Tabs
window.verTab = function(tabId, btn) {
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(t => t.style.display = 'none');
    
    const btns = document.querySelectorAll('.menu-btn:not(.logout-btn)');
    btns.forEach(b => b.classList.remove('active'));
    
    document.getElementById('tab-' + tabId).style.display = 'block';
    if(btn) btn.classList.add('active');
};

// Funcionalidad global de Temas (Configuración)
window.cambiarTema = function(themeObj) {
    localStorage.setItem('selectedTheme', JSON.stringify(themeObj));
    // Aplica temporalmente en panel también para visualizarlo
    for(let key in themeObj) {
        document.documentElement.style.setProperty(key, themeObj[key]);
    }
    alert("¡Tema actualizado globalmente con éxito!");
};

// Funcionalidad para borrar archivos manualmente
window.borrarArchivosSemanales = function() {
    if(confirm('¿Estás seguro de que deseas borrar todos los archivos de inmediato?')) {
        localStorage.removeItem('archivosSemanales');
        if(window.renderArchivos) window.renderArchivos();
        alert('Todos los archivos han sido borrados.');
    }
};

window.eliminarArchivoUnico = function(index) {
    let archivos = JSON.parse(localStorage.getItem('archivosSemanales') || '[]');
    archivos.splice(index, 1);
    localStorage.setItem('archivosSemanales', JSON.stringify(archivos));
    if(window.renderArchivos) window.renderArchivos();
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
