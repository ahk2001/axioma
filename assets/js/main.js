// -----------------------------------------------------
        // 1. OTIMIZAÇÃO: Integração Lenis + GSAP RAF
        // -----------------------------------------------------
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            smooth: true,
        });

        gsap.registerPlugin(ScrollTrigger);
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);


        // -----------------------------------------------------
        // 2. ENTRADA E SAÍDA DA DOBRA HERO (AXIOMA) + PRELOADER
        // -----------------------------------------------------
        window.addEventListener('load', () => {
            const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollPos > 30) {
                // Caso a página já seja carregada fora do topo (refresh no meio da tela), ignora preloader completo
                gsap.set('#axioma-preloader', { display: 'none' });
                gsap.set(['#logo', '#lang-switcher', '#title'], { opacity: 1, filter: 'blur(0px)' });
            } else {
                // Trava o scroll do Lenovo/Lenis no topo da página e body
                document.body.style.overflow = 'hidden';
                lenis.stop();

                // Timeline principal do Preloader - HOUSEMOOD STYLE
                const tlPreloader = gsap.timeline({
                    onComplete: () => {
                        document.getElementById('axioma-preloader').style.display = 'none';
                        document.body.style.overflow = '';
                        lenis.start(); // Retoma o smooth scroll nativo da Lenis
                    }
                });

                // PASSO 1: Logo Axioma revela da base estilo máscara
                tlPreloader.to('.preloader-logo', {
                    y: '0%',
                    opacity: 1,
                    scale: 1,
                    duration: 1.5,
                    ease: "power4.out",
                    delay: 0.3 // Pequeno respiro após o load
                })
                
                // PASSO 2: A tela preta desliza pra cima como uma cortina sutil revelando a Hero.
                // Enquanto isso, o logo sobe no fluxo inverso da gravidade e se desfaz
                .to('#axioma-preloader', {
                    clipPath: 'inset(0% 0% 100% 0%)',
                    duration: 1.3,
                    ease: "power3.inOut"
                }, "+=0.6") // Deixa a logo na tela por um curto instante
                .to('.preloader-logo', {
                    y: '-100%', 
                    opacity: 0,
                    duration: 1.3,
                    ease: "power3.inOut"
                }, "<") // Ao mesmo tempo da cortina abrindo

                // PASSO 3: Interliga Animação da HERO com o fechamento do preloader
                .to(['#logo', '#lang-switcher', '#title'], {
                    opacity: 1, filter: 'blur(0px)',   
                    duration: 2.2, ease: 'power3.out', stagger: 0.15
                }, "-=0.8"); // Começam a aparecer um pouco antes da cortina preta acabar de subir
            }
        });

        // Efeito de rolagem/rebobinação pra caixa da logo e caixa do título
        gsap.to(['#header', '#hero-content'], {
            yPercent: -150,          
            opacity: 0,              
            filter: 'blur(20px)',    
            ease: 'none',            
            scrollTrigger: {
                trigger: '#hero-container',
                start: 'top top',
                end: '+=800',        
                scrub: true,         
            }
        });


        // -----------------------------------------------------
        // 3. ENGINE VÍDEO CANVAS
        // -----------------------------------------------------
        const canvas = document.getElementById("hero-canvas");
        const context = canvas.getContext("2d");

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            render(); 
        }
        window.addEventListener("resize", resizeCanvas);

        const frameCount = 98; // Total de extracoes de frame
        
        const currentFrame = (index) => {
            return `./assets/frames/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;
        };

        const images = [];
        const frames = { frame: 0 }; 

        for (let i = 0; i < frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i); 
            images.push(img);
        }

        images[0].onload = () => { resizeCanvas(); };

        function render() {
            const img = images[frames.frame];
            if (!img || !img.complete) return; 
            
            const hRatio = canvas.width / img.width;
            const vRatio = canvas.height / img.height;
            const ratio = Math.max(hRatio, vRatio); 
            
            const centerShift_x = (canvas.width - img.width * ratio) / 2;
            const centerShift_y = (canvas.height - img.height * ratio) / 2;
            
            context.clearRect(0, 0, canvas.width, canvas.height); 
            context.drawImage(
                img, 
                0, 0, img.width, img.height,       
                centerShift_x, centerShift_y, img.width * ratio, img.height * ratio 
            );
        }

        gsap.to(frames, {
            frame: frameCount - 1,
            snap: "frame",     
            ease: "none",      
            scrollTrigger: {
                trigger: "#hero-container",
                start: "top top",
                end: "+=2500", 
                scrub: 0.5,    
                pin: true,     
            },
            onUpdate: render   
        });


        // -----------------------------------------------------
        // 4. ZOOM SCROLL "SOBRE NÓS" IMAGEM
        // -----------------------------------------------------
        gsap.to('.sobre-img', {
            scale: 1.15,               
            ease: 'none',              
            scrollTrigger: {
                trigger: '.sobre-nos', 
                start: 'top bottom',   
                end: 'bottom top',     
                scrub: true            
            }
        });

        // -----------------------------------------------------
        // 5. INTERATIVIDADE DA GALERIA (PORTFÓLIO)
        // -----------------------------------------------------
        const galleryItems = document.querySelectorAll('.gallery-item');

        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                galleryItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.gallery-item')) {
                galleryItems.forEach(i => i.classList.remove('active'));
            }
        });

        // -----------------------------------------------------
        // 6. TRANSFORMAÇÃO (PROJETO VS REALIDADE)
        // -----------------------------------------------------
        gsap.to('.transformation-img.depois', {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
                trigger: '#transformation',
                start: 'center center',
                end: '+=1500',
                pin: true,
                scrub: 1
            }
        });

        // -----------------------------------------------------
        // 7. SWIPE IN - CRIAÇÃO DE PROJETOS (DOBRA 5)
        // -----------------------------------------------------
        const tlProjectCreation = gsap.timeline({
            scrollTrigger: {
                trigger: '#project-creation',
                start: 'top 75%', // Inicia a animação quando o topo chega em 75% da altura da tela
            }
        });

        // Revelando a imagem com inset (swipe da esquerda pra direita) e removendo blur
        tlProjectCreation.to('.project-img-wrapper', {
            clipPath: 'inset(0 0% 0 0)',
            duration: 1.5,
            ease: 'power3.inOut'
        })
        .to('.project-creation-img', {
            filter: 'blur(0px)',
            scale: 1, 
            duration: 1.5,
            ease: 'power3.inOut'
        }, '<') // Sincroniza com a imagem acima
        // Faz o fade-in + slide-up dos textos com delay a partir do inicio da timeline
        .to(['.project-title', '.project-subtitle', '.project-desc'], {
            opacity: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power2.out'
        }, '<0.5'); // Inicia 0.5s após o início das animações da imagem

        // -----------------------------------------------------
        // 8. INTERNACIONALIZAÇÃO (ES / PT / EN) - PADRÃO: ES
        // -----------------------------------------------------
        const TRANSLATIONS = {
            es: {
                htmlLang: 'es',
                pageTitle: 'Axioma - Construcción de Alto Nivel',
                switcherLabel: 'Selector de idioma',
                'about.title': 'AXIOMA: LA ESENCIA DEL ALTO NIVEL',
                'about.subtitle': 'Materializando<br class="br-mobile"> tu visión de hogar.',
                'about.p1': 'Axioma, en su esencia, es una verdad fundamental. Para nosotros, esa verdad reside en la búsqueda incansable de la excelencia y en la materialización de espacios que trascienden el concepto de vivienda.',
                'about.p2': 'Somos una constructora enfocada en el alto nivel, donde cada detalle es una afirmación de sofisticación. Nuestra precisión es el compromiso que asumimos, y el resultado es una obra de arte habitable.',
                'about.p3': 'Tu visión de hogar, desde el concepto hasta la ejecución impecable, encuentra en Axioma al socio ideal. Utilizamos materiales nobles y un diseño atemporal para crear legados.',
                'about.imgAlt': 'Arquitectura de Alto Nivel Axioma',
                'portfolio.title': 'NUESTRO PORTAFOLIO',
                'portfolio.item1': 'VILLA LUMINA',
                'portfolio.item2': 'RESIDENCIAL MIRADOR',
                'portfolio.item3': 'RESIDENCIAL ATRIO',
                'portfolio.item4': 'RESERVA AXIOMA',
                'portfolio.item5': 'VILLA HORIZON',
                'portfolio.desc': 'La excelencia se revela en los detalles. Nuestro portafolio es el reflejo de nuestra pasión por una arquitectura atemporal y acabados impecables. Cada proyecto entregado es un nuevo referente en el alto nivel.',
                'transform.beforeAlt': 'Proyecto/Antes',
                'transform.afterAlt': 'Realidad/Después',
                'transform.beforeMobileAlt': 'Proyecto/Antes Móvil',
                'transform.afterMobileAlt': 'Realidad/Después Móvil',
                'creation.imgAlt': 'Arquitectura de Autor',
                'creation.title': 'ARQUITECTURA DE AUTOR',
                'creation.subtitle': 'Donde tu visión toma forma y estructura.',
                'creation.p1': 'Creemos que cada proyecto nace de una visión única. Nuestro enfoque de autor transforma ideas abstractas en bocetos precisos y, posteriormente, en estructuras grandiosas. Desarrollamos soluciones arquitectónicas que reflejan tu identidad.',
                'creation.p2': 'En el proceso de concepción, unimos estética innovadora y funcionalidad inteligente. Nuestro equipo de especialistas se dedica a comprender los matices de lo que buscas, garantizando proyectos exclusivos, sostenibles y técnicamente impecables.',
                'creation.p3': 'El seguimiento es integral desde el trazo inicial hasta el último detalle del acabado. Con un diseño depurado y una planificación rigurosa, tu obra alcanza el más alto nivel de rendimiento estructural y refinamiento visual.',
                'footer.cta': '¿Listo para materializar tu sueño?',
                'footer.ctaBtn': 'Saber más',
                'footer.quickLinksTitle': 'Enlaces Rápidos',
                'footer.linkAbout': 'Nosotros',
                'footer.linkServices': 'Servicios',
                'footer.linkProjects': 'Proyectos',
                'footer.linkTestimonials': 'Testimonios',
                'footer.linkContact': 'Contacto',
                'footer.contactTitle': 'Contacto',
                'footer.location': 'São Paulo, Brasil',
                'footer.copyright': '© 2026 Axioma <span style="margin: 0 4px; color: var(--c-accent)">✦</span> Construcción Premium',
                'footer.designCredit': 'Diseño de Autor'
            },
            pt: {
                htmlLang: 'pt-BR',
                pageTitle: 'Axioma - Construção de Alto Padrão',
                switcherLabel: 'Seletor de idioma',
                'about.title': 'AXIOMA: A ESSÊNCIA DO ALTO PADRÃO',
                'about.subtitle': 'Materializando<br class="br-mobile"> sua visão de lar.',
                'about.p1': 'Axioma, em sua essência, é uma verdade fundamental. Para nós, essa verdade reside na busca incessante pela excelência e na materialização de espaços que transcendem o conceito de moradia.',
                'about.p2': 'Somos uma construtora focada em alto padrão, onde cada detalhe é uma afirmação de sofisticação. Nossa precisão é o compromisso que assumimos, e o resultado é uma obra de arte habitável.',
                'about.p3': 'Sua visão de lar, do conceito à execução impecável, encontra na Axioma o parceiro ideal. Utilizamos materiais nobres e design atemporal para criar legados.',
                'about.imgAlt': 'Arquitetura de Alto Padrão Axioma',
                'portfolio.title': 'NOSSO PORTFÓLIO',
                'portfolio.item1': 'VILLA LUMINA',
                'portfolio.item2': 'RESIDENCIAL MIRANTE',
                'portfolio.item3': 'RESIDENCIAL ÁTRIO',
                'portfolio.item4': 'RESERVA AXIOMA',
                'portfolio.item5': 'VILLA HORIZON',
                'portfolio.desc': 'A excelência se revela nos detalhes. Nosso portfólio é o reflexo da nossa paixão por uma arquitetura atemporal e acabamentos impecáveis. Cada projeto entregue é uma nova referência no alto padrão.',
                'transform.beforeAlt': 'Projeto/Antes',
                'transform.afterAlt': 'Realidade/Depois',
                'transform.beforeMobileAlt': 'Projeto/Antes Mobile',
                'transform.afterMobileAlt': 'Realidade/Depois Mobile',
                'creation.imgAlt': 'Arquitetura Autoral',
                'creation.title': 'ARQUITETURA AUTORAL',
                'creation.subtitle': 'Onde a sua visão ganha forma e estrutura.',
                'creation.p1': 'Acreditamos que cada projeto nasce de uma visão única. Nossa abordagem autoral transforma ideias abstratas em esboços precisos e, em seguida, em estruturas grandiosas. Desenvolvemos soluções arquitetônicas que refletem a sua identidade.',
                'creation.p2': 'No processo de concepção, unimos estética inovadora e funcionalidade inteligente. Nossa equipe de especialistas dedica-se a entender as nuances do que você busca, garantindo projetos exclusivos, sustentáveis e tecnicamente impecáveis.',
                'creation.p3': 'O acompanhamento é integral do traço inicial ao último detalhe do acabamento. Com um design apurado e planejamento rigoroso, sua obra adquire o mais alto nível de performance estrutural e refinamento visual.',
                'footer.cta': 'Pronto para materializar seu sonho?',
                'footer.ctaBtn': 'Saiba mais',
                'footer.quickLinksTitle': 'Links Rápidos',
                'footer.linkAbout': 'Sobre',
                'footer.linkServices': 'Serviços',
                'footer.linkProjects': 'Projetos',
                'footer.linkTestimonials': 'Relatos',
                'footer.linkContact': 'Contato',
                'footer.contactTitle': 'Contato',
                'footer.location': 'São Paulo, Brasil',
                'footer.copyright': '© 2026 Axioma <span style="margin: 0 4px; color: var(--c-accent)">✦</span> Construção Premium',
                'footer.designCredit': 'Design Autoral'
            },
            en: {
                htmlLang: 'en',
                pageTitle: 'Axioma - High-End Construction',
                switcherLabel: 'Language selector',
                'about.title': 'AXIOMA: THE ESSENCE OF HIGH STANDARD',
                'about.subtitle': 'Materializing<br class="br-mobile"> your vision of home.',
                'about.p1': 'Axioma, at its core, is a fundamental truth. For us, that truth lies in the relentless pursuit of excellence and the materialization of spaces that transcend the concept of housing.',
                'about.p2': 'We are a construction company focused on high-end standards, where every detail is a statement of sophistication. Our precision is the commitment we uphold, and the result is a livable work of art.',
                'about.p3': 'Your vision of home, from concept to flawless execution, finds its ideal partner in Axioma. We use noble materials and timeless design to create lasting legacies.',
                'about.imgAlt': 'Axioma High-End Architecture',
                'portfolio.title': 'OUR PORTFOLIO',
                'portfolio.item1': 'VILLA LUMINA',
                'portfolio.item2': 'MIRANTE RESIDENCE',
                'portfolio.item3': 'ATRIUM RESIDENCE',
                'portfolio.item4': 'AXIOMA RESERVE',
                'portfolio.item5': 'VILLA HORIZON',
                'portfolio.desc': 'Excellence reveals itself in the details. Our portfolio reflects our passion for timeless architecture and impeccable finishes. Every delivered project sets a new benchmark in high-end living.',
                'transform.beforeAlt': 'Blueprint/Before',
                'transform.afterAlt': 'Reality/After',
                'transform.beforeMobileAlt': 'Blueprint/Before Mobile',
                'transform.afterMobileAlt': 'Reality/After Mobile',
                'creation.imgAlt': 'Signature Architecture',
                'creation.title': 'SIGNATURE ARCHITECTURE',
                'creation.subtitle': 'Where your vision takes shape and structure.',
                'creation.p1': 'We believe every project is born from a unique vision. Our signature approach transforms abstract ideas into precise sketches and then into grand structures. We develop architectural solutions that reflect your identity.',
                'creation.p2': 'In the design process, we unite innovative aesthetics with intelligent functionality. Our team of specialists is dedicated to understanding every nuance of what you seek, ensuring exclusive, sustainable, and technically flawless projects.',
                'creation.p3': 'Support is comprehensive from the initial sketch to the final finishing detail. With refined design and rigorous planning, your build achieves the highest level of structural performance and visual sophistication.',
                'footer.cta': 'Ready to bring your dream to life?',
                'footer.ctaBtn': 'Learn more',
                'footer.quickLinksTitle': 'Quick Links',
                'footer.linkAbout': 'About',
                'footer.linkServices': 'Services',
                'footer.linkProjects': 'Projects',
                'footer.linkTestimonials': 'Testimonials',
                'footer.linkContact': 'Contact',
                'footer.contactTitle': 'Contact',
                'footer.location': 'São Paulo, Brazil',
                'footer.copyright': '© 2026 Axioma <span style="margin: 0 4px; color: var(--c-accent)">✦</span> Premium Construction',
                'footer.designCredit': 'Signature Design'
            }
        };

        function setLanguage(lang) {
            const dict = TRANSLATIONS[lang] || TRANSLATIONS.es;
            const activeLang = TRANSLATIONS[lang] ? lang : 'es';

            document.documentElement.lang = dict.htmlLang;
            document.title = dict.pageTitle;

            const switcher = document.getElementById('lang-switcher');
            if (switcher) {
                switcher.setAttribute('aria-label', dict.switcherLabel);
            }

            document.querySelectorAll('[data-i18n]').forEach((el) => {
                const key = el.getAttribute('data-i18n');
                if (dict[key] !== undefined) {
                    el.textContent = dict[key];
                }
            });

            document.querySelectorAll('[data-i18n-html]').forEach((el) => {
                const key = el.getAttribute('data-i18n-html');
                if (dict[key] !== undefined) {
                    el.innerHTML = dict[key];
                }
            });

            document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
                const key = el.getAttribute('data-i18n-alt');
                if (dict[key] !== undefined) {
                    el.setAttribute('alt', dict[key]);
                }
            });

            document.querySelectorAll('.lang-btn').forEach((btn) => {
                const isSelected = btn.getAttribute('data-lang') === activeLang;
                btn.classList.toggle('active', isSelected);
                btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            });

            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
            }
        }

        document.querySelectorAll('.lang-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const selectedLang = btn.getAttribute('data-lang');
                setLanguage(selectedLang);
            });
        });

        // Garante que ao carregar ou recarregar a página sempre inicie em espanhol
        setLanguage('es');
        window.addEventListener('pageshow', () => {
            setLanguage('es');
        });