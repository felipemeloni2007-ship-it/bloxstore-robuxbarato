// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import robuxAsset from '@/assets/robux.png.asset.json';
import robloxLogoAsset from '@/assets/roblox-logo.jpg.asset.json';
import nightsAsset from '@/assets/roblox-99nights.png.asset.json';
import valorantAsset from '@/assets/valorant.png.asset.json';
import vpAsset from '@/assets/vp.webp.asset.json';
import freefireAsset from '@/assets/freefire.png.asset.json';
import lolAsset from '@/assets/lol.jpg.asset.json';
import brawlAsset from '@/assets/brawlstars.jpg.asset.json';
import gemaAsset from '@/assets/gema.png.asset.json';
import vbucksAsset from '@/assets/vbucks.png.asset.json';
import rpAsset from '@/assets/rp.webp.asset.json';
import gemasAsset from '@/assets/gemas.webp.asset.json';
import stumbleAsset from '@/assets/stumbleguys.jpg.asset.json';
import wildriftAsset from '@/assets/wildrift.jpg.asset.json';
import bannerAsset from '@/assets/banner-bloxstore.png.asset.json';
import logoAsset from '@/assets/logo-bloxstore.webp.asset.json';
import growGardenAsset from '@/assets/grow-a-garden.webp.asset.json';
import robuxBaratoAsset from '@/assets/robux-barato.jpg.asset.json';
import mm2Asset from '@/assets/mm2-shop.png.asset.json';
import jujutsuAsset from '@/assets/jujutsu-shenanigans.png.asset.json';
import demonSlayerAsset from '@/assets/demon-slayer-rpg.png.asset.json';
import lolCoverAsset from '@/assets/lol-cover.webp.asset.json';
import { 
  Coins, 
  TrendingDown, 
  ShieldCheck, 
  Users, 
  CheckCircle2, 
  Copy, 
  ExternalLink, 
  Lock, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight, 
  Star, 
  Sparkles, 
  Info, 
  Menu, 
  X, 
  QrCode, 
  Wallet,
  Gamepad2,
  Mail,
  User,
  Activity,
  HeartHandshake,
  Check,
  HelpCircle,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  AlertCircle,
  Clock,
  Award,
  MessageSquare,
  Send,
  ArrowLeft,

  LogIn,
  LogOut
} from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

// Função auxiliar para calcular o CRC16 CCITT padrão do Pix
function calculateCRC16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    let x = ((crc >> 8) ^ str.charCodeAt(i)) & 0xFF;
    x ^= x >> 4;
    crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Código Pix oficial da loja (copia e cola / QR Code)
const PIX_PAYLOAD = "00020126580014br.gov.bcb.pix0136a4002eb8-963b-4e03-875c-e2d415d0a45a5204000053039865802BR5925Oliver Vilanova Barbosa D6009Sao Paulo62290525REC6A78C378267795600965976304DE8D";

const generatePixPayload = (_value) => PIX_PAYLOAD;

const GAMES_CATALOG = {
  roblox: { name: 'Roblox', currency: 'Robux', type: 'gamepass', icon: Coins },
  valorant: { name: 'Valorant', currency: 'VP', type: 'riot-pin', icon: Gamepad2 },
  freefire: { name: 'Free Fire', currency: 'Diamantes', type: 'id-player', icon: Gamepad2 },
  lol: { name: 'League of Legends', currency: 'RP', type: 'riot-pin', icon: Gamepad2 },
  wildrift: { name: 'Wild Rift', currency: 'Wild Cores', type: 'riot-pin', icon: Gamepad2 },
  stumbleguys: { name: 'Stumble Guys', currency: 'Gemas', type: 'id-player', icon: Gamepad2 },
  brawlstars: { name: 'Brawl Stars', currency: 'Gemas', type: 'id-player', icon: Gamepad2 }
};

const GAME_IMAGES = {
  roblox: { cover: robloxLogoAsset.url, coin: robuxAsset.url },
  valorant: { cover: valorantAsset.url, coin: vpAsset.url },
  freefire: { cover: freefireAsset.url, coin: gemaAsset.url },
  lol: { cover: lolCoverAsset.url, coin: rpAsset.url },
  wildrift: { cover: wildriftAsset.url, coin: rpAsset.url },
  stumbleguys: { cover: stumbleAsset.url, coin: gemasAsset.url },
  brawlstars: { cover: brawlAsset.url, coin: gemaAsset.url }
};

const SECOND_SLIDES = [
  { key: 'roblox', title: 'Grow a Garden', subtitle: 'Robux barato para turbinar sua fazenda: sementes, pets e upgrades.', image: growGardenAsset.url, coin: robuxAsset.url, currency: 'Robux' },
  { key: 'roblox', title: 'Murder Mystery 2', subtitle: 'Compre Robux e garanta as facas e caixas misteriosas do MM2.', image: mm2Asset.url, coin: robuxAsset.url, currency: 'Robux' },
  { key: 'roblox', title: 'Jujutsu Shenanigans', subtitle: 'Robux entregue via gamepass para evoluir mais rápido.', image: jujutsuAsset.url, coin: robuxAsset.url, currency: 'Robux' },
  { key: 'roblox', title: 'Demon Slayer RPG', subtitle: 'Passes e itens do seu RPG favorito com 40% OFF.', image: demonSlayerAsset.url, coin: robuxAsset.url, currency: 'Robux' },
  { key: 'lol', title: 'RP para League of Legends', subtitle: 'Skins e passes com desconto, entrega via Riot PIN.', image: lolCoverAsset.url, coin: rpAsset.url, currency: 'RP' },
  { key: 'wildrift', title: 'Wild Rift com RP', subtitle: 'Recarregue seu RP no Wild Rift em minutos.', image: wildriftAsset.url, coin: rpAsset.url, currency: 'RP' },
  { key: 'stumbleguys', title: 'Gemas no Stumble Guys', subtitle: 'Skins e emotes com recarga direta por ID.', image: stumbleAsset.url, coin: gemasAsset.url, currency: 'Gemas' }
];

const gamePackages = {
  roblox: [
    { amount: 80, label: 'Bolso Cheio', badge: 'Econômico' },
    { amount: 100, label: 'Inicial', badge: 'Mais Barato' },
    { amount: 200, label: 'Aventureiro', badge: 'Popular' },
    { amount: 500, label: 'Gamer Casual', badge: 'Recomendado' },
    { amount: 1000, label: 'Pro Gamer', badge: 'Mais Vendido' },
    { amount: 5000, label: 'Lendário', badge: 'Super Desconto' },
    { amount: 12000, label: 'Magnata do Blox', badge: 'Melhor Custo' }
  ],
  valorant: [
    { amount: 475, label: 'Agente Inicial', badge: 'Econômico' },
    { amount: 1200, label: 'Passe Garantido', badge: 'Mais Vendido' },
    { amount: 2575, label: 'Colecionador', badge: 'Popular' },
    { amount: 5400, label: 'Radiante', badge: 'Super Desconto' },
    { amount: 10500, label: 'Imortal', badge: 'Melhor Custo' }
  ],
  freefire: [
    { amount: 100, label: 'Pacote Drop', badge: 'Econômico' },
    { amount: 310, label: 'Mochila Cheia', badge: 'Popular' },
    { amount: 520, label: 'Cartão Booyah', badge: 'Mais Vendido' },
    { amount: 1060, label: 'Elite Pass', badge: 'Recomendado' },
    { amount: 2180, label: 'Diamantes VIP', badge: 'Super Desconto' },
    { amount: 5600, label: 'Mestre FF', badge: 'Melhor Custo' }
  ],
  lol: [
    { amount: 650, label: 'Iniciante Summoner', badge: 'Econômico' },
    { amount: 1380, label: 'Passe de Batalha', badge: 'Mais Vendido' },
    { amount: 2800, label: 'Lendário', badge: 'Popular' },
    { amount: 5000, label: 'Mítico', badge: 'Super Desconto' },
    { amount: 7200, label: 'Challenger', badge: 'Melhor Custo' }
  ],
  wildrift: [
    { amount: 500, label: 'Wild Start', badge: 'Econômico' },
    { amount: 1000, label: 'Core Rift', badge: 'Mais Vendido' },
    { amount: 2000, label: 'Master Rift', badge: 'Popular' },
    { amount: 4000, label: 'Grandmaster', badge: 'Super Desconto' }
  ],
  stumbleguys: [
    { amount: 250, label: 'Gemas Iniciais', badge: 'Econômico' },
    { amount: 800, label: 'Passe Stumble', badge: 'Mais Vendido' },
    { amount: 1600, label: 'Coroa de Ouro', badge: 'Popular' },
    { amount: 4500, label: 'Pro Stumbler', badge: 'Melhor Custo' }
  ],
  brawlstars: [
    { amount: 80, label: 'Gemas Rápidas', badge: 'Econômico' },
    { amount: 360, label: 'Brawl Pass', badge: 'Mais Vendido' },
    { amount: 950, label: 'Mega Caixa', badge: 'Popular' },
    { amount: 2000, label: 'Pro Brawler', badge: 'Super Desconto' }
  ]
};

export default function BloxStore() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activePage, setActivePage] = useState('home');
  const [selectedGame, setSelectedGame] = useState('roblox'); 
  
  // Modal e Checkout
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [checkoutMode, setCheckoutMode] = useState('cart'); // 'cart' | 'direct'
  const [directPackage, setDirectPackage] = useState(null);
  
  // Entradas de Identificação (Checkout Unificado)
  const [username, setUsername] = useState('');
  const [gamepassLink, setGamepassLink] = useState('');
  const [riotId, setRiotId] = useState('');
  const [email, setEmail] = useState('');
  const [playerId, setPlayerId] = useState('');
  
  const [copiedPix, setCopiedPix] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recentSales, setRecentSales] = useState([]);
  
  // Estado do Hero Slider
  const [heroSlide, setHeroSlide] = useState(0);
  const [gameSlide, setGameSlide] = useState(0);
  
  // Estado do Chat
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Olá! Bem-vindo ao suporte automatizado da BloxStore. Como posso ajudar você hoje?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);
  
  const [machineId, setMachineId] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState(''); 
  const [viewingOrderDetails, setViewingOrderDetails] = useState(null); 
  const [showPaymentDetails, setShowPaymentDetails] = useState(false); 

  const [cart, setCart] = useState(() => {
    const saved = typeof window === 'undefined' ? null : localStorage.getItem('blox_cart_items');
    return saved ? JSON.parse(saved) : [];
  });

  const [ordersHistory, setOrdersHistory] = useState(() => {
    const saved = typeof window === 'undefined' ? null : localStorage.getItem('blox_orders_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    let storedId = localStorage.getItem('blox_machine_uuid');
    if (!storedId) {
      const generateRandomHex = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1).toUpperCase();
      storedId = `BLOX-MCH-${generateRandomHex()}-${generateRandomHex()}`;
      localStorage.setItem('blox_machine_uuid', storedId);
    }
    setMachineId(storedId);

    // Auto-play do Hero Slider
    const sliderInterval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 3);
      setGameSlide((prev) => (prev + 1) % SECOND_SLIDES.length);
    }, 5000);
    return () => clearInterval(sliderInterval);
  }, []);

  // Simulação de Vendas Recentes
  useEffect(() => {
    const names = ['Gabriel', 'Lucas', 'Mariana', 'Beatriz', 'Felipe', 'Rafael'];
    const interval = setInterval(() => {
      const gameKeys = Object.keys(GAMES_CATALOG);
      const randGame = gameKeys[Math.floor(Math.random() * gameKeys.length)];
      const randPkg = gamePackages[randGame][Math.floor(Math.random() * gamePackages[randGame].length)];
      setRecentSales(prev => [
        { id: Date.now(), name: names[Math.floor(Math.random() * names.length)], game: randGame, amount: randPkg.amount, suffix: GAMES_CATALOG[randGame].currency, time: 'Agora mesmo' },
        ...prev.slice(0, 2)
      ]);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Rola o chat para baixo
  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatOpen]);

  // Carrega os pedidos salvos na conta do cliente
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error || !active || !data) return;
      const mapped = data.map(row => ({
        orderId: row.order_code,
        date: new Date(row.created_at).toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        items: row.items || [],
        price: Number(row.price).toFixed(2),
        status: row.status,
        username: row.game_username || '',
        gamepassLink: row.gamepass_link || '',
        riotId: row.riot_id || '',
        email: row.contact_email || '',
        playerId: row.player_id || ''
      }));
      setOrdersHistory(mapped);
      localStorage.setItem('blox_orders_history', JSON.stringify(mapped));
    })();
    return () => { active = false; };
  }, [user]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setOrdersHistory([]);
    localStorage.removeItem('blox_orders_history');
    showToast('Você saiu da sua conta.', 'info');
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type }), 3500);
  };

  const getPackagePrices = (amount, game) => {
    let unitRate = 0.035;
    if (game === 'roblox') unitRate = 0.033167; // 1000 Robux = R$ 19,90 com 40% OFF
    if (game === 'valorant') unitRate = 0.03;
    if (game === 'freefire') unitRate = 0.025;
    if (game === 'lol') unitRate = 0.033;
    if (game === 'wildrift') unitRate = 0.03;
    if (game === 'stumbleguys') unitRate = 0.018;
    if (game === 'brawlstars') unitRate = 0.022;

    const official = amount * unitRate;
    const discounted = official * 0.6; // 40% OFF
    return {
      official: official.toFixed(2),
      discounted: discounted.toFixed(2),
      savings: (official - discounted).toFixed(2),
      gamepass: game === 'roblox' ? Math.ceil(amount / 0.70) : 0,
      currencyName: GAMES_CATALOG[game]?.currency || 'Moedas',
      deliveryMethod: GAMES_CATALOG[game]?.type === 'riot-pin' ? 'Código Riot PIN via E-mail' : GAMES_CATALOG[game]?.type === 'gamepass' ? 'Gamepass do Roblox' : 'Recarga Direta por ID'
    };
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (parseFloat(item.discounted) * item.quantity), 0).toFixed(2);
  };

  const handleAddToCart = (pkg, game) => {
    const currentTotalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (currentTotalQty >= 5) {
      showToast("Carrinho cheio! Limite máximo de 5 pacotes.", "error");
      return;
    }

    const calculatedPrices = getPackagePrices(pkg.amount, game);
    const cartItemId = `${game}-${pkg.amount}`;
    
    const existingIndex = cart.findIndex(item => item.id === cartItemId);
    let updatedCart;
    
    if (existingIndex > -1) {
      updatedCart = cart.map((item, idx) => idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item);
    } else {
      updatedCart = [...cart, { id: cartItemId, amount: pkg.amount, label: pkg.label, badge: pkg.badge, game, quantity: 1, ...calculatedPrices }];
    }
    
    setCart(updatedCart);
    localStorage.setItem('blox_cart_items', JSON.stringify(updatedCart));
    showToast(`Adicionado ao carrinho: ${pkg.amount} ${GAMES_CATALOG[game].currency}!`, 'success');
  };

  const handleDecreaseQty = (id) => {
    const updatedCart = cart.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item);
    setCart(updatedCart);
    localStorage.setItem('blox_cart_items', JSON.stringify(updatedCart));
  };

  const handleIncreaseQty = (id) => {
    if (cart.reduce((sum, item) => sum + item.quantity, 0) >= 5) {
      showToast("Limite de 5 pacotes atingido!", "error");
      return;
    }
    const updatedCart = cart.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item);
    setCart(updatedCart);
    localStorage.setItem('blox_cart_items', JSON.stringify(updatedCart));
  };

  const handleRemoveFromCart = (id) => {
    const updatedCart = cart.filter(item => item.id !== id);
    setCart(updatedCart);
    localStorage.setItem('blox_cart_items', JSON.stringify(updatedCart));
    showToast('Item removido.', 'info');
  };

  const handleOpenCheckoutCart = () => {
    if (cart.length === 0) return;
    setCheckoutMode('cart');
    setCheckoutStep(1);
    setIsCheckoutOpen(true);
  };

  const handleOpenCheckoutDirect = (pkg, game) => {
    const calculatedPrices = getPackagePrices(pkg.amount, game);
    setDirectPackage({ ...pkg, ...calculatedPrices, game, quantity: 1 });
    setCheckoutMode('direct');
    setCheckoutStep(1);
    setIsCheckoutOpen(true);
  };

  // Verifica quais inputs são necessários
  const checkoutItems = checkoutMode === 'cart' ? cart : (directPackage ? [directPackage] : []);
  const needsRoblox = checkoutItems.some(item => GAMES_CATALOG[item.game].type === 'gamepass');
  const needsRiot = checkoutItems.some(item => GAMES_CATALOG[item.game].type === 'riot-pin');
  const needsPlayerId = checkoutItems.some(item => GAMES_CATALOG[item.game].type === 'id-player');
  const checkoutTotalValue = checkoutMode === 'cart' ? getCartTotal() : (directPackage ? parseFloat(directPackage.discounted).toFixed(2) : "0.00");

  const handleStep1Submit = (e) => {
    e.preventDefault();

    if (needsRoblox) {
      if (!username.trim() || !gamepassLink.trim() || !gamepassLink.includes('roblox.com')) {
        return showToast('Preencha os dados do Roblox corretamente.', 'error');
      }
    }
    if (needsRiot) {
      if (!riotId.trim() || !riotId.includes('#') || !email.trim() || !email.includes('@')) {
        return showToast('Preencha o Riot ID e E-mail corretamente.', 'error');
      }
    }
    if (needsPlayerId) {
      if (!playerId.trim()) {
        return showToast('Insira o ID de Jogador.', 'error');
      }
    }

    const newOrderId = `BLOX-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const pendingOrder = {
      orderId: newOrderId,
      date: new Date().toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      items: checkoutItems.map(item => ({ game: item.game, amount: item.amount, qty: item.quantity, currency: item.currencyName })),
      price: checkoutTotalValue,
      status: 'Aguardando Pagamento',
      username, gamepassLink, riotId, email, playerId
    };

    setCurrentOrderId(newOrderId);
    const updatedHistory = [pendingOrder, ...ordersHistory];
    setOrdersHistory(updatedHistory);
    localStorage.setItem('blox_orders_history', JSON.stringify(updatedHistory));

    if (user) {
      supabase.from('orders').insert({
        user_id: user.id,
        order_code: newOrderId,
        items: pendingOrder.items,
        price: Number(checkoutTotalValue),
        status: 'Aguardando Pagamento',
        game_username: username || null,
        gamepass_link: gamepassLink || null,
        riot_id: riotId || null,
        contact_email: email || null,
        player_id: playerId || null
      }).then(({ error }) => {
        if (error) showToast('Não foi possível salvar o pedido na sua conta.', 'error');
      });
    }

    setCheckoutStep(2); 
  };

  const handleConfirmPixPayment = () => {
    const updatedHistory = ordersHistory.map(order => order.orderId === currentOrderId ? { ...order, status: 'Em Processamento' } : order);
    setOrdersHistory(updatedHistory);
    localStorage.setItem('blox_orders_history', JSON.stringify(updatedHistory));

    if (user) {
      supabase.from('orders').update({ status: 'Em Processamento' }).eq('order_code', currentOrderId).then(() => {});
    }

    if (checkoutMode === 'cart') {
      setCart([]);
      localStorage.removeItem('blox_cart_items');
    }
    showToast('Pagamento aprovado!', 'success');
    setCheckoutStep(3); 
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    
    // Adiciona msg do usuário
    const newMessages = [...chatMessages, { sender: 'user', text: chatInput }];
    setChatMessages(newMessages);
    setChatInput('');

    // Simula tempo de digitação do Bot e responde com link
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev, 
        { sender: 'bot', text: 'Entendi! Para tratar dessa questão com segurança, um atendente humano precisará analisar seu caso. Acesse nosso servidor e abra um ticket:', isLink: true }
      ]);
    }, 800);
  };

  const navigateToPage = (pageName) => {
    setActivePage(pageName);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenOrderDetails = (order) => {
    setViewingOrderDetails(order);
    setShowPaymentDetails(false); 
  };

  return (
    <div className="min-h-screen bg-[#0A0910] text-gray-100 font-sans selection:bg-purple-600 selection:text-white flex flex-col justify-between">
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-15px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes zoomIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
        .animate-fadeIn { animation: fadeIn 0.25s ease-out forwards; }
        .animate-slideIn { animation: slideIn 0.25s ease-out forwards; }
        .animate-zoomIn { animation: zoomIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
      `}} />

      <div>
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white text-center py-2 px-4 text-xs md:text-sm font-semibold flex items-center justify-center gap-2 relative z-50">
          <Sparkles className="w-4 h-4 animate-pulse text-yellow-300" />
          <span>PROMOÇÃO EXCLUSIVA: Todos os pacotes com 40% OFF!</span>
        </div>

        {/* HEADER / NAVBAR */}
        <div className="px-4 py-4 sticky top-0 z-40">
          <header className="max-w-6xl mx-auto backdrop-blur-lg bg-[#14121c]/85 border border-purple-900/30 rounded-3xl md:rounded-full px-6 py-4 flex items-center justify-between shadow-[0_8px_32px_rgba(124,58,237,0.15)]">
            <button type="button" onClick={() => navigateToPage('home')} className="flex items-center gap-2 focus:outline-none">
              <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2.5 rounded-2xl shadow-[0_0_15px_rgba(124,58,237,0.3)]">
                <Gamepad2 className="w-5 h-5 text-yellow-300" />
              </div>
              <div className="text-left">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-purple-300 to-indigo-400 bg-clip-text text-transparent">BLOX<span className="text-purple-500">STORE</span></span>
                <div className="text-[9px] text-purple-400 font-bold tracking-widest uppercase">Distribuidora</div>
              </div>
            </button>

            {/* Nav Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
              <button onClick={() => navigateToPage('home')} className={`transition-colors ${activePage === 'home' ? 'text-purple-400 font-bold' : 'text-gray-300 hover:text-purple-400'}`}>Início</button>
              <button onClick={() => navigateToPage('games')} className={`transition-colors ${activePage === 'games' ? 'text-purple-400 font-bold' : 'text-gray-300 hover:text-purple-400'}`}>Jogos</button>
              <button onClick={() => navigateToPage('packages')} className={`transition-colors ${activePage === 'packages' ? 'text-purple-400 font-bold' : 'text-gray-300 hover:text-purple-400'}`}>Comprar / Pacotes</button>
              <button onClick={() => navigateToPage('about')} className={`transition-colors ${activePage === 'about' ? 'text-purple-400 font-bold' : 'text-gray-300 hover:text-purple-400'}`}>Quem Somos</button>
              <button onClick={() => navigateToPage('orders')} className={`relative transition-colors ${activePage === 'orders' ? 'text-purple-400 font-bold' : 'text-gray-300 hover:text-purple-400'}`}>
                Meus Pedidos
                {cart.length > 0 && <span className="absolute -top-2 -right-3.5 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{cart.length}</span>}
              </button>
              {user ? (
                <button onClick={handleSignOut} className="flex items-center gap-1.5 bg-purple-950/60 border border-purple-800/40 text-purple-300 hover:text-white px-4 py-2 rounded-full text-xs font-bold">
                  <LogOut className="w-3.5 h-3.5" /> Sair
                </button>
              ) : (
                <button onClick={() => navigate({ to: '/auth' })} className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-full text-xs font-bold">
                  <LogIn className="w-3.5 h-3.5" /> Entrar
                </button>
              )}
            </nav>


            <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-gray-400 focus:outline-none">
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </header>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden max-w-6xl mx-auto mt-2 bg-[#14121c]/95 border border-purple-900/45 rounded-2xl p-4 flex flex-col gap-2.5 backdrop-blur-md shadow-2xl">
              <button onClick={() => navigateToPage('home')} className="text-left text-sm py-2 px-3 text-gray-300">Início</button>
              <button onClick={() => navigateToPage('games')} className="text-left text-sm py-2 px-3 text-gray-300">Jogos</button>
              <button onClick={() => navigateToPage('packages')} className="text-left text-sm py-2 px-3 text-gray-300">Pacotes</button>
              <button onClick={() => navigateToPage('about')} className="text-left text-sm py-2 px-3 text-gray-300">Quem Somos</button>
              <a href="https://discord.com/invite/gamexbrasil" target="_blank" rel="noopener noreferrer" className="text-left text-sm py-2 px-3 text-purple-400 flex justify-between">Sobre Nós (Discord) <ExternalLink className="w-3.5 h-3.5" /></a>
              <button onClick={() => navigateToPage('orders')} className="text-left text-sm py-2 px-3 text-gray-300 flex justify-between">Meus Pedidos {cart.length > 0 && <span className="bg-red-500 px-2 rounded-full">{cart.length}</span>}</button>
              {user ? (
                <button onClick={handleSignOut} className="text-left text-sm py-2 px-3 text-purple-300 flex items-center gap-2"><LogOut className="w-3.5 h-3.5" /> Sair da conta</button>
              ) : (
                <button onClick={() => navigate({ to: '/auth' })} className="text-left text-sm py-2 px-3 text-purple-300 flex items-center gap-2"><LogIn className="w-3.5 h-3.5" /> Entrar / Cadastrar</button>
              )}

            </div>
          )}
        </div>

        <main className="px-4">
          
          {/* PÁGINA: INÍCIO */}
          {activePage === 'home' && (
            <div className="max-w-5xl mx-auto py-8 md:py-16 space-y-16 animate-fadeIn">
              
              {/* HERO SLIDER DINÂMICO */}
              <div className="text-center space-y-6 relative min-h-[430px] flex flex-col justify-center items-center">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-[100px] pointer-events-none transition-colors duration-1000 ${heroSlide === 0 ? 'bg-purple-600/10' : heroSlide === 1 ? 'bg-yellow-600/10' : 'bg-emerald-600/10'}`}></div>
                
                <div className="relative w-full h-[340px] flex items-center justify-center overflow-hidden">
                  
                  {/* SLIDE 1 */}
                  <div className={`absolute transition-all duration-700 w-full flex flex-col items-center space-y-5 ${heroSlide === 0 ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 -translate-x-10 pointer-events-none'}`}>
                    <div className="inline-flex items-center gap-2 bg-purple-950/40 border border-purple-500/30 px-4 py-1.5 rounded-full text-xs text-purple-200 font-bold backdrop-blur-md">
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span> Pix Automático
                    </div>
                    <img src={robloxLogoAsset.url} alt="Jogos do Roblox" loading="lazy" className="w-28 h-28 md:w-32 md:h-32 object-cover rounded-2xl border border-purple-900/50 shadow-[0_8px_30px_rgba(124,58,237,0.25)]" />
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
                      robux com <span className="bg-gradient-to-r from-purple-400 to-indigo-300 bg-clip-text text-transparent">40% de Desconto</span>
                    </h1>
                    <p className="text-gray-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed">Evite taxas abusivas. Créditos com entrega blindada e segura.</p>
                  </div>

                  {/* SLIDE 2 */}
                  <div className={`absolute transition-all duration-700 w-full flex flex-col items-center space-y-5 ${heroSlide === 1 ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
                    <div className="inline-flex items-center gap-2 bg-yellow-950/40 border border-yellow-500/30 px-4 py-1.5 rounded-full text-xs text-yellow-200 font-bold backdrop-blur-md">
                      <Sparkles className="w-3 h-3 text-yellow-400 animate-pulse" /> OFERTA ROBLOX
                    </div>
                    <img src={robuxAsset.url} alt="Ícone de Robux dourado" loading="lazy" className="w-24 h-24 md:w-28 md:h-28 object-contain drop-shadow-[0_6px_24px_rgba(234,179,8,0.35)]" />
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
                      Magnata do Blox: <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">12.000 Robux</span>
                    </h1>
                    <p className="text-gray-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed">O pacote mais cobiçado! Aumente seu saldo agora mesmo.</p>
                  </div>

                  {/* SLIDE 3 */}
                  <div className={`absolute transition-all duration-700 w-full flex flex-col items-center space-y-5 ${heroSlide === 2 ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
                    <div className="inline-flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/30 px-4 py-1.5 rounded-full text-xs text-emerald-200 font-bold backdrop-blur-md">
                      <Coins className="w-3 h-3 text-emerald-400 animate-pulse" /> ESTOQUE RENOVADO
                    </div>
                    <img src={nightsAsset.url} alt="Jogo 99 Nights in the Forest do Roblox" loading="lazy" className="w-40 md:w-52 object-cover rounded-2xl border border-emerald-900/40" />
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
                      Pacotes de <span className="bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent">1k a 5k RBX</span>
                    </h1>
                    <p className="text-gray-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed">Garanta seus Robux via Gamepass com 100% de segurança.</p>
                  </div>
                  
                </div>

                {/* Dots Navigation */}
                <div className="flex gap-2 justify-center z-20">
                  {[0,1,2].map(idx => (
                    <button key={idx} onClick={() => setHeroSlide(idx)} className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${heroSlide === idx ? 'bg-purple-500 w-6' : 'bg-gray-700'}`}></button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4 z-20">
                  <button onClick={() => navigateToPage('packages')} className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold py-4 px-8 rounded-xl flex gap-2"><Coins className="w-5 h-5 text-yellow-300 animate-bounce" /> Loja de Pacotes</button>
                  <button onClick={() => navigateToPage('games')} className="bg-[#14121c] border border-purple-900/50 text-gray-300 font-semibold py-4 px-8 rounded-xl">Ver 7 Jogos</button>
                </div>
              </div>

              {/* SEGUNDO SLIDER — DESTAQUE DE JOGOS */}
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg md:text-xl font-extrabold text-white">Destaques dos Jogos</h2>
                  <div className="flex gap-2">
                    {SECOND_SLIDES.map((_, idx) => (
                      <button key={idx} aria-label={`Ir para destaque ${idx + 1}`} onClick={() => setGameSlide(idx)} className={`h-2.5 rounded-full transition-all duration-300 ${gameSlide === idx ? 'bg-purple-500 w-6' : 'bg-gray-700 w-2.5'}`}></button>
                    ))}
                  </div>
                </div>
                <div className="relative w-full h-[220px] md:h-[300px] rounded-3xl overflow-hidden border border-purple-900/50 bg-[#14121c]">
                  {SECOND_SLIDES.map((s, idx) => (
                    <div key={s.key} className={`absolute inset-0 transition-opacity duration-700 ${gameSlide === idx ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
                      <img src={s.image} alt={s.title} loading="lazy" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0912] via-[#0b0912]/60 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8 flex items-end justify-between gap-4">
                        <div className="space-y-2">
                          {s.coin && <img src={s.coin} alt={`Moeda ${s.currency}`} className="w-9 h-9 md:w-11 md:h-11 object-contain" />}
                          <h3 className="text-xl md:text-3xl font-extrabold text-white">{s.title}</h3>
                          <p className="text-xs md:text-sm text-gray-300">{s.subtitle}</p>
                        </div>
                        <button onClick={() => { setSelectedGame(s.key); navigateToPage('packages'); }} className="shrink-0 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold py-3 px-5 rounded-xl text-sm">Comprar</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>


              {/* Vantagens */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
                <div className="bg-[#14121c] border border-purple-950 rounded-2xl p-6 text-center space-y-3"><ShieldCheck className="w-10 h-10 text-green-400 mx-auto" /><h3 className="font-bold text-white">Transação Legal</h3><p className="text-xs text-gray-400">Em conformidade com regras oficiais.</p></div>
                <div className="bg-[#14121c] border border-purple-950 rounded-2xl p-6 text-center space-y-3"><TrendingDown className="w-10 h-10 text-purple-400 mx-auto" /><h3 className="font-bold text-white">40% OFF</h3><p className="text-xs text-gray-400">Lotes corporativos repassados a você.</p></div>
                <div className="bg-[#14121c] border border-purple-950 rounded-2xl p-6 text-center space-y-3"><Users className="w-10 h-10 text-indigo-400 mx-auto" /><h3 className="font-bold text-white">Atendimento</h3><p className="text-xs text-gray-400">Suporte técnico dedicado via Discord.</p></div>
              </div>
            </div>
          )}

          {/* PÁGINA: JOGOS */}
          {activePage === 'games' && (
            <div className="max-w-6xl mx-auto py-8 md:py-16 space-y-12 animate-fadeIn">
              <div className="text-center space-y-3">
                <span className="text-xs text-purple-400 font-bold uppercase bg-purple-950/40 border border-purple-900/55 px-3 py-1.5 rounded-full">Catálogo Completo</span>
                <h2 className="text-3xl font-extrabold text-white">Escolha Seu Jogo</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Object.entries(GAMES_CATALOG).map(([key, info]) => {
                  const Icon = info.icon;
                  return (
                    <div key={key} onClick={() => { setSelectedGame(key); navigateToPage('packages'); }} className="bg-[#14121c] border border-purple-950 hover:border-purple-600 rounded-3xl overflow-hidden cursor-pointer transition-all hover:-translate-y-1 shadow-xl relative group">
                      <div className="absolute top-4 right-4 z-10 bg-purple-600 text-white font-extrabold text-[9px] uppercase px-2.5 py-1 rounded-full">40% OFF</div>
                      <div className="relative h-36 bg-[#0d0b14] overflow-hidden">
                        {GAME_IMAGES[key]?.cover
                          ? <img src={GAME_IMAGES[key].cover} alt={`Capa do jogo ${info.name}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          : <div className="w-full h-full flex items-center justify-center"><Icon className="w-10 h-10 text-purple-500" /></div>}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#14121c] via-transparent to-transparent" />
                      </div>
                      <div className="p-6 space-y-4">
                        <div className="bg-purple-900/20 p-3 rounded-2xl w-max -mt-12 relative border border-purple-900/50 backdrop-blur group-hover:scale-110 transition-transform">
                          {GAME_IMAGES[key]?.coin
                            ? <img src={GAME_IMAGES[key].coin} alt={`Moeda ${info.currency}`} className="w-7 h-7 object-contain" />
                            : <Icon className="w-7 h-7 text-yellow-400" />}
                        </div>
                        <div><h3 className="text-xl font-extrabold text-white">{info.name}</h3><p className="text-xs text-gray-400 mt-1">Moeda: {info.currency}</p></div>
                        <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-400"><span>Ver pacotes</span><ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PÁGINA: PACOTES */}
          {activePage === 'packages' && (
            <div className="max-w-6xl mx-auto py-8 md:py-16 space-y-12 animate-fadeIn">
              <div className="text-center space-y-3">
                {GAME_IMAGES[selectedGame]?.cover && (
                  <div className="relative h-40 md:h-56 max-w-4xl mx-auto rounded-3xl overflow-hidden border border-purple-950 mb-6">
                    <img src={GAME_IMAGES[selectedGame].cover} alt={`Arte de ${GAMES_CATALOG[selectedGame]?.name}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0910] via-[#0a0910]/30 to-transparent" />
                  </div>
                )}
                <span className="text-xs text-purple-400 font-bold uppercase bg-purple-950/40 border border-purple-900/55 px-3 py-1.5 rounded-full">Loja Oficial</span>
                <h2 className="text-3xl font-extrabold text-white">Pacotes {GAMES_CATALOG[selectedGame]?.name}</h2>
                <div className="flex flex-wrap justify-center gap-2 mt-6 max-w-4xl mx-auto">
                  {Object.entries(GAMES_CATALOG).map(([key, info]) => (
                    <button key={key} onClick={() => setSelectedGame(key)} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${selectedGame === key ? 'bg-purple-600 text-white' : 'bg-[#14121c] text-gray-400 border border-purple-950'}`}>{info.name}</button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fadeIn">
                {gamePackages[selectedGame]?.map((pkg) => {
                  const calculated = getPackagePrices(pkg.amount, selectedGame);
                  const Icon = GAMES_CATALOG[selectedGame].icon;
                  return (
                    <div key={pkg.amount} className="bg-[#14121c] border border-purple-950 hover:border-purple-800 rounded-3xl p-5 flex flex-col justify-between relative hover:-translate-y-1 transition-transform">
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-[8px] text-white font-black px-2.5 py-1 rounded-full uppercase tracking-wider">{pkg.badge}</div>
                      <div className="text-center pt-2">
                        <p className="text-[10px] text-purple-400 font-bold uppercase mb-2">{pkg.label}</p>
                        <div className="inline-flex items-center justify-center gap-1.5 mb-4 bg-yellow-500/10 px-3 py-1 rounded-xl"><Icon className="w-4 h-4 text-yellow-400" /><span className="text-lg font-extrabold text-white">{pkg.amount.toLocaleString()} <span className="text-xs text-gray-400">{calculated.currencyName}</span></span></div>
                        <div className="space-y-1 mb-5">
                          <span className="text-xs text-gray-500 line-through block">De R$ {calculated.official}</span>
                          <span className="text-2xl font-black text-green-400 block">R$ {calculated.discounted}</span>
                          <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded inline-block">Poupa R$ {calculated.savings}</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="bg-[#0A0910] p-3 rounded-xl text-[10px] text-gray-500 text-left space-y-1 border border-purple-950/40">
                          <div className="flex justify-between"><span>Formato:</span><span className="text-white font-bold truncate ml-2">{calculated.deliveryMethod}</span></div>
                          {selectedGame === 'roblox' && <div className="flex justify-between"><span>Gamepass:</span><span className="text-yellow-500 font-bold">{calculated.gamepass} RBX</span></div>}
                        </div>
                        <div className="flex gap-2 w-full pt-1">
                          <button onClick={() => handleOpenCheckoutDirect(pkg, selectedGame)} className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5">Comprar <ShoppingCart className="w-3.5 h-3.5"/></button>
                          <button onClick={() => handleAddToCart(pkg, selectedGame)} className="bg-purple-950/60 hover:bg-purple-900 border border-purple-800/30 text-purple-400 p-3 rounded-xl"><Plus className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PÁGINA: QUEM SOMOS */}
          {activePage === 'about' && (
            <div className="max-w-4xl mx-auto py-8 md:py-16 space-y-16 animate-fadeIn">
              <div className="text-center space-y-3">
                <span className="text-xs text-purple-400 font-bold uppercase bg-purple-950/40 border border-purple-900/55 px-3 py-1.5 rounded-full">Sobre Nós</span>
                <h2 className="text-3xl font-extrabold text-white">Nossa Missão</h2>
              </div>
              <div className="bg-[#181622] border border-cyan-500/40 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div><h4 className="font-bold text-white text-lg flex items-center gap-2"><Award className="w-5 h-5 text-yellow-300" /> Página Institucional</h4><p className="text-xs text-gray-400 mt-1">Descubra nossa rede corporativa na GamesX.</p></div>
                <a href="https://www.gamesxbrasil.com/sobre-nos" target="_blank" rel="noopener noreferrer" className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 px-6 rounded-2xl text-xs flex items-center gap-1.5">Ir para GamesX <ExternalLink className="w-3.5 h-3.5" /></a>
              </div>
            </div>
          )}

          {/* PÁGINA: MEUS PEDIDOS E CARRINHO */}
          {activePage === 'orders' && (
            <div className="max-w-6xl mx-auto py-8 md:py-16 space-y-12 animate-fadeIn">
              <div className="text-center space-y-2">
                <span className="text-xs text-purple-400 font-bold uppercase bg-purple-950/40 border border-purple-900/55 px-3 py-1.5 rounded-full">Sua Carteira Local</span>
                <h2 className="text-3xl font-extrabold text-white">Pedidos & Carrinho</h2>
              </div>

              {!user && (
                <div className="max-w-2xl mx-auto bg-[#14121c] border border-purple-900/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-xs text-gray-300 text-center sm:text-left">
                    <strong className="text-white">Crie sua conta</strong> para salvar suas compras e acessar o histórico de qualquer dispositivo.
                  </p>
                  <button onClick={() => navigate({ to: '/auth' })} className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap">
                    Entrar / Cadastrar
                  </button>
                </div>
              )}



              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Carrinho Esquerda */}
                <div className="lg:col-span-2 bg-[#14121c] border border-purple-950 rounded-3xl p-6 space-y-6 shadow-xl flex flex-col h-full">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2"><ShoppingCart className="w-5 h-5 text-purple-400" /> Carrinho ({cart.reduce((s,i)=>s+i.quantity,0)} un.)</h3>
                  
                  {cart.length === 0 ? (
                    <div className="text-center py-12 space-y-4">
                      <ShoppingCart className="w-12 h-12 text-gray-600 mx-auto" />
                      <p className="text-sm text-gray-500">Seu carrinho está vazio.</p>
                      <button onClick={() => navigateToPage('packages')} className="bg-purple-600 text-white py-2.5 px-6 rounded-xl text-xs font-bold">Ir para Loja</button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4 flex-1">
                        {cart.map((item) => (
                          <div key={item.id} className="bg-[#0A0910] border border-purple-950/50 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 rounded-xl border bg-purple-500/10 border-purple-500/10 text-purple-400"><Gamepad2 className="w-5 h-5"/></div>
                              <div>
                                <h4 className="font-extrabold text-sm text-white">{(item.amount * item.quantity).toLocaleString()} {item.currencyName}</h4>
                                <p className="text-[10px] text-gray-500">{item.quantity}x de {item.amount} ({GAMES_CATALOG[item.game].name})</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="flex bg-[#14121c] border border-purple-950 rounded-xl">
                                <button onClick={() => handleDecreaseQty(item.id)} className="p-2 hover:text-white text-gray-500"><Minus className="w-3.5 h-3.5" /></button>
                                <span className="px-3 py-2 text-xs font-bold text-white">{item.quantity}</span>
                                <button onClick={() => handleIncreaseQty(item.id)} className="p-2 hover:text-white text-gray-500"><Plus className="w-3.5 h-3.5" /></button>
                              </div>
                              <button onClick={() => handleRemoveFromCart(item.id)} className="text-red-500 p-2"><Trash2 className="w-4 h-4" /></button>
                              <span className="text-sm text-green-400 font-extrabold">R$ {(item.discounted * item.quantity).toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Footer do Carrinho Integrado */}
                      <div className="bg-[#0A0910] border border-purple-950 p-4 rounded-2xl mt-4 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-3">
                          <span className="text-sm font-bold text-gray-400">Total do Carrinho:</span>
                          <span className="text-xl font-black text-green-400">R$ {getCartTotal()}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <button onClick={() => navigateToPage('packages')} className="flex-1 bg-[#14121c] border border-purple-950 hover:bg-purple-950/30 text-gray-300 py-3 rounded-xl text-xs font-bold flex justify-center items-center gap-2">
                            <ArrowLeft className="w-4 h-4"/> Continuar Comprando
                          </button>
                          <button onClick={handleOpenCheckoutCart} className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-xl text-xs font-bold shadow-lg">
                            Finalizar Compra
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Histórico Direita */}
                <div className="bg-[#14121c] border border-purple-950 rounded-3xl p-6 space-y-6 shadow-xl h-fit">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2"><Activity className="w-5 h-5 text-indigo-400" /> Histórico</h3>
                  {ordersHistory.length === 0 ? (
                    <div className="text-center py-8"><p className="text-xs text-gray-500">Nenhum pedido finalizado.</p></div>
                  ) : (
                    <div className="space-y-4">
                      {ordersHistory.map((order) => (
                        <div key={order.orderId} className="bg-[#0A0910] border border-purple-950/40 p-4 rounded-2xl space-y-2 font-sans">
                          <div className="flex justify-between text-[10px]"><span className="font-mono text-gray-500">{order.orderId}</span><span className="text-purple-400">{order.date}</span></div>
                          <div className="flex justify-between">
                            <div>
                              <h4 className="font-bold text-xs text-white">R$ {order.price}</h4>
                              <p className="text-[10px] text-gray-500">{order.items.length} pacote(s)</p>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-md border ${order.status === 'Aguardando Pagamento' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'}`}>{order.status}</span>
                            </div>
                          </div>
                          <button onClick={() => handleOpenOrderDetails(order)} className="w-full mt-2 bg-[#14121c] hover:bg-purple-950/40 border border-purple-800/30 text-purple-300 py-2 rounded-xl text-[10px] font-bold"><Info className="w-3 h-3 inline mr-1"/> Ver Envio / Rastreio</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FOOTER */}
      <footer className="bg-[#0A0910] border-t border-purple-950/60 py-12 px-4 text-center mt-12">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2.5 rounded-xl"><Gamepad2 className="w-5 h-5 text-yellow-300" /></div>
              <span className="font-extrabold text-lg text-white">BLOX<span className="text-purple-500">STORE</span></span>
            </div>
            <div>
              <a href="https://discord.com/invite/gamexbrasil" target="_blank" rel="noopener noreferrer" className="bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-3 px-8 rounded-full text-xs shadow-lg flex items-center justify-center gap-2">Suporte Discord</a>
            </div>
          </div>
          <div className="border-t border-purple-950/20 pt-6 space-y-4">
            <p className="text-xs text-purple-400 font-bold">CNPJ: 66.347.041.0001-67</p>
            <p className="text-xs text-gray-600">&copy; 2026 BLOXSTORE. Sorocaba, São Paulo.</p>
          </div>
        </div>
      </footer>

      {}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen ? (
          <button onClick={() => setIsChatOpen(true)} className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform"><MessageSquare className="w-6 h-6" /></button>
        ) : (
          <div className="bg-[#14121c] border border-purple-900/80 w-80 md:w-96 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-zoomIn h-96">
            <div className="bg-gradient-to-r from-purple-950 to-[#14121c] px-5 py-3.5 border-b border-purple-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></div>
                <div><h4 className="font-bold text-white text-xs">Suporte BloxStore</h4><p className="text-[9px] text-purple-300">Online • Atendimento interativo</p></div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-white p-1"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 p-4 bg-[#0A0910] space-y-3 overflow-y-auto text-xs flex flex-col">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex items-start gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`p-2 rounded-xl text-[10px] font-bold shrink-0 ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-purple-600 text-white'}`}>{msg.sender === 'user' ? 'VOCÊ' : 'BOT'}</div>
                  <div className={`border p-3 rounded-2xl text-gray-300 space-y-2 ${msg.sender === 'user' ? 'bg-[#1c1926] border-indigo-900/50 rounded-tr-none text-right' : 'bg-[#14121c] border-purple-950 rounded-tl-none'}`}>
                    <p>{msg.text}</p>
                    {msg.isLink && (
                      <a href="https://discord.com/invite/gamexbrasil" target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 bg-[#5865F2] hover:bg-[#4752C4] text-white px-3 py-1.5 rounded-lg font-bold text-[10px]">
                        Ir para Discord <ExternalLink className="w-3 h-3"/>
                      </a>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="p-3 bg-[#14121c] border-t border-purple-900/40">
              <form onSubmit={(e) => { e.preventDefault(); handleChatSend(); }} className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={chatInput} 
                  onChange={(e) => setChatInput(e.target.value)} 
                  placeholder="Escreva seu problema..." 
                  className="flex-1 bg-[#0A0910] border border-purple-950 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-600"
                />
                <button type="submit" className="bg-purple-600 text-white p-2.5 rounded-xl hover:bg-purple-500"><Send className="w-4 h-4"/></button>
              </form>
            </div>
          </div>
        )}
      </div>

      {}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14121c] border border-purple-900/60 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl relative animate-zoomIn">
            <div className="bg-gradient-to-r from-purple-950/50 to-[#14121c] px-6 py-4 border-b border-purple-900/30 flex justify-between">
              <div>
                <h3 className="font-extrabold text-white text-base">Finalizar Pedido Pix</h3>
                <p className="text-[11px] text-purple-300">Valor Total: <strong className="text-white">R$ {checkoutTotalValue}</strong></p>
              </div>
              <button onClick={() => setIsCheckoutOpen(false)} className="bg-purple-950 p-2 rounded-lg text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="px-6 py-4 bg-[#0A0910] flex items-center justify-between border-b border-purple-950/50">
              <div className="flex items-center gap-1.5"><span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${checkoutStep >= 1 ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-500'}`}>1</span><span className="text-[10px] font-bold text-gray-300">Identificação</span></div>
              <div className="h-0.5 flex-1 bg-purple-950/80 mx-2"></div>
              <div className="flex items-center gap-1.5"><span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${checkoutStep >= 2 ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-500'}`}>2</span><span className="text-[10px] font-bold text-gray-300">Pix</span></div>
              <div className="h-0.5 flex-1 bg-purple-950/80 mx-2"></div>
              <div className="flex items-center gap-1.5"><span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${checkoutStep === 3 ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-500'}`}>3</span><span className="text-[10px] font-bold text-gray-300">Sucesso</span></div>
            </div>

            {/* PASSO 1: DADOS */}
            {checkoutStep === 1 && (
              <form onSubmit={handleStep1Submit} className="p-6 space-y-5">
                {needsRoblox && (
                  <div className="space-y-3 bg-[#0A0910] p-4 rounded-2xl border border-purple-950/60">
                    <h4 className="text-[11px] font-bold text-purple-400 mb-2">DADOS DO ROBLOX</h4>
                    <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Nick do Roblox (Sem @)" className="w-full bg-[#14121c] border border-purple-950 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
                    <input type="url" required value={gamepassLink} onChange={(e) => setGamepassLink(e.target.value)} placeholder="Link da Gamepass (roblox.com/...)" className="w-full bg-[#14121c] border border-purple-950 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
                  </div>
                )}
                {needsRiot && (
                  <div className="space-y-3 bg-[#0A0910] p-4 rounded-2xl border border-purple-950/60">
                    <h4 className="text-[11px] font-bold text-indigo-400 mb-2">DADOS DA RIOT GAMES</h4>
                    <input type="text" required value={riotId} onChange={(e) => setRiotId(e.target.value)} placeholder="Riot ID Oficial (Nome#TAG)" className="w-full bg-[#14121c] border border-purple-950 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu E-mail para Envio do PIN" className="w-full bg-[#14121c] border border-purple-950 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
                  </div>
                )}
                {needsPlayerId && (
                  <div className="space-y-3 bg-[#0A0910] p-4 rounded-2xl border border-purple-950/60">
                    <h4 className="text-[11px] font-bold text-emerald-400 mb-2">ID DE JOGADOR</h4>
                    <input type="text" required value={playerId} onChange={(e) => setPlayerId(e.target.value)} placeholder="ID Oficial da Conta" className="w-full bg-[#14121c] border border-purple-950 rounded-xl px-3 py-2 text-white text-sm focus:outline-none" />
                  </div>
                )}
                <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2">
                  Confirmar e Gerar Pix <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* PASSO 2: PIX */}
            {checkoutStep === 2 && (
              <div className="p-6 space-y-6 text-center">
                <h4 className="font-bold text-white text-sm">Código Pix Gerado!</h4>
                <div className="bg-white p-2 rounded-2xl w-40 h-40 mx-auto relative flex items-center justify-center shadow-lg">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=0a0910&data=${encodeURIComponent(generatePixPayload(checkoutTotalValue))}`} alt="QR Code Pix" className="w-full h-full object-contain" />
                </div>
                <div className="flex items-center gap-2 bg-[#0A0910] border border-purple-950 p-2.5 rounded-xl max-w-sm mx-auto">
                  <span className="text-[9px] text-gray-500 truncate text-left flex-1 font-mono">{generatePixPayload(checkoutTotalValue)}</span>
                  <button onClick={() => {
                    navigator.clipboard.writeText(generatePixPayload(checkoutTotalValue));
                    showToast('Pix Copiado!', 'success');
                  }} className="bg-purple-900/40 p-2 rounded-lg text-purple-300 text-[10px]">Copiar</button>
                </div>
                <div className="bg-red-500/10 border border-red-500/25 p-3 rounded-xl max-w-sm mx-auto text-left text-[10px] text-red-400 font-bold">
                  Caso não efetue o pagamento, o pedido é cancelado em 24h.
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setCheckoutStep(1)} className="w-1/3 bg-[#0A0910] text-gray-400 py-3 rounded-xl text-xs border border-purple-950">Voltar</button>
                  <button onClick={handleConfirmPixPayment} className="w-2/3 bg-purple-600 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5">Já Paguei <CheckCircle2 className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            {/* PASSO 3: SUCESSO */}
            {checkoutStep === 3 && (
              <div className="p-8 space-y-6 text-center">
                <div className="w-14 h-14 bg-green-500/15 rounded-full flex items-center justify-center mx-auto text-green-400"><CheckCircle2 className="w-8 h-8" /></div>
                <h4 className="font-extrabold text-white text-lg">Sucesso!</h4>
                <p className="text-xs text-gray-400">Pagamento compensado. Pedido em processamento.</p>
                <button onClick={() => setIsCheckoutOpen(false)} className="w-full bg-purple-600 text-white font-bold py-3.5 rounded-xl text-xs">Concluir</button>
              </div>
            )}
          </div>
        </div>
      )}

      {}
      {viewingOrderDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14121c] border border-purple-900/60 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl relative animate-zoomIn">
            <div className="bg-gradient-to-r from-purple-950/50 to-[#14121c] px-6 py-4 border-b border-purple-900/30 flex justify-between">
              <div>
                <h3 className="font-extrabold text-white text-base">Rastreamento</h3>
                <p className="text-[11px] font-mono text-purple-300">Pedido: {viewingOrderDetails.orderId}</p>
              </div>
              <button onClick={() => setViewingOrderDetails(null)} className="bg-purple-950 p-2 rounded-lg text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-[#0A0910] border border-purple-950 rounded-2xl p-4 flex justify-between items-center text-xs">
                <div><span className="text-gray-500 text-[9px] font-black uppercase block">VALOR</span><strong className="text-green-400 text-sm font-extrabold">R$ {viewingOrderDetails.price}</strong></div>
              </div>

              {/* TIMELINE DE ENVIO SOLICITADA (PARA NO PASSO 2) */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-purple-300 uppercase">Status Atual do Envio:</h4>
                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-purple-950">
                  <div className="relative flex items-start gap-3.5 text-xs text-left">
                    <div className="absolute -left-5 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center border-2 border-[#14121c] text-white"><Check className="w-2.5 h-2.5" /></div>
                    <div><strong className="text-white block font-bold">1. Pedido Criado</strong><span className="text-[10px] text-gray-500">Registrado no cache em {viewingOrderDetails.date}.</span></div>
                  </div>
                  
                  {/* Etapa 2 (Em Processamento/Concluído) */}
                  <div className="relative flex items-start gap-3.5 text-xs text-left">
                    <div className={`absolute -left-5 w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#14121c] text-white ${viewingOrderDetails.status === 'Em Processamento' ? 'bg-green-500' : 'bg-yellow-500'}`}>
                      {viewingOrderDetails.status === 'Em Processamento' ? <Check className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5 text-[#14121c]" />}
                    </div>
                    <div>
                      <strong className="text-white block font-bold">2. Processamento do Pagamento</strong>
                      <span className="text-[10px] text-gray-500">
                        {viewingOrderDetails.status === 'Em Processamento' ? 'Pagamento identificado. A liquidação e processamento levam até 48hrs.' : 'Aguardando pagamento Pix.'}
                      </span>
                    </div>
                  </div>

                  {/* Etapa 3 (Pendente / 7 dias) */}
                  <div className="relative flex items-start gap-3.5 text-xs text-left">
                    <div className="absolute -left-5 w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#14121c] text-white bg-gray-800"></div>
                    <div>
                      <strong className="text-gray-400 block font-bold">3. Preparando Envio</strong>
                      <span className="text-[10px] text-gray-600">Saldos devidamente embalados e despachados em até 7 dias úteis.</span>
                    </div>
                  </div>

                  {/* Etapa 4 (Pendente) */}
                  <div className="relative flex items-start gap-3.5 text-xs text-left">
                    <div className="absolute -left-5 w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#14121c] text-white bg-gray-800"></div>
                    <div>
                      <strong className="text-gray-500 block font-bold">4. Entregue / Concluído</strong>
                      <span className="text-[10px] text-gray-600">A recarga será enviada após as etapas.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botão Ver Pagamento */}
              {viewingOrderDetails.status === 'Aguardando Pagamento' && (
                <div className="pt-2 border-t border-white/5 space-y-4">
                  <button onClick={() => setShowPaymentDetails(!showPaymentDetails)} className="w-full bg-[#14121c] border border-purple-800/30 text-purple-300 py-2.5 rounded-xl text-[10px] flex items-center justify-center gap-1.5"><QrCode className="w-3.5 h-3.5" /> {showPaymentDetails ? 'Ocultar' : 'Ver Pagamento / QR Code'}</button>
                  {showPaymentDetails && (
                    <div className="bg-[#0A0910] p-4 rounded-2xl text-center">
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=0a0910&data=${encodeURIComponent(generatePixPayload(viewingOrderDetails.price))}`} className="w-32 h-32 mx-auto bg-white p-2 rounded-xl mb-3" alt="QR" />
                      <p className="font-mono text-[9px] break-all bg-[#14121c] p-2 rounded">{generatePixPayload(viewingOrderDetails.price)}</p>
                    </div>
                  )}
                </div>
              )}
              
              <button onClick={() => setViewingOrderDetails(null)} className="w-full bg-[#0A0910] text-gray-400 py-3 rounded-xl text-xs border border-purple-950">Fechar Painel</button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast.show && (
        <div className={`fixed bottom-4 right-4 z-50 p-4 rounded-2xl border flex items-center gap-3 shadow-2xl animate-slideIn ${toast.type === 'success' ? 'bg-slate-950 border-green-500/30 text-green-400' : 'bg-slate-950 border-red-500/30 text-red-400'}`}>
          <CheckCircle2 className="w-4 h-4" />
          <span className="text-xs font-semibold text-white">{toast.message}</span>
        </div>
      )}
    </div>
  );
}