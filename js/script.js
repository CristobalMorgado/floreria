/* ==========================================================================
   HAPPY FLOWER - COMPORTAMIENTOS DINÁMICOS VANILLA JS
   Funcionalidades interactivas nativas enfocadas en UX, accesibilidad y conversión.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. SISTEMA INTELIGENTE DE IMÁGENES CON FALLBACK AUTOMÁTICO
  // Permite tener las rutas locales en el HTML listas para producción, 
  // pero si la carpeta /images/ está vacía en local, carga fotos premium de Unsplash.
  const initImageFallbacks = () => {
    const images = document.querySelectorAll('img[data-local-src]');
    
    images.forEach(img => {
      const localPath = img.getAttribute('data-local-src');
      const backupPath = img.getAttribute('src'); // URL de Unsplash ya precargada
      
      // Intentamos cargar primero la imagen local para respetar la estructura de carpetas
      img.setAttribute('src', localPath);
      
      // Si la imagen local no existe (error 404), cargamos la de Unsplash
      img.addEventListener('error', function errorHandler() {
        img.setAttribute('src', backupPath);
        img.removeEventListener('error', errorHandler); // Evitamos bucle infinito si ambas fallan
      });
    });
  };
  initImageFallbacks();


  // 2. MENÚ HAMBURGUESA RESPONSIVE & ACCESIBLE
  const headerToggle = document.getElementById('header-toggle');
  const headerMenu = document.getElementById('header-menu');
  const navLinks = document.querySelectorAll('.header__nav-link');
  
  if (headerToggle && headerMenu) {
    headerToggle.addEventListener('click', () => {
      const isExpanded = headerToggle.getAttribute('aria-expanded') === 'true';
      headerToggle.setAttribute('aria-expanded', !isExpanded);
      headerMenu.classList.toggle('open');
      
      // Prevenir scroll en el fondo cuando el menú móvil está abierto
      if (!isExpanded) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });

    // Cerrar el menú automáticamente al hacer clic en un enlace de navegación
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        headerToggle.setAttribute('aria-expanded', 'false');
        headerMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }


  // 3. EFECTO DINÁMICO DEL HEADER AL HACER SCROLL
  const header = document.getElementById('header');
  const handleHeaderScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  };
  window.addEventListener('scroll', handleHeaderScroll);
  handleHeaderScroll(); // Carga inicial por si se recarga la página con scroll


  // 4. SCROLLSPY (INDICADOR DE SECCIÓN ACTIVA EN MENÚ)
  const sections = document.querySelectorAll('section[id]');
  
  if ('IntersectionObserver' in window && sections.length > 0) {
    const scrollspyOptions = {
      root: null,
      rootMargin: '-50% 0px -50% 0px' // Detecta cuando la sección ocupa la mitad central de la pantalla
    };

    const scrollspyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, scrollspyOptions);

    sections.forEach(section => scrollspyObserver.observe(section));
  }


  // 5. FILTRADO DINÁMICO DE ARREGLOS FLORALES POR CATEGORÍA
  const filterButtons = document.querySelectorAll('.filter-btn');
  const bouquetCards = document.querySelectorAll('.bouquet-card');
  
  if (filterButtons.length > 0 && bouquetCards.length > 0) {
    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        // Actualizar estados visuales de los botones de filtrado
        filterButtons.forEach(btn => {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        });
        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');
        
        const selectedFilter = button.getAttribute('data-filter');
        
        bouquetCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          
          if (selectedFilter === 'todos' || cardCategory === selectedFilter) {
            card.classList.remove('hidden');
            
            // Animación suave de aparición
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'scale(1)';
              card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            }, 50);
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });

    // Permitir filtrar arreglos desde los enlaces de las tarjetas de ocasiones
    const occasionsFilterLinks = document.querySelectorAll('.occasion-card__link--filter');
    occasionsFilterLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const filterCategory = link.getAttribute('data-filter');
        
        // Simular click en el botón de filtro correspondiente
        const matchingFilterBtn = document.querySelector(`.filter-btn[data-filter="${filterCategory}"]`);
        if (matchingFilterBtn) {
          matchingFilterBtn.click();
        }
        
        // Scroll suave hasta la sección de bouquets
        const bouquetsSection = document.getElementById('bouquets');
        if (bouquetsSection) {
          bouquetsSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }


  // 6. MODAL INTERACTIVO DE VISTA RÁPIDA (QUICK VIEW)
  const modal = document.getElementById('quick-view-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const quickViewButtons = document.querySelectorAll('.btn--quick-view');
  
  // Elementos internos del modal a rellenar dinámicamente
  const modalImg = document.getElementById('modal-product-img');
  const modalTitle = document.getElementById('modal-title');
  const modalPrice = document.getElementById('modal-product-price');
  const modalDesc = document.getElementById('modal-product-desc');
  const modalOccasion = document.getElementById('modal-product-occasion');
  const modalWhatsappBtn = document.getElementById('modal-whatsapp-btn');
  
  let previouslyFocusedElement = null;

  if (modal && modalCloseBtn && quickViewButtons.length > 0) {
    
    // Función para abrir el modal con los datos del producto clicked
    quickViewButtons.forEach(button => {
      button.addEventListener('click', () => {
        previouslyFocusedElement = document.activeElement;
        
        const productName = button.getAttribute('data-product-name');
        const productPrice = button.getAttribute('data-product-price');
        const productDesc = button.getAttribute('data-product-desc');
        const productImg = button.getAttribute('data-product-img');
        const productOccasion = button.getAttribute('data-product-occasion');
        
        // Rellenar información en el DOM del modal
        modalImg.setAttribute('src', productImg);
        modalImg.setAttribute('alt', `Imagen ampliada del arreglo ${productName}`);
        modalTitle.textContent = productName;
        modalPrice.textContent = `${productPrice} CLP`;
        modalDesc.textContent = productDesc;
        modalOccasion.textContent = productOccasion;
        
        // Personalizar mensaje automático de compra por WhatsApp
        const waMessage = `Hola Happy Flower, me encantaría cotizar el arreglo "${productName}" por un valor de ${productPrice}. ¿Podrían confirmarme la disponibilidad de entrega express para hoy? Muchas gracias.`;
        const encodedMessage = encodeURIComponent(waMessage);
        modalWhatsappBtn.setAttribute('href', `https://wa.me/56987654321?text=${encodedMessage}`);
        
        // Abrir modal con soporte de accesibilidad
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Bloquea scroll de fondo
        
        // Poner foco en el botón de cerrar
        modalCloseBtn.focus();
        
        // Trap keyboard focus inside modal (Accesibilidad WCAG)
        modal.addEventListener('keydown', trapFocus);
      });
    });

    // Función para cerrar el modal
    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = ''; // Habilita scroll de fondo
      
      // Remover listener de foco
      modal.removeEventListener('keydown', trapFocus);
      
      // Devolver foco al elemento disparador
      if (previouslyFocusedElement) {
        previouslyFocusedElement.focus();
      }
    };

    modalCloseBtn.addEventListener('click', closeModal);
    
    // Cerrar al hacer click en el fondo del modal (fuera del diálogo)
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    // Cerrar al presionar la tecla ESC
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });

    // Lógica para atrapar el foco dentro del modal (Accesibilidad)
    function trapFocus(e) {
      if (e.key !== 'Tab') return;
      
      const focusableEls = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex="0"]');
      const firstFocusableEl = focusableEls[0];
      const lastFocusableEl = focusableEls[focusableEls.length - 1];
      
      if (e.shiftKey) { // Shift + Tab (hacia atrás)
        if (document.activeElement === firstFocusableEl) {
          lastFocusableEl.focus();
          e.preventDefault();
        }
      } else { // Tab (hacia adelante)
        if (document.activeElement === lastFocusableEl) {
          firstFocusableEl.focus();
          e.preventDefault();
        }
      }
    }
  }


  // 7. BOTÓN VOLVER ARRIBA (BACK TO TOP)
  const backToTopBtn = document.getElementById('back-to-top-btn');
  
  if (backToTopBtn) {
    const handleScrollBtnVisibility = () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('visible');
        backToTopBtn.setAttribute('tabindex', '0');
      } else {
        backToTopBtn.classList.remove('visible');
        backToTopBtn.setAttribute('tabindex', '-1');
      }
    };
    
    window.addEventListener('scroll', handleScrollBtnVisibility);
    handleScrollBtnVisibility(); // Ejecutar en carga
    
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }


  // 8. ANIMACIÓN REVEAL AL HACER SCROLL (INTERSECTION OBSERVER)
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealOptions = {
      root: null,
      rootMargin: '0px 0px -60px 0px', // Revela elementos justo antes de que entren al viewport
      threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Dejamos de observar el elemento una vez animado para mejor rendimiento
          revealObserver.unobserve(entry.target);
        }
      });
    }, revealOptions);

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback para navegadores antiguos: revelar todos los elementos de inmediato
    revealElements.forEach(element => {
      element.classList.add('revealed');
    });
  }

  // 9. FONDO DINÁMICO INTERACTIVO (SCROLL INTERPOLATOR)
  const body = document.body;
  
  // Array de paradas de color [porcentajeScroll, r, g, b]
  const colorStops = [
    { pos: 0,    color: [250, 246, 240] }, // Hero: Crema #FAF6F0
    { pos: 0.25, color: [253, 240, 237] }, // Ocasiones: Rosa pálido #FDF0ED
    { pos: 0.5,  color: [249, 220, 214] }, // Catálogo: Rubor #F9DCD6
    { pos: 0.75, color: [245, 221, 216] }, // Proceso: Rosa romántico #F5DDD8
    { pos: 1,    color: [250, 246, 240] }  // Footer: Crema #FAF6F0
  ];

  const interpolateColor = (c1, c2, factor) => {
    const r = Math.round(c1[0] + factor * (c2[0] - c1[0]));
    const g = Math.round(c1[1] + factor * (c2[1] - c1[1]));
    const b = Math.round(c1[2] + factor * (c2[2] - c1[2]));
    return `rgb(${r}, ${g}, ${b})`;
  };

  const handleDynamicBackground = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = Math.max(0, Math.min(1, scrollTop / (docHeight || 1)));

    let start = colorStops[0];
    let end = colorStops[colorStops.length - 1];

    for (let i = 0; i < colorStops.length - 1; i++) {
      if (scrollPercent >= colorStops[i].pos && scrollPercent <= colorStops[i + 1].pos) {
        start = colorStops[i];
        end = colorStops[i + 1];
        break;
      }
    }

    const range = end.pos - start.pos;
    const localFactor = range === 0 ? 0 : (scrollPercent - start.pos) / range;

    const newColor = interpolateColor(start.color, end.color, localFactor);
    body.style.setProperty('--dynamic-bg', newColor);
  };

  window.addEventListener('scroll', handleDynamicBackground, { passive: true });
  handleDynamicBackground(); // Ejecutar cálculo inicial

});
