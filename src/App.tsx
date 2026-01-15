import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';

// Função que remove elementos flutuantes com estilos específicos
const removeFloating = () => {
  document.querySelectorAll(
    '[style*="position: fixed"][style*="bottom"][style*="z-index: 2147483647"]'
  ).forEach(el => el.remove());
};

// Executa a função imediatamente ao carregar
removeFloating();

// Observa mudanças no DOM e reaplica a função se novos elementos forem adicionados
const observer = new MutationObserver(removeFloating);
observer.observe(document.body, { childList: true, subtree: true });

interface CarouselImageSet {
  images: string[];
}

const HorizontalLoopCarousel: React.FC<CarouselImageSet> = ({ images }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let scrollPosition = 0;
    const scrollSpeed = 1;
    const singleSetWidth = images.length * (280 + 24);

    const animate = () => {
      if (!scrollContainer) return;

      scrollPosition += scrollSpeed;

      if (scrollPosition >= singleSetWidth) {
        scrollPosition = 0;
      }

      scrollContainer.scrollLeft = scrollPosition;

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [images.length]);

  const tripleImages = [...images, ...images, ...images];

  return (
    <div className="w-full overflow-hidden">
      <div
        ref={scrollContainerRef}
        className="overflow-x-hidden"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        <div className="flex gap-6 w-max">
          {tripleImages.map((image, index) => (
            <div
              key={index}
              className="flex-shrink-0 rounded-lg overflow-hidden"
              style={{ width: '280px', height: '400px' }}
            >
              <img
                src={image}
                alt={`Carousel item ${(index % images.length) + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

function App() {
  const [currentModuleSlide, setCurrentModuleSlide] = useState(0);
  const [currentRecipeSlide, setCurrentRecipeSlide] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const moduleCarouselRef = useRef<HTMLDivElement>(null);
  const recipeCarouselRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);

  const moduleImages = [
    'https://i.imgur.com/Y7ATnZv.png',
    'https://i.imgur.com/OEtB91r.png',
    'https://i.imgur.com/DofXqXZ.png',
    'https://i.imgur.com/XDOTLL4.png',
    'https://i.imgur.com/QOzUerN.png',
    'https://i.imgur.com/WRnb166.png',
    'https://i.imgur.com/sTvphQR.png',
    'https://i.imgur.com/WRrhr04.png',
    'https://i.imgur.com/fi7X3RP.png',
  ];


  const recipeImages = [
    'https://i.imgur.com/aysC37G.png',
    'https://i.imgur.com/jIagNzx.png',
    'https://i.imgur.com/ZR7RdjQ.png',
    'https://i.imgur.com/i7YXF2J.jpeg',
    'https://i.imgur.com/UIfriPa.png',
    'https://i.imgur.com/JcQD59c.jpeg',

  ];

  const handleCheckoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (window.fbq) {
      window.fbq('track', 'InitiateCheckout');
    }

    // Captura os UTMs da URL atual
    const urlParams = new URLSearchParams(window.location.search);
    const checkoutBaseUrl = 'https://www.ggcheckout.com/checkout/v2/dODKYF2198rfaabY4tIT';

    // Cria o objeto de UTMs
    const utmParams = new URLSearchParams();

    // Lista de parâmetros UTM para capturar
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck', 'fbclid', 'gclid'];

    utmKeys.forEach(key => {
      const value = urlParams.get(key);
      if (value) {
        utmParams.append(key, value);
      }
    });

    // Monta a URL final com os UTMs
    const checkoutUrl = utmParams.toString()
      ? `${checkoutBaseUrl}?${utmParams.toString()}`
      : checkoutBaseUrl;

    setTimeout(() => {
      window.location.href = checkoutUrl;
    }, 300);
  };

  const scrollToOffer = () => {
    const offerSection = document.getElementById('offer-section');
    if (offerSection) {
      offerSection.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  };

  const handlePlayVideo = () => {
    setIsVideoPlaying(true);
    setVideoEnded(false);
  };

  const handleRestartVideo = () => {
    setIsVideoPlaying(false);
    setVideoEnded(false);
    setTimeout(() => {
      setIsVideoPlaying(true);
    }, 100);
  };

  useEffect(() => {
    if (isVideoPlaying && iframeRef.current) {
      const checkVideoEnd = setInterval(() => {
        const iframe = iframeRef.current;
        if (iframe) {
          try {
            const player = iframe.contentWindow;
            if (player) {
              player.postMessage('{"event":"listening"}', '*');
            }
          } catch (e) {
          }
        }
      }, 1000);

      const handleMessage = (event: MessageEvent) => {
        if (event.origin === 'https://www.youtube.com') {
          try {
            const data = JSON.parse(event.data);
            if (data.event === 'onStateChange' && data.info === 0) {
              setVideoEnded(true);
            }
          } catch (e) {
          }
        }
      };

      window.addEventListener('message', handleMessage);

      return () => {
        clearInterval(checkVideoEnd);
        window.removeEventListener('message', handleMessage);
      };
    }
  }, [isVideoPlaying]);

  useEffect(() => {
    const moduleInterval = setInterval(() => {
      setCurrentModuleSlide((prev) => (prev + 1) % moduleImages.length);
    }, 5000);

    return () => clearInterval(moduleInterval);
  }, []);

  useEffect(() => {
    const recipeInterval = setInterval(() => {
      setCurrentRecipeSlide((prev) => (prev + 1) % recipeImages.length);
    }, 5000);

    return () => clearInterval(recipeInterval);
  }, []);

  return (
    <>
      <div className="min-h-screen bg-black text-white font-display overflow-x-hidden" style={{ backgroundColor: '#000000' }}>
      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="hero-bg absolute inset-0 z-0" />

        <div className="relative z-10 w-full">
          <div className="hero-content max-w-7xl mx-auto px-6 md:px-20 lg:px-20 py-10 md:py-20 -mt-16">
            <div className="hero-text text-center md:text-left md:max-w-2xl mt-8 md:mt-12">
              <div className="text-center md:text-left mb-8 md:mb-10">
                <img
                  src="https://i.imgur.com/i0mNe4Y.png"
                  alt="Guitarra"
                  className="hero-logo max-w-[180px] md:max-w-[240px] w-auto h-auto"
                  fetchpriority="high"
                  decoding="async"
                />
              </div>

              <div className="hero-title max-w-[600px] mx-auto md:mx-0 space-y-4 text-center md:text-left">
                <h1 className="text-[22px] md:text-4xl lg:text-5xl font-bold leading-tight text-white text-center md:text-left">
         🧶 200 RECEITAS PRA FAZER BOLSAS DE CROCHÊ (MESMO SE VOCÊ NUNCA FEZ UMA ANTES) + Aulas em vídeo passo a passo    </h1>

                <div className="space-y-2">
                  <p className="hero-subtitle text-[14px] md:text-xl text-gray-300 font-bold leading-relaxed text-center md:text-left max-w-[320px] md:max-w-none mx-auto md:mx-0">
                    Receba uma seleção com 200 receitas de bolsas <span style={{ color: '#ac2cef' }}>mordenas e organizadas</span> + vídeo-aulas passo a passo. Aprenda a criar bolsas lindas, <span style={{ color: '#ac2cef' }}>evoluir suas técnicas e transformar seu crochê em uma renda</span> 
                  </p>
                </div>
              </div>

              <div className="flex justify-center md:justify-start mt-6">
                <button
                  onClick={scrollToOffer}
                  className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70"
                  style={{
                    background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                    boxShadow: '0 0 20px rgba(34,197,94,0.1)'
                  }}
                >
                  <div className="relative h-6 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ENTRAR</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                      <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segunda dobra - O que você vai receber */}
      <section className="py-20 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
             O que você vai <span style={{ color: '#ac2cef' }}>RECEBER:</span>
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="p-8 bg-gradient-to-r from-gray-900/50 to-black/50 rounded-lg border transition-all duration-300" style={{ borderColor: 'rgba(167, 139, 250, 0.3)', boxShadow: '0 0 20px rgba(167, 139, 250, 0.05)' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">✅</span>
                    <p className="text-white font-medium">Acesso a Mais 200 receitas (EXCLUSIVAS) fáceis de seguir</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🧵</span>
                    <p className="text-white font-medium">+De 30 Vídeo Aulas Passo a Passo ( Do 0 ao mais Avançado )</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🪡</span>
                    <p className="text-white font-medium">Indicação de Loja para Comprar Materiais com um Preço Acessivel</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">📲</span>
                    <p className="text-white font-medium">Atualizações de Gráficos e vídeo aulas Todos os Meses</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">👜</span>
                    <p className="text-white font-medium">Receitas prontas pra baixar e imprimir</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">💬</span>
                    <p className="text-white font-medium">Grupo VIP SELETO com as melhores crocheteiras do Brasil </p>
                  </div>

                   <div className="flex items-start gap-3">
                    <span className="text-2xl">💻</span>
                    <p className="text-white font-medium">Vai aprender a criar uma Loja de Crochê online e vai lucrar muito !</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🎁</span>
                    <p className="text-white font-medium">Bônus liberado logo após o acesso</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-gray-800 transition-all duration-300 hover:border-gray-800"
            style={{
              background: 'linear-gradient(145deg, rgba(17,24,39,0.5) 0%, rgba(55,65,81,0.8) 100%)',
              boxShadow: '0 0 20px rgba(107,114,128,0.1)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO TODO CONTEÚDO</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção Módulos do Curso */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-black">
              Módulos do <span style={{ color: '#111111' }}>Curso</span>
            </h2>
          </div>

          <div className="w-full">
            <HorizontalLoopCarousel images={moduleImages} />
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border-2 transition-all duration-300"
            style={{
              background: 'linear-gradient(145deg, rgba(245, 245, 245, 0.0) 0%, rgba(245, 245, 245, 0.0) 100%)',
              boxShadow: '0 0 20px rgba(255, 255, 255, 0)',
              borderColor: '#111111'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-black font-bold uppercase tracking-wide">VER MÓDULOS COMPLETOS</span>
                <ArrowRight className="w-5 h-5 text-black" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-black font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                <ArrowRight className="w-5 h-5 text-black animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Bônus */}
      <section className="py-20 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
              <span style={{ color: '#ac2cef' }}>BÔNUS</span> EXCLUSIVOS:
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="relative text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 transition-all duration-300 hover:transform hover:scale-105 max-w-[320px] mx-auto" style={{ borderColor: 'rgba(167, 139, 250, 0.3)', boxShadow: '0 0 15px rgba(167, 139, 250, 0.1)' }}>
              <div className="mb-4">
                <span className="text-2xl">🎁</span>
                <h3 style={{ color: '#ac2cef' }} className="font-bold text-lg mt-2 mb-3">BÔNUS 1:</h3>
                <h4 className="text-white font-bold text-base mb-3">Como precificar suas bolsas (Aplicativo + vídeo)</h4>
                <p className="text-gray-300 text-sm mb-4">Aprenda a cobrar o preço certo e aumentar seu lucro sem perder clientes.</p>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-2 relative">
                  <span className="relative">
                    R$47,00
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-red-800 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>
              </div>
            </div>

            <div className="relative text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 transition-all duration-300 hover:transform hover:scale-105 max-w-[320px] mx-auto" style={{ borderColor: 'rgba(167, 139, 250, 0.3)', boxShadow: '0 0 15px rgba(167, 139, 250, 0.1)' }}>
              <div className="mb-4">
                <span className="text-2xl">🎁</span>
                <h3 style={{ color: '#ac2cef' }} className="font-bold text-lg mt-2 mb-3">BÔNUS 2:</h3>
                <h4 className="text-white font-bold text-base mb-3">Como lavar e cuidar das suas bolsas (guia prático)</h4>
                <p className="text-gray-300 text-sm mb-4">Dicas simples pra manter suas peças lindas e duradouras.</p>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-2 relative">
                  <span className="relative">
                    R$37,00
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-red-800 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>
              </div>
            </div>

            <div className="relative text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 transition-all duration-300 hover:transform hover:scale-105 max-w-[320px] mx-auto" style={{ borderColor: 'rgba(167, 139, 250, 0.3)', boxShadow: '0 0 15px rgba(167, 139, 250, 0.1)' }}>
              <div className="mb-4">
                <span className="text-2xl">🎁</span>
                <h3 style={{ color: '#ac2cef' }} className="font-bold text-lg mt-2 mb-3">BÔNUS 3:</h3>
                <h4 className="text-white font-bold text-base mb-3">Estratégias pra vender suas bolsas todos os dias</h4>
                <p className="text-gray-300 text-sm mb-4">Aprenda como divulgar e conquistar suas primeiras clientes.</p>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-2 relative">
                  <span className="relative">
                    R$57,00
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-red-800 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>
              </div>
            </div>

            <div className="relative text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 transition-all duration-300 hover:transform hover:scale-105 max-w-[320px] mx-auto" style={{ borderColor: 'rgba(167, 139, 250, 0.3)', boxShadow: '0 0 15px rgba(167, 139, 250, 0.1)' }}>
              <div className="mb-4">
                <span className="text-2xl">🎁</span>
                <h3 style={{ color: '#ac2cef' }} className="font-bold text-lg mt-2 mb-3">BÔNUS 4:</h3>
                <h4 className="text-white font-bold text-base mb-3">Lista de Fornecedores de Fios, Alças e Materiais</h4>
                <p className="text-gray-300 text-sm mb-4">Economize tempo e dinheiro comprando com quem as crocheteiras profissionais compram.</p>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-2 relative">
                  <span className="relative">
                    R$67,00
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-red-800 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-gray-800 transition-all duration-300 hover:border-gray-800"
            style={{
              background: 'linear-gradient(145deg, rgba(17,24,39,0.5) 0%, rgba(55,65,81,0.8) 100%)',
              boxShadow: '0 0 20px rgba(107,114,128,0.1)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO OS BÔNUS</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Receitas com Imagens */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-black">
              Algumas das <span style={{ color: '#111111' }}>RECEITAS</span> que você vai <span style={{ color: '111111' }}>APRENDER</span>:
            </h2>
          </div>

          <div className="w-full">
            <HorizontalLoopCarousel images={recipeImages} />
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border-2 transition-all duration-300"
            style={{
              background: 'linear-gradient(145deg, rgba(245,245,245,0.0) 0%, rgba(245, 245, 245, 0.0) 100%)',
              boxShadow: '0 0 20px rgba(255, 255, 255, 0)',
              borderColor: '#111111'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-black font-bold uppercase tracking-wide">QUERO APRENDER ESSAS RECEITAS</span>
                <ArrowRight className="w-5 h-5 text-black" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-black font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                <ArrowRight className="w-5 h-5 text-black animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Depoimentos */}
      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
              Veja o que nossas últimas <span style={{ color: '#ac2cef' }}>alunas</span> disseram do <span style={{ color: '#ac2cef' }}>CURSO</span>:
            </h2>
          </div>

          <div className="max-w-[420px] mx-auto">
            <div
              ref={videoRef}
              className="relative rounded-2xl overflow-hidden border transition-all duration-300"
              style={{ paddingBottom: '177.78%', borderColor: 'rgba(185, 69, 245, 0.3)' }}
            >
              {!isVideoPlaying ? (
                <>
                  <div
                    className="absolute inset-0 bg-black flex items-center justify-center cursor-pointer"
                    onClick={handlePlayVideo}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <video
                        src="https://i.imgur.com/gxGhWhf.mp4"
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />
                      <div className="absolute inset-0 bg-black/30"></div>
                    </div>
                    <button
                      className="relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                      style={{
                        background: 'linear-gradient(145deg, rgba(144,69,183,0.92) 0%, rgba(144,69,183,1) 100%)',
                        boxShadow: '0 0 30px rgba(144,69,183,0.6)'
                      }}
                    >
                      <Play className="w-10 h-10 text-white ml-1" fill="white" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <video
                    src="https://i.imgur.com/gxGhWhf.mp4"
                    className="absolute top-0 left-0 w-full h-full"
                    style={{ objectFit: 'cover' }}
                    autoPlay
                    controls
                    title="Depoimento de Aluna"
                  />
                  {videoEnded && (
                    <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-black/50 z-20">
                      <button
                        onClick={handleRestartVideo}
                        className="flex items-center gap-3 px-8 py-4 rounded-xl border border-purple-500/50 transition-all duration-300 hover:scale-105"
                        style={{
                          background: 'linear-gradient(145deg, rgba(144,69,183,0.92) 0%, rgba(144,69,183,1) 100%)',
                          boxShadow: '0 0 30px rgba(144,69,183,0.6)'
                        }}
                      >
                        <RotateCcw className="w-6 h-6 text-white" />
                        <span className="text-white font-bold uppercase tracking-wide">Reiniciar Vídeo</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-white/30 transition-all duration-300 hover:border-white/50"
            style={{
              background: 'linear-gradient(145deg, rgba(13,13,13,0.92) 0%, rgba(40,40,40,0.92) 100%)',
              boxShadow: '0 0 20px rgba(255,255,255,0.1)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO SER A PRÓXIMA</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Oferta */}
      <section id="offer-section" className="py-20 bg-black relative" style={{ zIndex: 10 }}>
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(167, 139, 250, 0.2) 0%, rgba(167, 139, 250, 0.1) 30%, rgba(0, 0, 0, 0) 60%)',
            filter: 'blur(40px)',
            zIndex: -1
          }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative" style={{ zIndex: 20 }}>
          <div className="relative max-w-lg mx-auto">
            <div
              className="absolute inset-0 -m-8 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(167, 139, 250, 0.4) 0%, rgba(167, 139, 250, 0.2) 40%, rgba(0, 0, 0, 0) 70%)',
                filter: 'blur(40px)',
                zIndex: -1
              }}
            />

            <div
              className="rounded-lg border p-8 md:p-12 shadow-2xl"
              style={{
                background: 'radial-gradient(circle at center, #1a1a1a 0%, #0a0a0a 100%)',
                borderColor: '#292929',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)'
              }}
            >

              <div className="text-center">
                <div className="mb-6">
                  <img
                    src="https://i.imgur.com/5oMJVmg.png"
                    alt="GLÊ Logo"
                    className="w-24 md:w-28 h-auto mx-auto"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <h2 className="text-3xl font-bold text-white mb-8 leading-tight">
                  Quanto vai custar<br />tudo isso?
                </h2>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center">
                    <span className="text-white text-sm font-normal">TODOS OS BÔNUS</span>
                    <span className="font-bold text-sm" style={{ color: '#ac2cef' }}>R$ 208,00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white text-sm font-normal">ACESSO VITALÍCIO AO CURSO</span>
                    <span className="font-bold text-sm" style={{ color: '#ac2cef' }}>R$ 97,00</span>
                  </div>
                </div>

                <div className="mb-6">
                  <span className="text-xl text-white font-bold relative inline-block">
                    De R$ 305,00
                    <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-full h-0.5 bg-red-600 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>

                <div className="mb-2">
                  <p
                    className="text-5xl md:text-6xl font-black leading-none mb-3"
                    style={{ color: '#ac2cef' }}
                  >
                    TOTAL: R$19,90
                  </p>
                </div>

                <div className="mb-10">
                  <p className="text-sm text-gray-400 font-normal">Últimas vagas a esse valor</p>
                </div>

                <a
                  href="#"
                  onClick={handleCheckoutClick}
                  className="group relative overflow-hidden w-full px-8 py-4 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70 hover:scale-105 hover:shadow-2xl block"
                  style={{
                    background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                    boxShadow: '0 0 20px rgba(34,197,94,0.1)'
                  }}
                >
                  <div className="relative h-6 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ENTRAR</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO FAZER BOLSAS</span>
                      <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Garantia */}
<section className="pt-10 pb-20 bg-black">
  <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

    {/* Selo */}
    <div className="mb-4 md:mb-6">
      <img
        src="https://i.imgur.com/s2yXq5U.png"
        alt="Selo Garantia 15 Dias"
        className="w-36 md:w-48 h-auto mx-auto"
        loading="lazy"
        decoding="async"
      />
    </div>

    {/* Título */}
    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 md:mb-6">
      Garantia incondicional de 15 dias
    </h2>

    {/* Texto */}
    <p className="text-base md:text-lg text-gray-300 leading-relaxed">
      Se em 15 dias você sentir que não é pra você, te devolvemos 100% do valor.
      Sem letra miúda. Sem questionamento.
      <span style={{ color: '#ac2cef' }}> Você entra com confiança. E se não sentir que é pra você — sai sem prejuízo.</span>
    </p>

  </div>
</section>

      {/* Seção de Suporte */}
      <section
        className="relative flex items-center justify-center overflow-hidden py-48 md:py-0"
        style={{
          width: '100vw',
          height: '23.08vw',
          minHeight: '200px',
          maxHeight: '960px'
        }}
      >
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            backgroundImage: 'url(https://gledigital.com/wp-content/uploads/2025/07/Design-sem-nome-48-scaled.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'top center',
            backgroundRepeat: 'no-repeat',
            opacity: 0.6,
            filter: 'blur(10px)'
          }}
        />

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="hidden md:block">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-4 sm:mb-6">
              Mesmo assim, ainda possui dúvidas?
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-white leading-relaxed mb-6 sm:mb-8 px-2">
              Fale com o nosso time de suporte pelo whatsapp
            </p>

            <div className="flex relative items-center justify-center">
              <img
                src="https://gledigital.com/wp-content/uploads/2025/07/WhatsApp.svg_.webp"
                alt="WhatsApp"
                className="absolute left-0 w-20 h-20"
                style={{ transform: 'translateX(-15px)' }}
                loading="lazy"
                decoding="async"
              />
              <a
                href="https://wa.me/5591981205826?text=Oi%2C%20tenho%20uma%20d%C3%BAvida"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden inline-block w-80 px-6 py-3 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70"
                style={{
                  background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                  boxShadow: '0 0 20px rgba(34,197,94,0.4)'
                }}
              >
                <div className="relative h-5 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                    <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">TIRE SUAS DÚVIDAS</span>
                    <ArrowRight className="w-5 h-5 text-white" />
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">ABRIR CONVERSA</span>
                    <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div className="md:hidden">
            <div className="text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 hover:border-purple-500/50 transition-all duration-300 max-w-[320px] mx-auto">
              <h2 className="text-xl font-bold text-white mb-4">
                Mesmo assim, ainda possui dúvidas?
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed mb-6">
                Fale com o nosso time de suporte pelo whatsapp
              </p>

              <div className="flex flex-col items-center gap-3">
                <a
                  href="https://wa.me/5591982201066?text=Oi%2C%20tenho%20uma%20d%C3%BAvida"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden inline-block w-full px-6 py-3 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70"
                  style={{
                    background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                    boxShadow: '0 0 20px rgba(34,197,94,0.1)'
                  }}
                >
                  <div className="relative h-5 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">TIRE SUAS DÚVIDAS</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">ABRIR CONVERSA</span>
                      <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                </a>
                <img
                  src="https://gledigital.com/wp-content/uploads/2025/07/WhatsApp.svg_.webp"
                  alt="WhatsApp"
                  className="w-12 h-12"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Aviso */}
      <section className="py-16" style={{ background: 'linear-gradient(to bottom, #000000 0%, #0a0a0a 100%)' }}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-black rounded-xl p-8 md:p-10 shadow-2xl transition-all duration-500 hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-black">
            <div className="text-white space-y-4">
              <p className="text-base leading-relaxed">
                O crochê é uma arte que <span style={{ color: '#ac2cef' }}>transforma vidas</span>. Hoje, você não encontrou só um <span style={{ color: '#ac2cef' }}>curso</span> — você encontrou uma <span style={{ color: '#ac2cef' }}>comunidade inteira</span> focada em fazer você <span style={{ color: '#ac2cef' }}>criar de verdade</span>.
              </p>

              <p className="text-base leading-relaxed">
                Não desperdice essa <span style={{ color: '#ac2cef' }}>chance</span>. É <span style={{ color: '#ac2cef' }}>simples</span>, <span style={{ color: '#ac2cef' }}>acessível</span> e <span style={{ color: '#ac2cef' }}>funciona</span>. Basta dar o primeiro passo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-4 text-center bg-black/80 backdrop-blur-sm">
        <p className="text-gray-400">
          <span className="text-gray-500 font-bold">©</span>
          <span className="font-bold text-[#ac2cef]"> @crocheedeluxo</span>
          <span> - Todos os Direitos Reservados</span>
        </p>
      </footer>

      </div>
    </>
  );
}

export default App;
