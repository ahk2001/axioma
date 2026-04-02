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
                gsap.set(['#logo', '#title'], { opacity: 1, filter: 'blur(0px)' });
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
                .to(['#logo', '#title'], {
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