// Detectar si es un dispositivo móvil
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
           (window.innerWidth <= 768 && window.innerHeight <= 1024);
}

// Detectar si es un dispositivo táctil
function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// Crear partículas animadas en el fondo (menos en móviles para mejor rendimiento)
function createParticles() {
    const particlesContainer = document.querySelector('.particles');
    const particleCount = isMobileDevice() ? 10 : 20; // Menos partículas en móvil

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 4 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
        
        particlesContainer.appendChild(particle);
    }
}

// Función mejorada para manejar la selección de rol
function selectRole(role) {
    const button = event.target.closest('.role-btn');
    if (!button) return;

    // Prevenir doble clic
    if (button.disabled) return;
    button.disabled = true;

    // Agregar efecto visual de selección
    button.style.transform = 'scale(0.95)';
    
    // Feedback háptico en dispositivos compatibles
    if (navigator.vibrate && isTouchDevice()) {
        navigator.vibrate(50);
    }
    
    setTimeout(() => {
        // Redirigir a la página de login específica del rol
        switch(role) {
            case 'jefe':
                window.location.href = '/login/jefe';
                break;
            case 'conserje':
                window.location.href = '/login/conserje';
                break;
            case 'administrador':
                window.location.href = '/login/administrador';
                break;
            default:
                console.error('Rol no reconocido:', role);
                button.disabled = false;
                button.style.transform = '';
        }
    }, 150);
}

// Manejar cambios de orientación en móviles
function handleOrientationChange() {
    // Pequeño delay para que la orientación se complete
    setTimeout(() => {
        // Forzar recálculo de altura viewport en iOS
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
        
        // Recrear partículas si es necesario
        if (window.innerWidth !== window.lastWidth) {
            const particles = document.querySelectorAll('.particle');
            particles.forEach(p => p.remove());
            createParticles();
            window.lastWidth = window.innerWidth;
        }
    }, 100);
}

// Inicialización cuando carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Configurar altura viewport personalizada para móviles
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
    window.lastWidth = window.innerWidth;
    
    // Crear partículas
    createParticles();
    
    // Configurar efectos según el tipo de dispositivo
    const buttons = document.querySelectorAll('.role-btn');
    
    if (isTouchDevice()) {
        // Para dispositivos táctiles
        buttons.forEach(btn => {
            // Usar eventos touch para mejor responsividad
            btn.addEventListener('touchstart', function(e) {
                e.preventDefault();
                this.style.transform = 'translateY(-2px) scale(0.98)';
            }, { passive: false });
            
            btn.addEventListener('touchend', function(e) {
                e.preventDefault();
                this.style.transform = 'translateY(0) scale(1)';
            }, { passive: false });
        });
    } else {
        // Para dispositivos con mouse
        buttons.forEach(btn => {
            btn.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-3px)';
            });
            
            btn.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });
    }
    
    // Manejar cambios de orientación
    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', handleOrientationChange);
});

// Efecto de ondas mejorado para todos los dispositivos
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('role-btn') || e.target.closest('.role-btn')) {
        const button = e.target.classList.contains('role-btn') ? e.target : e.target.closest('.role-btn');
        
        const ripple = document.createElement('div');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.position = 'absolute';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.background = 'rgba(255, 255, 255, 0.3)';
        ripple.style.borderRadius = '50%';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.pointerEvents = 'none';
        ripple.style.zIndex = '1';
        
        button.style.position = 'relative';
        button.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.remove();
            }
        }, 600);
    }
});

// Manejar eventos touch para evitar scroll no deseado
document.addEventListener('touchmove', function(e) {
    if (e.target.classList.contains('role-btn') || e.target.closest('.role-btn')) {
        e.preventDefault();
    }
}, { passive: false });

// Agregar animación de ondas dinámicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
    
    /* Mejorar experiencia táctil */
    .role-btn {
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
    }
    
    /* Usar viewport units personalizado para móviles */
    body {
        min-height: 100vh;
        min-height: calc(var(--vh, 1vh) * 100);
    }
`;
document.head.appendChild(style);

// Optimización de rendimiento: pausar animaciones cuando la página no está visible
document.addEventListener('visibilitychange', function() {
    const particles = document.querySelectorAll('.particle');
    if (document.hidden) {
        particles.forEach(p => p.style.animationPlayState = 'paused');
    } else {
        particles.forEach(p => p.style.animationPlayState = 'running');
    }
});