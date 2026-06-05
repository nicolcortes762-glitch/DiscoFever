/**
 * DISCO FEVER - Lógica de Interacción Principal
 * Maneja frases dinámicas, control de audio y navegación.
 */

document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================
       1. SISTEMA DE FRASES DINÁMICAS (WELCOME)
       ========================================== */
    const frases = [
        "KEEP ON DANCING", 
        "FEEL THE FEVER", 
        "MOVE YOUR BODY"
    ];
    let index = 0;
    const phraseEl = document.getElementById('phrase-element');

    if (phraseEl) {
        // Estado inicial del elemento
        phraseEl.innerText = frases[0];
        phraseEl.style.opacity = "1";

        // Ciclo de cambio cada 4 segundos
        setInterval(() => {
            // Fase 1: Desvanecimiento (Salida)
            phraseEl.style.opacity = "0"; 
            
            // Fase 2: Cambio de texto y reaparición tras 500ms de transicion CSS
            setTimeout(() => {
                index = (index + 1) % frases.length;
                phraseEl.innerText = frases[index];
                phraseEl.style.opacity = "1"; 
            }, 500);
        }, 4000);
    }

    /* ==========================================
       2. CONTROL DE AUDIO Y ANIMACIÓN DE VINILO
       ========================================== */
    const btnMute = document.getElementById('btn-mute');
    const vinylContainer = document.querySelector('.vinyl-container');
    
    // Configuración del objeto de audio global
    const audio = new Audio(encodeURI('asents/audio/Musica fondo.mp3')); 
    audio.loop = true;
    let isPlaying = false;

    // Helper universal para desvanecer audio
    const fadeAudio = (audioObj, targetVolume) => {
        if (audioObj.fadeInterval) clearInterval(audioObj.fadeInterval);

        const startVolume = audioObj.volume;
        const duration = 800; 
        const interval = 50;
        const step = (targetVolume - startVolume) / (duration / interval);

        if (targetVolume > 0 && audioObj.paused && isPlaying) {
            audioObj.play().catch(e => console.warn("Audio bloqueado por navegador."));
        }

        audioObj.fadeInterval = setInterval(() => {
            let newVolume = audioObj.volume + step;
            if ((step > 0 && newVolume >= targetVolume) || (step < 0 && newVolume <= targetVolume)) {
                audioObj.volume = targetVolume;
                if (targetVolume === 0) audioObj.pause();
                clearInterval(audioObj.fadeInterval);
            } else {
                audioObj.volume = newVolume;
            }
        }, interval);
    };

    if (btnMute && vinylContainer && audio) {
        btnMute.classList.add('muted-state'); // Estado inicial: muteado

        btnMute.addEventListener('click', () => {
            if (!isPlaying) {
                // REPRODUCCIÓN: Inicia audio y sincroniza visuales
                audio.play().catch(error => {
                    console.warn("El navegador bloqueó el auto-play. Esperando interacción.");
                });
                
                // Activa el 'Bass Pump' definido en el CSS
                vinylContainer.style.animationPlayState = 'running';
                
                // Cambia el estado visual del botón
                btnMute.classList.remove('muted-state');
                isPlaying = true;
            } else {
                // PAUSA: Detiene audio y congela visuales
                audio.pause();
                
                vinylContainer.style.animationPlayState = 'paused';
                
                // Cambia el estado visual del botón
                btnMute.classList.add('muted-state');
                isPlaying = false;
            }
        });
    }

    /* ==========================================
       3. NAVEGACIÓN (BOTÓN SCROLL TO DANCE)
       ========================================== */
    const btnScroll = document.getElementById('btn-scroll');
    if (btnScroll) {
        btnScroll.addEventListener('click', () => {
            // Desplaza la pantalla exactamente una altura de ventana (100vh)
            window.scrollBy({ 
                top: window.innerHeight, 
                behavior: 'smooth' 
            });
        });
    }

    /* ==========================================
       4. SUGERENCIA: INDICADOR DE MENÚ LATERAL
       ========================================== */
    // Aquí puedes añadir la lógica para que el 'cuadro-indicador' 
    // se mueva según el scroll de la página.

    /* ==========================================
       5. SISTEMA DE PARTÍCULAS (BRILLOS)
       ========================================== */
    function crearParticulas() {
        const container = document.querySelector('.particulas-container');
        if (!container) return;

        // Generamos 35 partículas para un buen efecto visual
        for (let i = 0; i < 35; i++) {
            const particula = document.createElement('div');
            particula.classList.add('particula');
            
            // Posiciones horizontales (left) y tiempos aleatorios para que sea orgánico
            particula.style.left = Math.random() * 100 + 'vw';
            particula.style.animationDuration = Math.random() * 4 + 4 + 's'; // Suben entre 4 y 8 segundos
            particula.style.animationDelay = Math.random() * 5 + 's'; // No aparecen todas al mismo tiempo
            
            container.appendChild(particula);
        }
    }
    crearParticulas();

    /* ==========================================
       7. CURSOR PERSONALIZADO (VINILO)
       ========================================== */
    function crearCursorVinilo() {
        const cursor = document.createElement('div');
        cursor.classList.add('vinyl-cursor');
        document.body.appendChild(cursor);

        // Contenedor para la estela de luz
        const trailContainer = document.createElement('div');
        trailContainer.classList.add('cursor-trail-container');
        document.body.appendChild(trailContainer);

        // Hace que el disco siga el movimiento exacto del mouse
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = `${e.clientX}px`;
            cursor.style.top = `${e.clientY}px`;

            // Crea una partícula de la estela en la posición del mouse
            const trailParticle = document.createElement('div');
            trailParticle.classList.add('trail-particle');
            trailParticle.style.left = `${e.clientX}px`;
            trailParticle.style.top = `${e.clientY}px`;
            trailContainer.appendChild(trailParticle);

            // Elimina la partícula después de que su animación termine (1000ms)
            setTimeout(() => {
                trailContainer.removeChild(trailParticle);
            }, 1000);
        });

        // Animación de girar e iluminarse al pasar sobre elementos clickeables
        const clickables = document.querySelectorAll('a, button, .celda-pista, .scroll-btn, .timeline-image');
        clickables.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
        });
    }
    crearCursorVinilo();

    /* ==========================================
       8. SLIDER DE TARJETAS (SECCIÓN ORIGEN)
       ========================================== */
    function setupAllSliders() {
        const sliders = document.querySelectorAll('.card-slider');
        if (!sliders.length) return;

        sliders.forEach(slider => {
            const track = slider.querySelector('.card-slider-track');
            const cards = Array.from(track.children);
            const nextButton = slider.querySelector('.right-arrow');
            const prevButton = slider.querySelector('.left-arrow');
            
            let currentIndex = 0;

            const updateSliderPosition = () => {
                const cardElement = cards[currentIndex];
                if (!cardElement) return;
                track.style.transform = `translateX(-${cardElement.offsetLeft}px)`;
            };

            const applyBounceAnimation = () => {
                // Quita la clase de todas las tarjetas para poder re-animar
                cards.forEach(card => card.classList.remove('is-bouncing'));
                // Añade la clase a la tarjeta actual para que rebote
                if (cards[currentIndex]) {
                    cards[currentIndex].classList.add('is-bouncing');
                }
            };

            const updateArrows = () => {
                prevButton.disabled = currentIndex === 0;
                nextButton.disabled = currentIndex === cards.length - 1;
            };

            nextButton.addEventListener('click', () => {
                if (currentIndex < cards.length - 1) {
                    currentIndex++;
                    updateSliderPosition();
                    updateArrows();
                    applyBounceAnimation();
                }
            });

            prevButton.addEventListener('click', () => {
                if (currentIndex > 0) {
                    currentIndex--;
                    updateSliderPosition();
                    updateArrows();
                    applyBounceAnimation();
                }
            });
            
            new ResizeObserver(updateSliderPosition).observe(track.parentElement);
            updateArrows();
        });
    }
    setupAllSliders();

    /* ==========================================
       9. CONTROLES DE VIDEO EN TARJETAS
       ========================================== */
    function setupVideoCards() {
        const videoWrappers = document.querySelectorAll('.card-video-wrapper');

        videoWrappers.forEach(wrapper => {
            const video = wrapper.querySelector('video');
            if (!video) return;

            wrapper.classList.add('paused'); // Muestra el icono de play

            // Play/Pause al hacer clic en el contenedor del video
            wrapper.addEventListener('click', () => {
                video.paused ? video.play() : video.pause();
            });

            // Cuando un video de tarjeta se reproduce...
            video.addEventListener('play', () => {
                wrapper.classList.remove('paused');
                // ...y si la música de fondo está sonando, la atenúa.
                if (isPlaying) {
                    fadeAudio(audio, 0);
                }
            });

            // Cuando un video de tarjeta se pausa...
            video.addEventListener('pause', () => {
                wrapper.classList.add('paused');
                // ...y si la música de fondo debería estar sonando, la restaura.
                if (isPlaying) {
                    fadeAudio(audio, 1);
                }
            });
        });
    }
    setupVideoCards();

    /* ==========================================
       10. REVEAL ON SCROLL ANIMATION
       ========================================== */
    function setupRevealOnScroll() {
        const revealElements = document.querySelectorAll('.reveal-on-scroll');
        if (!revealElements.length) return;

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                // Añade la clase 'visible' si el elemento está en pantalla, la quita si no lo está.
                entry.target.classList.toggle('visible', entry.isIntersecting);
            });
        }, {
            root: null,
            threshold: 0.1 // Se activa cuando el 10% del elemento es visible
        });

        revealElements.forEach(el => {
            revealObserver.observe(el);
        });
    }
    setupRevealOnScroll();

    /* ==========================================
       11. LÍNEA DE TIEMPO INTERACTIVA
       ========================================== */
    function setupStraightTimeline() {
        const yearBtns = document.querySelectorAll('.timeline-year-btn');
        if (!yearBtns.length) return;

        yearBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const isAlreadyActive = btn.classList.contains('active');
                const targetId = btn.dataset.target;
                const targetInfo = document.getElementById(targetId);
                const targetImage = btn.closest('.timeline-item').querySelector('.timeline-image');

                // Desactivar cualquier otro elemento activo
                document.querySelector('.timeline-year-btn.active')?.classList.remove('active');
                document.querySelector('.timeline-info.visible')?.classList.remove('visible');
                document.querySelector('.timeline-image.visible')?.classList.remove('visible');

                if (!isAlreadyActive) {
                    // Si no estaba activo, activa el botón y muestra su info e imagen
                    btn.classList.add('active');
                    targetInfo?.classList.add('visible');
                    targetImage?.classList.add('visible');
                }
            });
        });
    }
    setupStraightTimeline();

    /* ==========================================
       12. ZOOM DE IMÁGENES (LIGHTBOX)
       ========================================== */
    function setupImageZoom() {
        const lightbox = document.getElementById('image-lightbox');
        const lightboxImg = document.getElementById('lightbox-image-content');
        const closeBtn = lightbox.querySelector('.lightbox-close');
        const imagesToZoom = document.querySelectorAll('.timeline-image');

        if (!lightbox || !lightboxImg || !closeBtn || !imagesToZoom.length) return;

        imagesToZoom.forEach(img => {
            img.addEventListener('click', () => {
                lightboxImg.src = img.src;
                lightbox.classList.add('visible');
                document.body.style.overflow = 'hidden'; // Evita el scroll del fondo
            });
        });

        const closeLightbox = () => {
            lightbox.classList.remove('visible');
            document.body.style.overflow = 'auto'; // Restaura el scroll
        };

        closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) { // Cierra solo si se hace clic en el fondo
                closeLightbox();
            }
        });
    }
    setupImageZoom();

    /* ==========================================
       13. EFECTO "LUCES FUERA" PARA PARED DE LA FAMA
       ========================================== */
    function setupHallAutoLights() {
        const sectionsToObserve = [document.getElementById('artistas'), document.querySelector('.main-footer')];
        const validSections = sectionsToObserve.filter(s => s !== null);

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    document.body.classList.add('hall-active');
                } else {
                    document.body.classList.remove('hall-active');
                }
            });
        }, { threshold: 0.3 }); // Se activa cuando el 30% de la sección es visible

        validSections.forEach(section => observer.observe(section));
    }
    setupHallAutoLights();

    /* ==========================================
       14. INTERACCIÓN DE TARJETAS DE ARTISTAS (FLIP)
       ========================================== */
    function setupArtistCardFlip() {
        const artistCards = document.querySelectorAll('.artist-card');
        if (!artistCards.length) return;

        let currentFlippedCard = null; // Rastrea la tarjeta actualmente volteada

        artistCards.forEach(card => {
            card.addEventListener('click', () => { // Al hacer clic en una tarjeta
                // Si hay una tarjeta volteada y no es esta, la volteamos de nuevo
                if (currentFlippedCard && currentFlippedCard !== card) {
                    currentFlippedCard.classList.remove('is-flipped');
                }

                card.classList.toggle('is-flipped'); // Voltea la tarjeta actual
                currentFlippedCard = card.classList.contains('is-flipped') ? card : null;

                // Activa/desactiva las luces según si hay alguna tarjeta volteada
                if (card.closest('#artistas')) {
                    document.body.classList.toggle('lights-off', currentFlippedCard !== null);
                }
            });
        });
    }
    setupArtistCardFlip();

    /* ==========================================
       15. PLAYER SECTION (RESETEADO)
       ========================================== */
    const playerPlayBtn = document.getElementById('p-play-pause');
    const playerVinylLines = document.querySelector('.vinyl-lines-img');
    const playerVinylSpace = document.getElementById('player-vinyl-container');
    const playerAlbumCover = document.getElementById('p-album-cover');
    const songInfoCard = document.querySelector('.song-info-card');
    const pProgress = document.querySelector('.progress-bar-handle');
    const pCurrentTime = document.querySelector('.player-progress-area .time-display:first-child');
    const pDuration = document.querySelector('.player-progress-area .time-display:last-child');
    const playlistItems = Array.from(document.querySelectorAll('.playlist-item'));
    let isLocalPlayerPlaying = false;
    let isShuffleActive = false;
    let audioPlayer = new Audio();
    let currentSongName = "I Feel Love";

    // Función auxiliar para convertir segundos a formato M:SS
    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const min = Math.floor(time / 60);
        const sec = Math.floor(time % 60);
        return `${min}:${sec.toString().padStart(2, '0')}`;
    };

    // Actualiza la barra y el cronómetro mientras la canción se reproduce
    audioPlayer.addEventListener('timeupdate', () => {
        if (audioPlayer.duration) {
            const pct = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            if (pProgress) pProgress.style.width = `${pct}%`;
            if (pCurrentTime) pCurrentTime.textContent = formatTime(audioPlayer.currentTime);
        }
    });

    // Captura la duración total una vez que el archivo de audio carga sus metadatos
    audioPlayer.addEventListener('loadedmetadata', () => {
        if (pDuration) pDuration.textContent = formatTime(audioPlayer.duration);
    });

    // Detiene las animaciones visuales automáticamente al terminar la canción
    audioPlayer.addEventListener('ended', () => {
        const currentIndex = playlistItems.findIndex(item => 
            item.querySelector('.playlist-item-name')?.textContent.trim() === currentSongName
        );
        let nextIndex;
        if (isShuffleActive) {
            nextIndex = Math.floor(Math.random() * playlistItems.length);
            if (playlistItems.length > 1 && nextIndex === currentIndex) nextIndex = (nextIndex + 1) % playlistItems.length;
        } else {
            nextIndex = (currentIndex + 1) % playlistItems.length;
        }
        playlistItems[nextIndex].click();
    });
    
    // Datos de ejemplo para la actualización del panel (puedes ampliarlo a las 35 canciones)
    const songData = {
        "I Feel Love": { artist: "Donna Summer",
            album: "I Remember Yesterday",
            composer: "Donna Summer, Giorgio Moroder, Pete Bellotte",
            producer: "Giorgio Moroder, Pete Bellotte",
            aesthetic: "Futurismo electrónico y sintetizadores Moog",
            impact: "Sentó las bases del Hi-NRG y la música electrónica moderna.",
            spotifyUrl: "https://open.spotify.com/track/4rS63BySQrdWuTswkkZ5iS"
        },
        "Stayin' Alive": {
            artist: "Bee Gees",
            album: "Saturday Night Fever",
            composer: "Barry, Robin & Maurice Gibb",
            producer: "Bee Gees, Albhy Galuten, Karl Richardson",
            aesthetic: "Trajes blancos, falsetes y luces de pista",
            impact: "El himno definitivo de la era disco mainstream.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/5ubvP9oKmxLUVq506fgLhk"
        },
        "Le Freak": {
            artist: "CHIC",
            album: "C'est Chic",
            composer: "Nile Rodgers, Bernard Edwards",
            producer: "Nile Rodgers, Bernard Edwards",
            aesthetic: "Elegancia urbana, groove sofisticado y bajos sincopados.",
            impact: "Un clásico del funk-disco que definió el sonido de CHIC.",
            spotifyUrl: "https://open.spotify.com/track/4qL9VYPB4XwJKAOq4xn2Mh" 
        },
        "I Will Survive": {
            artist: "Gloria Gaynor",
            album: "Love Tracks",
            composer: "Dino Fekaris, Freddie Perren",
            producer: "Dino Fekaris, Freddie Perren",
            aesthetic: "Fuerza vocal, orquestación dramática y empoderamiento.",
            impact: "Himno global de superación personal y resiliencia.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/7rIovIsXE6kMn629b7kDig"
        },
        "Dancing Queen": {
            artist: "ABBA",
            album: "Arrival",
            composer: "Benny Andersson, Björn Ulvaeus, Stig Anderson",
            producer: "Benny Andersson, Björn Ulvaeus",
            aesthetic: "Brillo pop, armonías vocales y vestuarios de satín.",
            impact: "Uno de los sencillos más exitosos y reconocibles de la historia del pop.",
            spotifyUrl: "https://open.spotify.com/track/0GjEhVFGZW8afUYGChu3Rr"
        },
        "Y.M.C.A.": {
            artist: "Village People",
            album: "Cruisin'",
            composer: "Jacques Morali, Victor Willis, Henri Belolo",
            producer: "Jacques Morali",
            aesthetic: "Disfraz temático, energía de grupo y cultura camp de los 70.",
            impact: "Fenómeno cultural masivo y coreografía obligatoria en celebraciones.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/3PR0Y4RokWNXUOxg7qQPi1"
        },
        "Rasputin": {
            artist: "Boney M.",
            album: "Nightflight to Venus",
            composer: "Frank Farian, Fred Jay, George Reyam",
            producer: "Frank Farian",
            aesthetic: "Exotismo, ritmos pegadizos y narrativa histórica.",
            impact: "Éxito internacional que fusionó disco con elementos folclóricos.",
            spotifyUrl: "https://open.spotify.com/track/5lWSa1rmuSL6OBPOnkAqoa"
        },
        "September": {
            artist: "Earth, Wind & Fire", album: "The Best of Earth, Wind & Fire, Vol. 1",
            composer: "Maurice White, Al McKay, Allee Willis",
            producer: "Maurice White",
            aesthetic: "Funk, soul y disco con toques de jazz y espiritualidad.",
            impact: "Un clásico atemporal con un groove irresistible y letras optimistas.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/2grjqo0Frpf2okIBiifQKs"
        },
        "We Are Family": {
            artist: "Sister Sledge",
            album: "We Are Family",
            composer: "Nile Rodgers, Bernard Edwards",
            producer: "Nile Rodgers, Bernard Edwards",
            aesthetic: "Armonías vocales, mensaje de unidad y producción impecable.",
            impact: "Himno de hermandad y uno de los mayores éxitos del disco.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/5IKLwqBQG6KU6MP2zP80Nu"
        },
        "Get Down Tonight": {
            artist: "KC and the Sunshine Band",
            album: "KC and the Sunshine Band",
            composer: "Harry Wayne Casey, Richard Finch",
            producer: "Harry Wayne Casey, Richard Finch",
            aesthetic: "Funk bailable, vientos potentes y letras festivas.",
            impact: "Pioneros del sonido Miami disco con un estilo inconfundible.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/7dNUfw7xbVXz4wyQTsMYmt"
        },
        "Mighty Real": {
            artist: "Sylvester",
            album: "Step II",
            composer: "James Wirrick, Sylvester James",
            producer: "Harvey Fuqua, Sylvester James",
            aesthetic: "Voz de falsete, energía de club y liberación LGBTQ+.",
            impact: "Un himno de la comunidad gay y un pilar del disco de San Francisco.",
            spotifyUrl: "https://open.spotify.com/intl-es/track/0RnCUYXa7jhgTXtiMXF2PQ"
        },
        "Hot Stuff": { artist: "Donna Summer", album: "Bad Girls", composer: "Pete Bellotte, Harold Faltermeyer, Keith Forsey", producer: "Giorgio Moroder, Pete Bellotte", aesthetic: "Rock-disco, sensualidad y energía.", impact: "Fusionó el rock con el disco, ampliando las fronteras del género.", spotifyUrl: "https://open.spotify.com/intl-es/track/2zMJN9JvDlvGP4jB03l1Bz" },
        "Night Fever": { artist: "Bee Gees", album: "Saturday Night Fever", composer: "Barry, Robin & Maurice Gibb", producer: "Bee Gees, Albhy Galuten, Karl Richardson", aesthetic: "Ritmo contagioso, falsetes y atmósfera de club.", impact: "Otro pilar de la banda sonora de SNF, éxito masivo.", spotifyUrl: "https://open.spotify.com/intl-es/track/0qemIQjSxcKyf42VPfZnfa" },
        "Good Times": { artist: "CHIC", album: "Risqué", composer: "Nile Rodgers, Bernard Edwards", producer: "Nile Rodgers, Bernard Edwards", aesthetic: "Bajo icónico, groove funk y mensaje positivo.", impact: "Influencia clave en el hip-hop y la música dance.", spotifyUrl: "https://open.spotify.com/intl-es/track/0G3fbPbE1vGeABDEZF0jeG" },
        "Gimme! Gimme! Gimme!": { artist: "ABBA", album: "Voulez-Vous", composer: "Benny Andersson, Björn Ulvaeus", producer: "Benny Andersson, Björn Ulvaeus", aesthetic: "Pop-disco, sintetizadores y melodías pegadizas.", impact: "Un clásico de ABBA con gran energía bailable.", spotifyUrl: "https://open.spotify.com/intl-es/track/3wOJk31hFeYyc7Ex4J9VlQ" },
        "Macho Man": { artist: "Village People", album: "Macho Man", composer: "Jacques Morali, Henri Belolo, Victor Willis", producer: "Jacques Morali", aesthetic: "Estereotipos masculinos, humor y ritmos disco.", impact: "Consolidó la imagen y el éxito de Village People.", spotifyUrl: "https://open.spotify.com/intl-es/track/3WMbD1OyfKuwWDWMNbPQ4g" },
        "Daddy Cool": { artist: "Boney M.", album: "Take the Heat off Me", composer: "Frank Farian, George Reyam", producer: "Frank Farian", aesthetic: "Ritmo pegadizo, voces profundas y estribillo memorable.", impact: "Primer gran éxito de Boney M. en Europa.", spotifyUrl: "https://open.spotify.com/intl-es/track/3koCCeSaVUyrRo3N2gHrd8" },
        "Let's Groove": { artist: "Earth, Wind & Fire", album: "Raise!", composer: "Maurice White, Wayne Vaughn", producer: "Maurice White", aesthetic: "Funk, disco y soul con un groove irresistible.", impact: "Uno de los últimos grandes éxitos de la banda en la era disco.", spotifyUrl: "https://open.spotify.com/intl-es/track/5WwRKYnVy9dekqXAGPbAvU" },
        "Greatest Dancer": { artist: "Sister Sledge", album: "We Are Family", composer: "Nile Rodgers, Bernard Edwards", producer: "Nile Rodgers, Bernard Edwards", aesthetic: "Funk-disco, voz potente y celebración del baile.", impact: "Un clásico de la pista de baile con producción de CHIC.", spotifyUrl: "https://open.spotify.com/intl-es/track/5fKTkCOpnyJko7jZqpbJnX" },
        "Last Dance": { artist: "Donna Summer", album: "Thank God It's Friday", composer: "Paul Jabara", producer: "Giorgio Moroder, Bob Esty", aesthetic: "Balada disco, crescendo y emotividad.", impact: "Ganadora de un Oscar, un himno de la noche disco.", spotifyUrl: "https://open.spotify.com/intl-es/track/5fKTkCOpnyJko7jZqpbJnX" },
        "You Should Be Dancing": { artist: "Bee Gees", album: "Children of the World", composer: "Barry, Robin & Maurice Gibb", producer: "Bee Gees, Albhy Galuten, Karl Richardson", aesthetic: "Ritmo frenético, falsetes y energía pura.", impact: "Precursor del éxito de Saturday Night Fever.", spotifyUrl: "https://open.spotify.com/intl-es/track/4T5Y25pWs2pVZVcFIqFuf8" },
        "Everybody Dance": { artist: "CHIC", album: "Chic", composer: "Nile Rodgers, Bernard Edwards", producer: "Nile Rodgers, Bernard Edwards", aesthetic: "Groove contagioso, cuerdas y celebración del baile.", impact: "Uno de los primeros éxitos de CHIC, definiendo su sonido.", spotifyUrl: "https://open.spotify.com/intl-es/track/0LqPXq2pKXnydc96PvTK3v" },
        "Never Can Say Goodbye": { artist: "Gloria Gaynor", album: "Never Can Say Goodbye", composer: "Clifton Davis", producer: "Meco Monardo", aesthetic: "Orquestación exuberante, voz emotiva y mensaje universal.", impact: "Un clásico del disco que trascendió el género.", spotifyUrl: "https://open.spotify.com/intl-es/track/1nvWbwYHXGocLrI5cfOSit" },
        "Voulez-Vous": { artist: "ABBA", album: "Voulez-Vous", composer: "Benny Andersson, Björn Ulvaeus", producer: "Benny Andersson, Björn Ulvaeus", aesthetic: "Euro-disco, sintetizadores y energía bailable.", impact: "ABBA explorando un sonido más puro de disco.", spotifyUrl: "https://open.spotify.com/intl-es/track/17OqI90oTFZ3J8PVu6j07V" },
        "In the Navy": { artist: "Village People", album: "Go West", composer: "Jacques Morali, Henri Belolo, Victor Willis", producer: "Jacques Morali", aesthetic: "Temática militar, coreografía y humor.", impact: "Otro éxito temático y bailable de Village People.", spotifyUrl: "https://open.spotify.com/intl-es/track/6bsmFnY2fYksNwQ9G2Q0k9" },
        "Sunny": { artist: "Boney M.", album: "Take the Heat off Me", composer: "Bobby Hebb", producer: "Frank Farian", aesthetic: "Cover disco, voces armoniosas y ritmo alegre.", impact: "Versión disco de un clásico del soul.", spotifyUrl: "https://open.spotify.com/intl-es/track/3pf96IFggfQuT6Gafqx2rt" },
        "Boogie Wonderland": { artist: "Earth, Wind & Fire", album: "I Am", composer: "Allee Willis, Jon Lind", producer: "Maurice White", aesthetic: "Funk, disco y soul con la participación de The Emotions.", impact: "Un himno de la pista de baile con un mensaje de alegría.", spotifyUrl: "https://open.spotify.com/intl-es/track/6ztstiyZL6FXzh4aG46ZPD" },
        "That's the Way": { artist: "KC and the Sunshine Band", album: "KC and the Sunshine Band", composer: "Harry Wayne Casey, Richard Finch", producer: "Harry Wayne Casey, Richard Finch", aesthetic: "Funk bailable, vientos y estribillo pegadizo.", impact: "Uno de los sencillos más exitosos de la banda.", spotifyUrl: "https://open.spotify.com/intl-es/track/7s3FSodLpnKMzeMj17G5d0" },
        "Dance (Disco Heat)": { artist: "Sylvester", album: "Step II", composer: "Eric Robinson, Victor Orsborn", producer: "Harvey Fuqua, Sylvester James", aesthetic: "Energía de club, voz potente y celebración del baile.", impact: "Otro gran éxito de Sylvester, consolidando su estatus disco.", spotifyUrl: "https://open.spotify.com/intl-es/track/0z7k9lTYzdTjuT7KmtOr2q" },
        "I'm Coming Out": { artist: "Diana Ross", album: "Diana", composer: "Nile Rodgers, Bernard Edwards", producer: "Nile Rodgers, Bernard Edwards", aesthetic: "Empoderamiento, funk-disco y voz icónica.", impact: "Himno de liberation y aceptación, producido por CHIC.", spotifyUrl: "https://open.spotify.com/intl-es/track/3SnGymj6ijE2iuUfWxLo1q" },
    };

    if (playerPlayBtn && playerVinylLines && playerVinylSpace) {
        // Cargar la primera canción por defecto
        audioPlayer.src = `asents/audio/${currentSongName}.mp3`;

        playerPlayBtn.addEventListener('click', () => {
            isLocalPlayerPlaying = !isLocalPlayerPlaying;
            
            if (isLocalPlayerPlaying) {
                audioPlayer.play().catch(e => console.warn("Archivo mp3 no encontrado en asents/audio/"));
                playerVinylSpace.classList.add('is-playing');
                playerVinylLines.style.animationPlayState = 'running';
                if (playerAlbumCover) playerAlbumCover.style.animationPlayState = 'running';
                // Cambiar icono a pausa
                playerPlayBtn.innerHTML = '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M6 19h4V5H6zm8-14v14h4V5z" fill="currentColor"/></svg>';
                playerPlayBtn.style.background = '#C1272D'; // Rojo al estar activo
            } else {
                audioPlayer.pause();
                playerVinylSpace.classList.remove('is-playing');
                playerVinylLines.style.animationPlayState = 'paused';
                if (playerAlbumCover) playerAlbumCover.style.animationPlayState = 'paused';
                // Volver a icono play
                playerPlayBtn.innerHTML = '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
                playerPlayBtn.style.background = '#F37021';
            }
        });
    }

    // Lógica del botón Shuffle
    const shuffleBtn = document.getElementById('p-shuffle');
    shuffleBtn?.addEventListener('click', () => {
        isShuffleActive = !isShuffleActive;
        shuffleBtn.classList.toggle('shuffle-active', isShuffleActive);
    });

    // Lógica de botones Siguiente/Anterior
    document.getElementById('p-next')?.addEventListener('click', () => {
        const currentIndex = playlistItems.findIndex(item => 
            item.querySelector('.playlist-item-name')?.textContent.trim() === currentSongName
        );
        let nextIndex;
        if (isShuffleActive) {
            nextIndex = Math.floor(Math.random() * playlistItems.length);
            if (playlistItems.length > 1 && nextIndex === currentIndex) nextIndex = (nextIndex + 1) % playlistItems.length;
        } else {
            nextIndex = (currentIndex + 1) % playlistItems.length;
        }
        playlistItems[nextIndex].click();
    });

    document.getElementById('p-prev')?.addEventListener('click', () => {
        const currentIndex = playlistItems.findIndex(item => 
            item.querySelector('.playlist-item-name')?.textContent.trim() === currentSongName
        );
        let prevIndex = currentIndex - 1;
        if (prevIndex < 0) prevIndex = playlistItems.length - 1;
        playlistItems[prevIndex].click();
    });

    // Lógica de Scroll para la Playlist
    const playlistTrack = document.getElementById('playlist-track');
    const btnUp = document.getElementById('p-scroll-up');
    const btnDown = document.getElementById('p-scroll-down');
    let scrollOffset = 0;
    const scrollStep = 110; // Altura item (100) + gap (10)

    btnUp?.addEventListener('click', () => {
        scrollOffset = Math.max(scrollOffset - scrollStep, 0);
        playlistTrack.style.transform = `translateY(-${scrollOffset}px)`;
    });

    btnDown?.addEventListener('click', () => {
        const maxScroll = playlistTrack.scrollHeight - 450;
        scrollOffset = Math.min(scrollOffset + scrollStep, maxScroll);
        playlistTrack.style.transform = `translateY(-${scrollOffset}px)`;
    });

    // Al hacer clic en un item de la playlist, actualiza el cuadro derecho
    document.querySelectorAll('.playlist-item').forEach(item => {
        item.addEventListener('click', () => {
            const songName = item.querySelector('.playlist-item-name')?.textContent.trim();
            const data = songData[songName];

            if (data) {
                // --- DESPLAZAMIENTO AUTOMÁTICO ---
                const index = playlistItems.indexOf(item);
                const maxScroll = playlistTrack.scrollHeight - 450;
                scrollOffset = Math.min(index * scrollStep, maxScroll);
                playlistTrack.style.transform = `translateY(-${scrollOffset}px)`;

                // Actualizar información e imagen con efecto de fundido (fade)
                if (songInfoCard) songInfoCard.style.opacity = '0';
                const imgSrc = item.querySelector('img')?.src;
                if (playerAlbumCover && imgSrc && playerAlbumCover.src !== imgSrc) playerAlbumCover.style.opacity = '0';

                setTimeout(() => {
                    // Actualizar textos
                    document.getElementById('p-song-title').textContent = songName.toUpperCase();
                    document.getElementById('p-song-artist').innerText = data.artist;
                    document.getElementById('p-song-album').innerText = data.album;
                    document.getElementById('p-song-composer').innerText = data.composer;
                    document.getElementById('p-song-producer').innerText = data.producer;
                    document.getElementById('p-song-aesthetic').innerText = data.aesthetic;
                    document.getElementById('p-song-impact').innerText = data.impact;

                    // Actualizar imagen del disco
                    if (playerAlbumCover && imgSrc) playerAlbumCover.src = imgSrc;

                    // Mostrar contenido con la nueva información
                    if (songInfoCard) songInfoCard.style.opacity = '1';
                    if (playerAlbumCover) playerAlbumCover.style.opacity = '1';
                }, 400); // El tiempo coincide con la transición CSS (0.4s)

                currentSongName = songName;
                audioPlayer.src = `asents/audio/${songName}.mp3`;
                isLocalPlayerPlaying = true;
                audioPlayer.play().catch(e => console.warn("Archivo mp3 no encontrado en asents/audio/ para:", songName));
                
                // Actualizar visuales del reproductor (Aguja y Botón)
                if (playerPlayBtn) {
                    playerPlayBtn.innerHTML = '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M6 19h4V5H6zm8-14v14h4V5z" fill="currentColor"/></svg>';
                    playerPlayBtn.style.background = '#C1272D';
                }
                playerVinylSpace?.classList.add('is-playing');
                if (playerVinylLines) playerVinylLines.style.animationPlayState = 'running';
                if (playerAlbumCover) playerAlbumCover.style.animationPlayState = 'running';

                // Detener la música de fondo global si estaba activa para evitar ruidos molestos
                if (isPlaying) {
                    fadeAudio(audio, 0); 
                    btnMute.classList.add('muted-state');
                    isPlaying = false;
                    if (vinylContainer) vinylContainer.style.animationPlayState = 'paused';
                }
            }
        });
    });

    // Lógica para el botón de Spotify
    const spotifyBtn = document.getElementById('p-spotify-link');
    spotifyBtn?.addEventListener('click', () => {
        const data = songData[currentSongName];
        if (data && data.spotifyUrl) {
            window.open(data.spotifyUrl, '_blank');
        }
    });

    /* ==========================================
       16. LÓGICA DE SCROLL (MENÚ, PARALLAX, FRANJAS, TIMELINE)
       ========================================== */
    // 1. Seleccionamos los enlaces del menú y el indicador
    const navLinks = document.querySelectorAll(".side-menu a");
    const indicador = document.querySelector(".cuadro-indicador");
    const homeContent = document.querySelector('#inicio > .center-content');
    const timelineContainer = document.querySelector('.timeline-container-straight');

    // Manejo de clic en los enlaces del menú para desplazamiento suave
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault(); // Evita el salto instantáneo del ancla
            const targetId = link.getAttribute("href");
            const targetSection = document.querySelector(targetId);

            // Feedback visual inmediato: cambia el color de la palabra al hacer clic
            navLinks.forEach(l => l.classList.remove("activo"));
            link.classList.add("activo");
            actualizarMenu(); // Forzamos la actualización del cuadro indicador turquesa

            if (targetSection) {
                window.scrollTo({
                    top: targetSection.offsetTop,
                    behavior: "smooth"
                });
            }
        });
    });

    // 2. Función para actualizar el menú activo
    function actualizarMenu() {
        let current = "";

        // Determinamos la sección en pantalla basándonos en los enlaces del menú
        navLinks.forEach((link) => {
            const section = document.querySelector(link.getAttribute("href"));
            if (section) {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                if (window.scrollY >= sectionTop - sectionHeight / 3) {
                    current = link.getAttribute("href"); // Guardamos el href directamente (ej: "#inicio")
                }
            }
        });

        // Si estamos hasta arriba o no detecta, forzamos que se marque el primero (Home/Inicio)
        if (!current && navLinks.length > 0) {
            current = navLinks[0].getAttribute("href");
        }

        // Efecto Parallax para el contenido del Home
        if (homeContent) {
            const scrollY = window.scrollY;
            // Solo se aplica en la primera sección (altura de la ventana)
            if (scrollY < window.innerHeight) {
                // Mueve el contenido hacia arriba a la mitad de la velocidad del scroll
                homeContent.style.transform = `translateY(${scrollY * 0.5}px)`;
            }
        }

        // Animación de la línea de tiempo al hacer scroll
        if (timelineContainer) {
            const rect = timelineContainer.getBoundingClientRect();
            // Calcula el progreso del scroll dentro de la sección de historia
            const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / rect.height));
            document.documentElement.style.setProperty('--timeline-progress', progress);
        }

        // 4. Actualizamos el menú
        navLinks.forEach((link) => {
            // Quitamos la clase 'activo' de todos los enlaces
            link.classList.remove("activo");
            
            // Si el enlace corresponde a la sección actual, lo resaltamos
            if (link.getAttribute("href") === current) {
                link.classList.add("activo");
                
                // 4. (Opcional pero recomendado) Movemos el cuadrito indicador
                if (indicador) {
                    // Calculamos la posición del enlace relativo a su contenedor
                    const offsetTop = link.offsetTop;
                    const linkHeight = link.offsetHeight;
                    
                    // Centramos el cuadrito respecto al texto del enlace
                    indicador.style.top = `${offsetTop + (linkHeight / 2) - (indicador.offsetHeight / 2)}px`;
                }
            }
        });
    }

    // Ejecutamos en cada scroll
    window.addEventListener("scroll", actualizarMenu); // Asegúrate de que esta línea exista
    // Ejecutamos con un pequeñísimo retraso para asegurar que la página ya se dibujó completa
    setTimeout(actualizarMenu, 150);

    /* ==========================================
       17. DATOS CURIOSOS DINÁMICOS EN EL FOOTER
       ========================================== */
    const curiosidades = [
        "El término 'discoteca' proviene del francés 'discothèque', que originalmente significaba biblioteca de discos.",
        "Donna Summer fue la primera artista con tres álbumes dobles consecutivos en el número 1 del mundo.",
        "La bola de discoteca más grande del mundo se construyó en 2014 y medía más de 10 metros de diámetro.",
        "El BPM estándar de la música disco suele estar entre 110 y 128 pulsaciones por minuto.",
        "Saturday Night Fever no solo fue un éxito musical, sino que salvó la industria de los trajes blancos.",
        "El famoso paso de 'The Hustle' nació en los clubes latinos de Nueva York en 1972."
    ];
    
    let curIndex = 0;
    const footerPhraseEl = document.getElementById('footer-phrase');

    if (footerPhraseEl) {
        setInterval(() => {
            footerPhraseEl.style.opacity = "0";
            
            setTimeout(() => {
                curIndex = (curIndex + 1) % curiosidades.length;
                footerPhraseEl.innerText = curiosidades[curIndex];
                footerPhraseEl.style.opacity = "1";
            }, 500);
        }, 7000); // Cambia cada 7 segundos
    }
});
