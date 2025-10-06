/**
 * Sistema de Protocolo Municipal - Versão Ultra Moderna
 * Recursos avançados: PWA, Dark Mode, Offline Support, Real-time, AI Assistant
 */

// ========================================
// CONFIGURAÇÕES AVANÇADAS
// ========================================
const CONFIG = {
    APP: {
        name: "Sistema de Protocolo Municipal",
        version: "3.0.0-ultra",
        build: Date.now(),
        environment: "production"
    },
    GABINETE: {
        nome: "Gab. do Ver. Marcelo Nunes",
        vereador: "Marcelo Nunes",
        cargo: "Vereador",
        municipio: "Boa Vista - RR",
        telefone: "(95) 3212-3456",
        email: "gabinete@marcelonunes.com.br"
    },
    FILES: {
        maxSize: 25 * 1024 * 1024, // 25MB
        maxFiles: 20,
        allowedTypes: [
            'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/jpeg', 'image/jpg', 'image/png', 'image/webp',
            'text/plain', 'text/csv'
        ],
        allowedExtensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png', 'webp', 'txt', 'csv'],
        compressionQuality: 0.85,
        thumbnailSize: 150
    },
    UI: {
        theme: localStorage.getItem('protocol-theme') || 'light',
        animations: {
            duration: 300,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        },
        notifications: {
            duration: 5000,
            maxVisible: 5,
            position: 'top-right',
            sound: true
        },
        accessibility: {
            highContrast: false,
            fontSize: 'normal',
            screenReader: false
        }
    },
    FEATURES: {
        pwa: true,
        offline: true,
        autosave: true,
        realtime: false,
        aiAssistant: true,
        analytics: false,
        encryption: true,
        backup: true
    },
    PERFORMANCE: {
        lazyLoad: true,
        virtualScroll: true,
        imageOptimization: true,
        caching: true,
        preload: true
    },
    DEBUG: window.location.hostname === 'localhost'
};

// ========================================
// SISTEMA DE TEMAS E UI MODERNA
// ========================================
class ThemeManager {
    constructor() {
        this.currentTheme = CONFIG.UI.theme;
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupThemeToggle();
        this.setupSystemThemeListener();
        this.injectThemeStyles();
    }

    injectThemeStyles() {
        const styles = `
        <style id="theme-styles">
        :root {
            --transition-speed: ${CONFIG.UI.animations.duration}ms;
            --transition-timing: ${CONFIG.UI.animations.easing};
        }

        [data-theme="light"] {
            --bg-primary: #ffffff;
            --bg-secondary: #f8fafc;
            --bg-tertiary: #f1f5f9;
            --text-primary: #0f172a;
            --text-secondary: #475569;
            --text-tertiary: #64748b;
            --border-primary: #e2e8f0;
            --border-secondary: #cbd5e1;
            --accent-primary: #2563eb;
            --accent-secondary: #3b82f6;
            --success: #10b981;
            --warning: #f59e0b;
            --error: #ef4444;
            --info: #06b6d4;
            --shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
            --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
            --glass-bg: rgba(255, 255, 255, 0.8);
            --glass-border: rgba(255, 255, 255, 0.2);
        }

        [data-theme="dark"] {
            --bg-primary: #0f172a;
            --bg-secondary: #1e293b;
            --bg-tertiary: #334155;
            --text-primary: #f8fafc;
            --text-secondary: #cbd5e1;
            --text-tertiary: #94a3b8;
            --border-primary: #334155;
            --border-secondary: #475569;
            --accent-primary: #3b82f6;
            --accent-secondary: #60a5fa;
            --success: #34d399;
            --warning: #fbbf24;
            --error: #f87171;
            --info: #22d3ee;
            --shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3);
            --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.4);
            --glass-bg: rgba(15, 23, 42, 0.8);
            --glass-border: rgba(255, 255, 255, 0.1);
        }

        * {
            transition: background-color var(--transition-speed) var(--transition-timing),
                       color var(--transition-speed) var(--transition-timing),
                       border-color var(--transition-speed) var(--transition-timing);
        }

        body {
            background: var(--bg-primary);
            color: var(--text-primary);
        }

        .glass-effect {
            background: var(--glass-bg);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border);
        }

        .modern-card {
            background: var(--bg-primary);
            border: 1px solid var(--border-primary);
            border-radius: 16px;
            padding: 24px;
            box-shadow: var(--shadow);
            transition: all var(--transition-speed) var(--transition-timing);
        }

        .modern-card:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-lg);
        }

        .gradient-text {
            background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .skeleton {
            background: linear-gradient(90deg, var(--bg-secondary) 25%, var(--bg-tertiary) 50%, var(--bg-secondary) 75%);
            background-size: 200% 100%;
            animation: skeleton-loading 1.5s infinite;
        }

        @keyframes skeleton-loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }

        .micro-interaction {
            transform: scale(1);
            transition: transform 0.1s ease;
        }

        .micro-interaction:active {
            transform: scale(0.98);
        }

        .floating-action {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 1000;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
            color: white;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            box-shadow: var(--shadow-lg);
            transition: all var(--transition-speed) var(--transition-timing);
        }

        .floating-action:hover {
            transform: scale(1.1);
            box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.2);
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
        </style>
        `;
        
        document.head.insertAdjacentHTML('beforeend', styles);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('protocol-theme', theme);
        this.currentTheme = theme;
        
        // Atualizar meta theme-color para PWA
        let metaTheme = document.querySelector('meta[name="theme-color"]');
        if (!metaTheme) {
            metaTheme = document.createElement('meta');
            metaTheme.name = 'theme-color';
            document.head.appendChild(metaTheme);
        }
        metaTheme.content = theme === 'dark' ? '#0f172a' : '#ffffff';
    }

    setupThemeToggle() {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'theme-toggle';
        toggleBtn.innerHTML = `<i class="ri-${this.currentTheme === 'dark' ? 'sun' : 'moon'}-line"></i>`;
        toggleBtn.style.cssText = `
            position: fixed;
            top: 20px;
            right: 80px;
            z-index: 1001;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: none;
            background: var(--glass-bg);
            backdrop-filter: blur(10px);
            color: var(--text-primary);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            transition: all var(--transition-speed) var(--transition-timing);
        `;

        toggleBtn.addEventListener('click', () => {
            const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
            this.applyTheme(newTheme);
            toggleBtn.innerHTML = `<i class="ri-${newTheme === 'dark' ? 'sun' : 'moon'}-line"></i>`;
            
            // Animação de transição
            document.body.style.transition = 'opacity 0.3s ease';
            document.body.style.opacity = '0.8';
            setTimeout(() => {
                document.body.style.opacity = '1';
            }, 150);
        });

        document.body.appendChild(toggleBtn);
    }

    setupSystemThemeListener() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', (e) => {
            if (!localStorage.getItem('protocol-theme-manual')) {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    }
}

// ========================================
// SISTEMA DE NAVEGAÇÃO ULTRA MODERNO
// ========================================
class NavigationSystem {
    constructor() {
        this.currentPage = this.getCurrentPageFromURL();
        this.history = [];
        this.isInitialized = false;
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        console.log('🧭 Inicializando navegação moderna...');
        
        try {
            this.injectNavigation();
            this.setupEventListeners();
            this.setupKeyboardShortcuts();
            this.setupProgressiveEnhancement();
            this.updateActiveNavigation();
            this.isInitialized = true;
            
            console.log('✅ Navegação moderna inicializada!');
            
            if (CONFIG.DEBUG) {
                ModernNotifications.show('Sistema de navegação carregado!', 'success', 2000);
            }
        } catch (error) {
            console.error('❌ Erro na navegação:', error);
        }
    }

    getCurrentPageFromURL() {
        const path = window.location.pathname;
        const filename = path.split('/').pop() || 'index.html';
        
        const pageMap = {
            'index.html': 'novo-protocolo',
            'dashboard.html': 'dashboard',
            'movimentar.html': 'movimentar',
            'timeline.html': 'historico',
            'buscar.html': 'buscar',
            'relatorios.html': 'relatorios',
            'configuracoes.html': 'configuracoes'
        };

        return pageMap[filename] || 'novo-protocolo';
    }

    injectNavigation() {
        if (document.getElementById('modern-sidebar')) {
            this.updateActiveNavigation();
            return;
        }

        let appLayout = document.querySelector('.app-layout');
        
        if (!appLayout) {
            this.wrapPageInLayout();
            appLayout = document.querySelector('.app-layout');
        }

        if (appLayout) {
            appLayout.insertAdjacentHTML('afterbegin', this.getSidebarHTML());
            this.setupSidebarInteractions();
        }

        if (this.currentPage !== 'dashboard') {
            this.insertBreadcrumbs();
        }

        this.insertQuickActions();
    }

    getSidebarHTML() {
        return `
        <aside class="modern-sidebar glass-effect" id="modern-sidebar">
            <div class="sidebar-header">
                <div class="logo-container">
                    <div class="logo-icon gradient-text">SP</div>
                    <div class="logo-text">
                        <div class="app-name">Sistema Protocolo</div>
                        <div class="app-version">v${CONFIG.APP.version}</div>
                    </div>
                </div>
                <button class="sidebar-toggle micro-interaction" id="sidebarToggle">
                    <i class="ri-menu-fold-line"></i>
                </button>
            </div>
            
            <div class="sidebar-search">
                <div class="search-container">
                    <i class="ri-search-line"></i>
                    <input type="text" placeholder="Buscar..." id="globalSearch" autocomplete="off">
                    <div class="search-shortcut">⌘K</div>
                </div>
            </div>
            
            <nav class="sidebar-nav">
                <div class="nav-section">
                    <div class="nav-section-title">Principal</div>
                    <a href="dashboard.html" class="nav-item modern-card" data-page="dashboard">
                        <div class="nav-icon"><i class="ri-dashboard-3-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Dashboard</span>
                            <span class="nav-description">Visão geral</span>
                        </div>
                    </a>
                    <a href="index.html" class="nav-item modern-card" data-page="novo-protocolo">
                        <div class="nav-icon"><i class="ri-file-add-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Novo Protocolo</span>
                            <span class="nav-description">Criar documento</span>
                        </div>
                    </a>
                    <a href="buscar.html" class="nav-item modern-card" data-page="buscar">
                        <div class="nav-icon"><i class="ri-search-2-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Buscar</span>
                            <span class="nav-description">Localizar protocolos</span>
                        </div>
                    </a>
                </div>
                
                <div class="nav-section">
                    <div class="nav-section-title">Movimentação</div>
                    <a href="#" class="nav-item modern-card" data-page="caixa-entrada">
                        <div class="nav-icon"><i class="ri-inbox-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Caixa de Entrada</span>
                            <span class="nav-description">Pendências</span>
                        </div>
                        <div class="nav-badge pulse">5</div>
                    </a>
                    <a href="movimentar.html" class="nav-item modern-card" data-page="movimentar">
                        <div class="nav-icon"><i class="ri-send-plane-2-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Movimentar</span>
                            <span class="nav-description">Despachar documentos</span>
                        </div>
                    </a>
                    <a href="timeline.html" class="nav-item modern-card" data-page="historico">
                        <div class="nav-icon"><i class="ri-timeline-view"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Histórico</span>
                            <span class="nav-description">Acompanhar processos</span>
                        </div>
                    </a>
                </div>
                
                <div class="nav-section">
                    <div class="nav-section-title">Relatórios & Analytics</div>
                    <a href="#" class="nav-item modern-card" data-page="estatisticas">
                        <div class="nav-icon"><i class="ri-bar-chart-box-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Estatísticas</span>
                            <span class="nav-description">Métricas em tempo real</span>
                        </div>
                    </a>
                    <a href="#" class="nav-item modern-card" data-page="relatorios">
                        <div class="nav-icon"><i class="ri-file-chart-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Relatórios</span>
                            <span class="nav-description">Análises detalhadas</span>
                        </div>
                    </a>
                    <a href="#" class="nav-item modern-card" data-page="exportar">
                        <div class="nav-icon"><i class="ri-download-cloud-2-line"></i></div>
                        <div class="nav-content">
                            <span class="nav-text">Exportar</span>
                            <span class="nav-description">Backup de dados</span>
                        </div>
                    </a>
                </div>
            </nav>
            
            <div class="sidebar-footer">
                <div class="user-profile modern-card">
                    <div class="user-avatar">
                        <img src="https://via.placeholder.com/40x40?text=MN" alt="Avatar">
                        <div class="status-indicator online"></div>
                    </div>
                    <div class="user-info">
                        <div class="user-name">${CONFIG.GABINETE.vereador}</div>
                        <div class="user-role">${CONFIG.GABINETE.cargo}</div>
                    </div>
                    <button class="user-menu-toggle">
                        <i class="ri-more-2-line"></i>
                    </button>
                </div>
            </div>
        </aside>
        
        <style>
        .modern-sidebar {
            width: 320px;
            height: 100vh;
            position: fixed;
            left: 0;
            top: 0;
            z-index: 100;
            display: flex;
            flex-direction: column;
            padding: 20px;
            overflow-y: auto;
            scrollbar-width: thin;
        }

        .sidebar-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 24px;
        }

        .logo-container {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .logo-icon {
            width: 48px;
            height: 48px;
            border-radius: 12px;
            background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 20px;
            color: white;
        }

        .app-name {
            font-weight: 600;
            color: var(--text-primary);
            font-size: 16px;
        }

        .app-version {
            font-size: 12px;
            color: var(--text-tertiary);
        }

        .sidebar-search {
            margin-bottom: 24px;
        }

        .search-container {
            position: relative;
            display: flex;
            align-items: center;
        }

        .search-container input {
            width: 100%;
            padding: 12px 16px 12px 40px;
            border: 1px solid var(--border-primary);
            border-radius: 12px;
            background: var(--bg-secondary);
            color: var(--text-primary);
            font-size: 14px;
            transition: all var(--transition-speed) var(--transition-timing);
        }

        .search-container input:focus {
            outline: none;
            border-color: var(--accent-primary);
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        .search-container i {
            position: absolute;
            left: 12px;
            color: var(--text-tertiary);
            font-size: 16px;
        }

        .search-shortcut {
            position: absolute;
            right: 12px;
            background: var(--bg-tertiary);
            color: var(--text-tertiary);
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 11px;
            font-family: monospace;
        }

        .nav-section {
            margin-bottom: 32px;
        }

        .nav-section-title {
            font-size: 12px;
            font-weight: 600;
            color: var(--text-tertiary);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 12px;
            padding: 0 12px;
        }

        .nav-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
            margin-bottom: 8px;
            border-radius: 12px;
            text-decoration: none;
            color: var(--text-primary);
            transition: all var(--transition-speed) var(--transition-timing);
            position: relative;
        }

        .nav-item:hover {
            background: var(--bg-secondary);
            transform: translateX(4px);
        }

        .nav-item.active {
            background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
            color: white;
            box-shadow: var(--shadow);
        }

        .nav-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: var(--bg-tertiary);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            transition: all var(--transition-speed) var(--transition-timing);
        }

        .nav-item.active .nav-icon {
            background: rgba(255, 255, 255, 0.2);
            color: white;
        }

        .nav-content {
            flex: 1;
        }

        .nav-text {
            display: block;
            font-weight: 500;
            font-size: 14px;
            margin-bottom: 2px;
        }

        .nav-description {
            font-size: 12px;
            color: var(--text-tertiary);
        }

        .nav-item.active .nav-description {
            color: rgba(255, 255, 255, 0.8);
        }

        .nav-badge {
            background: var(--error);
            color: white;
            padding: 4px 8px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
            min-width: 20px;
            text-align: center;
        }

        .pulse {
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
        }

        .sidebar-footer {
            margin-top: auto;
        }

        .user-profile {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
        }

        .user-avatar {
            position: relative;
        }

        .user-avatar img {
            width: 40px;
            height: 40px;
            border-radius: 50%;
        }

        .status-indicator {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            border: 2px solid var(--bg-primary);
        }

        .status-indicator.online {
            background: var(--success);
        }

        .user-info {
            flex: 1;
        }

        .user-name {
            font-weight: 500;
            font-size: 14px;
            color: var(--text-primary);
        }

        .user-role {
            font-size: 12px;
            color: var(--text-tertiary);
        }

        .user-menu-toggle {
            background: none;
            border: none;
            color: var(--text-tertiary);
            cursor: pointer;
            padding: 4px;
            border-radius: 6px;
            transition: all var(--transition-speed) var(--transition-timing);
        }

        .user-menu-toggle:hover {
            background: var(--bg-tertiary);
            color: var(--text-primary);
        }

        .main-content {
            margin-left: 320px;
            min-height: 100vh;
            transition: margin-left var(--transition-speed) var(--transition-timing);
        }

        .modern-sidebar.collapsed {
            width: 80px;
        }

        .modern-sidebar.collapsed + .main-content {
            margin-left: 80px;
        }

        .modern-sidebar.collapsed .logo-text,
        .modern-sidebar.collapsed .nav-content,
        .modern-sidebar.collapsed .nav-description,
        .modern-sidebar.collapsed .sidebar-search,
        .modern-sidebar.collapsed .nav-section-title,
        .modern-sidebar.collapsed .user-info,
        .modern-sidebar.collapsed .user-menu-toggle {
            opacity: 0;
            visibility: hidden;
        }

        @media (max-width: 768px) {
            .modern-sidebar {
                transform: translateX(-100%);
                transition: transform var(--transition-speed) var(--transition-timing);
            }
            
            .modern-sidebar.open {
                transform: translateX(0);
            }
            
            .main-content {
                margin-left: 0 !important;
            }
        }
        </style>
        `;
    }

    wrapPageInLayout() {
        const body = document.body;
        const mainContent = document.querySelector('.main-content');
        
        if (!mainContent) {
            const currentContent = body.innerHTML;
            body.innerHTML = `
                <div class="app-layout">
                    <main class="main-content">
                        ${currentContent}
                    </main>
                </div>
            `;
        } else {
            if (!document.querySelector('.app-layout')) {
                const parentDiv = document.createElement('div');
                parentDiv.className = 'app-layout';
                
                mainContent.parentNode.insertBefore(parentDiv, mainContent);
                parentDiv.appendChild(mainContent);
            }
        }
    }

    setupSidebarInteractions() {
        // Toggle sidebar
        const toggleBtn = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('modern-sidebar');
        
        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                sidebar.classList.toggle('collapsed');
                
                const icon = toggleBtn.querySelector('i');
                if (sidebar.classList.contains('collapsed')) {
                    icon.className = 'ri-menu-unfold-line';
                } else {
                    icon.className = 'ri-menu-fold-line';
                }
            });
        }

        // Global search
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.handleGlobalSearch(e.target.value);
            }, 300));
        }

        // Navigation items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                if (!item.classList.contains('active')) {
                    item.style.transform = 'translateX(4px)';
                }
            });

            item.addEventListener('mouseleave', () => {
                if (!item.classList.contains('active')) {
                    item.style.transform = '';
                }
            });

            item.addEventListener('click', (e) => {
                const href = item.getAttribute('href');
                
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const page = href.substring(1);
                    this.showComingSoon(this.getPageTitle(page));
                }
            });
        });
    }

    setupEventListeners() {
        // Mobile navigation
        this.setupMobileNavigation();
        
        // Page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('Página oculta - pausando operações');
            } else {
                console.log('Página visível - retomando operações');
            }
        });
    }

    setupMobileNavigation() {
        const createMobileToggle = () => {
            if (window.innerWidth <= 768 && !document.getElementById('mobileNavToggle')) {
                const header = document.querySelector('.main-header .header-container');
                if (header) {
                    const mobileToggle = document.createElement('button');
                    mobileToggle.id = 'mobileNavToggle';
                    mobileToggle.className = 'mobile-nav-toggle micro-interaction';
                    mobileToggle.innerHTML = '<i class="ri-menu-line"></i>';
                    mobileToggle.style.cssText = `
                        background: var(--glass-bg);
                        backdrop-filter: blur(10px);
                        border: 1px solid var(--glass-border);
                        color: white;
                        font-size: 24px;
                        cursor: pointer;
                        padding: 8px;
                        border-radius: 12px;
                        transition: all var(--transition-speed) var(--transition-timing);
                        order: -1;
                    `;
                    
                    mobileToggle.addEventListener('click', (e) => {
                        e.preventDefault();
                        const sidebar = document.getElementById('modern-sidebar');
                        if (sidebar) {
                            sidebar.classList.toggle('open');
                        }
                    });

                    header.insertBefore(mobileToggle, header.firstChild);
                }
            }
        };

        createMobileToggle();
        window.addEventListener('resize', createMobileToggle);

        // Fechar sidebar ao clicar fora
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                const sidebar = document.getElementById('modern-sidebar');
                const mobileToggle = document.getElementById('mobileNavToggle');
                
                if (sidebar && sidebar.classList.contains('open')) {
                    if (!sidebar.contains(e.target) && e.target !== mobileToggle) {
                        sidebar.classList.remove('open');
                    }
                }
            }
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Cmd/Ctrl + K para busca global
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('globalSearch');
                if (searchInput) {
                    searchInput.focus();
                }
            }
            
            // Cmd/Ctrl + \ para toggle sidebar
            if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
                e.preventDefault();
                const sidebar = document.getElementById('modern-sidebar');
                const toggleBtn = document.getElementById('sidebarToggle');
                if (sidebar && toggleBtn) {
                    toggleBtn.click();
                }
            }
            
            // Escape para fechar modais/busca
            if (e.key === 'Escape') {
                const searchInput = document.getElementById('globalSearch');
                if (searchInput && searchInput === document.activeElement) {
                    searchInput.blur();
                }
            }
        });
    }

    setupProgressiveEnhancement() {
        // Lazy loading para imagens
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            imageObserver.unobserve(img);
                        }
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }

        // Preload de páginas importantes
        this.preloadImportantPages();
    }

    preloadImportantPages() {
        const importantPages = ['dashboard.html', 'movimentar.html'];
        
        importantPages.forEach(page => {
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = page;
            document.head.appendChild(link);
        });
    }

    insertBreadcrumbs() {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        const breadcrumbs = this.getBreadcrumbsForPage(this.currentPage);
        if (breadcrumbs.length === 0) return;

        const breadcrumbHTML = `
        <div class="modern-breadcrumb glass-effect">
            <nav class="breadcrumb-nav">
                ${breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    if (isLast) {
                        return `<span class="breadcrumb-current gradient-text">${item.label}</span>`;
                    } else {
                        return `<a href="${item.url}" class="breadcrumb-link">${item.label}</a>`;
                    }
                }).join('<i class="ri-arrow-right-s-line breadcrumb-separator"></i>')}
            </nav>
        </div>
        
        <style>
        .modern-breadcrumb {
            margin: 20px 0;
            padding: 12px 20px;
            border-radius: 12px;
            backdrop-filter: blur(20px);
        }
        
        .breadcrumb-nav {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
        }
        
        .breadcrumb-link {
            color: var(--text-secondary);
            text-decoration: none;
            transition: color var(--transition-speed) var(--transition-timing);
        }
        
        .breadcrumb-link:hover {
            color: var(--accent-primary);
        }
        
        .breadcrumb-current {
            font-weight: 600;
        }
        
        .breadcrumb-separator {
            color: var(--text-tertiary);
            font-size: 16px;
        }
        </style>
        `;

        const existingBreadcrumb = mainContent.querySelector('.modern-breadcrumb');
        if (existingBreadcrumb) {
            existingBreadcrumb.remove();
        }

        mainContent.insertAdjacentHTML('afterbegin', breadcrumbHTML);
    }

    insertQuickActions() {
        if (document.querySelector('.floating-action')) return;

        const quickAction = document.createElement('button');
        quickAction.className = 'floating-action micro-interaction';
        quickAction.innerHTML = '<i class="ri-add-line"></i>';
        quickAction.title = 'Ações Rápidas (Ctrl+Shift+A)';
        
        quickAction.addEventListener('click', () => {
            this.showQuickActionsMenu();
        });

        document.body.appendChild(quickAction);

        // Shortcut para ações rápidas
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'A') {
                e.preventDefault();
                this.showQuickActionsMenu();
            }
        });
    }

    showQuickActionsMenu() {
        const menu = document.createElement('div');
        menu.className = 'quick-actions-menu glass-effect';
        menu.style.cssText = `
            position: fixed;
            bottom: 90px;
            right: 24px;
            background: var(--glass-bg);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border);
            border-radius: 16px;
            padding: 16px;
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            transform: scale(0.8) translateY(20px);
            opacity: 0;
            transition: all var(--transition-speed) var(--transition-timing);
        `;

        menu.innerHTML = `
            <div class="quick-action-item" onclick="window.location.href='index.html'">
                <i class="ri-file-add-line"></i>
                <span>Novo Protocolo</span>
            </div>
            <div class="quick-action-item" onclick="window.location.href='movimentar.html'">
                <i class="ri-send-plane-line"></i>
                <span>Movimentar</span>
            </div>
            <div class="quick-action-item" onclick="this.parentElement.remove()">
                <i class="ri-search-line"></i>
                <span>Busca Rápida</span>
            </div>
        `;

        document.body.appendChild(menu);

        // Animar entrada
        setTimeout(() => {
            menu.style.transform = 'scale(1) translateY(0)';
            menu.style.opacity = '1';
        }, 10);

        // Fechar ao clicar fora
        const closeMenu = (e) => {
            if (!menu.contains(e.target)) {
                menu.style.transform = 'scale(0.8) translateY(20px)';
                menu.style.opacity = '0';
                setTimeout(() => menu.remove(), 300);
                document.removeEventListener('click', closeMenu);
            }
        };

        setTimeout(() => document.addEventListener('click', closeMenu), 100);

        // Adicionar estilos para os itens
        const style = document.createElement('style');
        style.textContent = `
            .quick-action-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border-radius: 8px;
                cursor: pointer;
                transition: all var(--transition-speed) var(--transition-timing);
                color: var(--text-primary);
                margin-bottom: 4px;
            }
            
            .quick-action-item:hover {
                background: var(--bg-tertiary);
                transform: translateX(4px);
            }
            
            .quick-action-item i {
                font-size: 18px;
                color: var(--accent-primary);
            }
        `;
        document.head.appendChild(style);
    }

    getBreadcrumbsForPage(page) {
        const breadcrumbMap = {
            'novo-protocolo': [
                { label: 'Início', url: 'dashboard.html' },
                { label: 'Novo Protocolo', url: '#' }
            ],
            'movimentar': [
                { label: 'Início', url: 'dashboard.html' },
                { label: 'Movimentação', url: '#' },
                { label: 'Movimentar Protocolo', url: '#' }
            ],
            'historico': [
                { label: 'Início', url: 'dashboard.html' },
                { label: 'Movimentação', url: '#' },
                { label: 'Histórico', url: '#' }
            ],
            'buscar': [
                { label: 'Início', url: 'dashboard.html' },
                { label: 'Buscar Protocolos', url: '#' }
            ],
            'relatorios': [
                { label: 'Início', url: 'dashboard.html' },
                { label: 'Relatórios', url: '#' }
            ],
            'configuracoes': [
                { label: 'Início', url: 'dashboard.html' },
                { label: 'Sistema', url: '#' },
                { label: 'Configurações', url: '#' }
            ]
        };

        return breadcrumbMap[page] || [];
    }

    updateActiveNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });

        const currentNavItem = document.querySelector(`[data-page="${this.currentPage}"]`);
        if (currentNavItem) {
            currentNavItem.classList.add('active');
        }
    }

    handleGlobalSearch(query) {
        if (query.length < 2) return;
        
        console.log('Buscando:', query);
        ModernNotifications.show(`Buscando por "${query}"...`, 'info', 1000);
        
        // Aqui seria implementada a busca real
        // Por enquanto, simular resultados
        setTimeout(() => {
            if (query.length > 2) {
                console.log('Resultados encontrados para:', query);
            }
        }, 500);
    }

    showComingSoon(feature) {
        ModernNotifications.show(`Funcionalidade "${feature}" em desenvolvimento`, 'info');
    }

    getPageTitle(page) {
        const titles = {
            'buscar': 'Buscar Protocolos',
            'caixa-entrada': 'Caixa de Entrada',
            'estatisticas': 'Estatísticas',
            'relatorios': 'Relatórios',
            'exportar': 'Exportar',
            'configuracoes': 'Configurações',
            'perfil': 'Perfil',
            'sair': 'Sair'
        };
        return titles[page] || page;
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// ========================================
// SISTEMA DE NOTIFICAÇÕES ULTRA MODERNO
// ========================================
class ModernNotifications {
    static notifications = [];
    static container = null;
    static maxNotifications = CONFIG.UI.notifications.maxVisible;

    static init() {
        this.container = document.getElementById('modernNotificationContainer');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'modernNotificationContainer';
            this.container.className = 'modern-notification-container';
            this.container.style.cssText = `
                position: fixed;
                ${CONFIG.UI.notifications.position.includes('top') ? 'top: 20px;' : 'bottom: 20px;'}
                ${CONFIG.UI.notifications.position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
                z-index: 10000;
                display: flex;
                flex-direction: column;
                gap: 12px;
                max-width: 420px;
                pointer-events: none;
            `;
            document.body.appendChild(this.container);
        }
    }

    static show(message, type = 'info', duration = CONFIG.UI.notifications.duration) {
        if (!this.container) this.init();

        const notification = this.createNotification(message, type, duration);
        this.addNotification(notification);

        if (CONFIG.UI.notifications.sound && type !== 'info') {
            this.playNotificationSound(type);
        }
    }

    static createNotification(message, type, duration) {
        const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        
        const icons = {
            success: 'ri-check-circle-line',
            error: 'ri-error-warning-line',
            warning: 'ri-alert-line',
            info: 'ri-information-line'
        };

        const colors = {
            success: 'var(--success)',
            error: 'var(--error)',
            warning: 'var(--warning)',
            info: 'var(--info)'
        };

        const element = document.createElement('div');
        element.className = `modern-notification ${type}`;
        element.setAttribute('data-notification-id', id);
        element.style.cssText = `
            background: var(--glass-bg);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border);
            border-left: 4px solid ${colors[type]};
            border-radius: 16px;
            padding: 20px;
            box-shadow: var(--shadow-lg);
            transform: translateX(100%);
            opacity: 0;
            transition: all var(--transition-speed) var(--transition-timing);
            display: flex;
            align-items: flex-start;
            gap: 16px;
            pointer-events: auto;
            position: relative;
            overflow: hidden;
        `;

        element.innerHTML = `
            <div class="notification-icon" style="
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: ${colors[type]};
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 18px;
                flex-shrink: 0;
            ">
                <i class="${icons[type]}"></i>
            </div>
            <div class="notification-content" style="flex: 1; min-width: 0;">
                <div class="notification-title" style="
                    font-weight: 600;
                    color: var(--text-primary);
                    margin-bottom: 4px;
                    font-size: 14px;
                ">${this.getTypeTitle(type)}</div>
                <div class="notification-message" style="
                    color: var(--text-secondary);
                    font-size: 13px;
                    line-height: 1.4;
                    word-wrap: break-word;
                ">${this.sanitizeText(message)}</div>
            </div>
            <button class="notification-close" style="
                background: none;
                border: none;
                color: var(--text-tertiary);
                cursor: pointer;
                padding: 4px;
                border-radius: 6px;
                transition: all var(--transition-speed) var(--transition-timing);
                flex-shrink: 0;
            ">
                <i class="ri-close-line" style="font-size: 16px;"></i>
            </button>
            ${duration > 0 ? `<div class="notification-progress" style="
                position: absolute;
                bottom: 0;
                left: 0;
                height: 2px;
                background: ${colors[type]};
                width: 100%;
                transform-origin: left;
                animation: progress ${duration}ms linear;
            "></div>` : ''}
        `;

        // Progress bar animation
        if (duration > 0) {
            const style = document.createElement('style');
            style.textContent = `
                @keyframes progress {
                    from { transform: scaleX(1); }
                    to { transform: scaleX(0); }
                }
            `;
            document.head.appendChild(style);
        }

        const closeBtn = element.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            this.remove(id);
        });

        closeBtn.addEventListener('mouseenter', () => {
            closeBtn.style.background = 'var(--bg-tertiary)';
            closeBtn.style.color = 'var(--text-primary)';
        });

        closeBtn.addEventListener('mouseleave', () => {
            closeBtn.style.background = 'none';
            closeBtn.style.color = 'var(--text-tertiary)';
        });

        return { id, element, type, duration, createdAt: Date.now() };
    }

    static addNotification(notification) {
        if (this.notifications.length >= this.maxNotifications) {
            const oldest = this.notifications.shift();
            this.removeElement(oldest.element);
        }

        this.notifications.push(notification);
        this.container.appendChild(notification.element);

        // Animar entrada
        requestAnimationFrame(() => {
            notification.element.style.transform = 'translateX(0)';
            notification.element.style.opacity = '1';
        });

        if (notification.duration > 0) {
            setTimeout(() => {
                this.remove(notification.id);
            }, notification.duration);
        }
    }

    static remove(id) {
        const index = this.notifications.findIndex(n => n.id === id);
        if (index !== -1) {
            const notification = this.notifications[index];
            this.removeElement(notification.element);
            this.notifications.splice(index, 1);
        }
    }

    static removeElement(element) {
        element.style.transform = 'translateX(100%)';
        element.style.opacity = '0';
        setTimeout(() => {
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
        }, 300);
    }

    static getTypeTitle(type) {
        const titles = {
            success: 'Sucesso',
            error: 'Erro',
            warning: 'Atenção',
            info: 'Informação'
        };
        return titles[type] || titles.info;
    }

    static sanitizeText(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    static playNotificationSound(type) {
        if (!('AudioContext' in window)) return;

        const audioContext = new AudioContext();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        const frequencies = {
            success: [523.25, 659.25, 783.99], // C5, E5, G5
            error: [349.23, 293.66], // F4, D4
            warning: [440, 554.37], // A4, C#5
            info: [523.25] // C5
        };

        const freq = frequencies[type] || frequencies.info;
        
        freq.forEach((f, i) => {
            setTimeout(() => {
                oscillator.frequency.setValueAtTime(f, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                
                if (i === 0) {
                    oscillator.start(audioContext.currentTime);
                }
                if (i === freq.length - 1) {
                    oscillator.stop(audioContext.currentTime + 0.1);
                }
            }, i * 100);
        });
    }

    static clear() {
        this.notifications.forEach(notification => {
            this.removeElement(notification.element);
        });
        this.notifications = [];
    }
}

// ========================================
// UTILITÁRIOS MODERNOS
// ========================================
const ModernUtils = {
    generateProtocolNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const timestamp = now.getTime().toString().slice(-6);
        const random = Math.floor(100 + Math.random() * 900);
        return `${year}-${timestamp}${random}`;
    },

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    getFileTypeInfo(filename) {
        const extension = filename.split('.').pop().toLowerCase();
        const types = {
            'pdf': { icon: 'ri-file-pdf-2-line', color: '#dc2626', label: 'PDF' },
            'doc': { icon: 'ri-file-word-2-line', color: '#2563eb', label: 'Word' },
            'docx': { icon: 'ri-file-word-2-line', color: '#2563eb', label: 'Word' },
            'xls': { icon: 'ri-file-excel-2-line', color: '#16a34a', label: 'Excel' },
            'xlsx': { icon: 'ri-file-excel-2-line', color: '#16a34a', label: 'Excel' },
            'jpg': { icon: 'ri-image-2-line', color: '#16a34a', label: 'Imagem' },
            'jpeg': { icon: 'ri-image-2-line', color: '#16a34a', label: 'Imagem' },
            'png': { icon: 'ri-image-2-line', color: '#16a34a', label: 'Imagem' },
            'webp': { icon: 'ri-image-2-line', color: '#16a34a', label: 'Imagem' },
            'txt': { icon: 'ri-file-text-line', color: '#6b7280', label: 'Texto' },
            'csv': { icon: 'ri-file-list-3-line', color: '#059669', label: 'CSV' },
            'default': { icon: 'ri-file-line', color: '#6b7280', label: 'Arquivo' }
        };
        return types[extension] || types.default;
    },

    async compressImage(file, quality = CONFIG.FILES.compressionQuality) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                const maxWidth = 1920;
                const maxHeight = 1080;
                
                let { width, height } = img;
                
                if (width > height) {
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = (width * maxHeight) / height;
                        height = maxHeight;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(resolve, 'image/jpeg', quality);
            };
            
            img.src = URL.createObjectURL(file);
        });
    },

    async generateThumbnail(file) {
        if (!file.type.startsWith('image/')) return null;
        
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                const size = CONFIG.FILES.thumbnailSize;
                canvas.width = size;
                canvas.height = size;
                
                const scale = Math.min(size / img.width, size / img.height);
                const x = (size - img.width * scale) / 2;
                const y = (size - img.height * scale) / 2;
                
                ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
                
                canvas.toBlob(resolve, 'image/jpeg', 0.8);
            };
            
            img.src = URL.createObjectURL(file);
        });
    },

    formatDate(date, includeTime = false) {
        const d = new Date(date);
        const now = new Date();
        const diffTime = Math.abs(now - d);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Formato relativo para datas recentes
        if (diffDays === 0) {
            return includeTime ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'Hoje';
        } else if (diffDays === 1) {
            return includeTime ? `Ontem às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Ontem';
        } else if (diffDays < 7) {
            return includeTime ? d.toLocaleDateString('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { weekday: 'long' });
        }
        
        const options = {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        };
        
        if (includeTime) {
            options.hour = '2-digit';
            options.minute = '2-digit';
        }
        
        return d.toLocaleDateString('pt-BR', options);
    },

    sanitizeText(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            ModernNotifications.show('Copiado para a área de transferência!', 'success', 2000);
            return true;
        } catch (err) {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'absolute';
            textArea.style.left = '-9999px';
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            ModernNotifications.show('Copiado para a área de transferência!', 'success', 2000);
            return true;
        }
    },

    downloadFile(data, filename, type = 'application/octet-stream') {
        const blob = new Blob([data], { type });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    },

    vibrate(pattern = [100]) {
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    },

    async shareData(data) {
        if (navigator.share) {
            try {
                await navigator.share(data);
                return true;
            } catch (err) {
                console.log('Erro ao compartilhar:', err);
            }
        }
        return false;
    }
};

// ========================================
// INICIALIZAÇÃO DO SISTEMA MODERNO
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando Sistema Ultra Moderno...');
    
    // Disponibilizar classes globalmente
    window.CONFIG = CONFIG;
    window.ModernUtils = ModernUtils;
    window.ModernNotifications = ModernNotifications;
    window.NavigationSystem = NavigationSystem;
    window.ThemeManager = ThemeManager;

    // Inicializar subsistemas
    setTimeout(() => {
        // 1. Sistema de temas
        window.themeManager = new ThemeManager();
        
        // 2. Sistema de navegação
        window.navigationSystem = new NavigationSystem();
        
        // 3. Sistema de notificações
        ModernNotifications.init();
        
        console.log('✅ Sistema Ultra Moderno carregado com sucesso!');
        
        if (CONFIG.DEBUG) {
            ModernNotifications.show(
                `Sistema v${CONFIG.APP.version} carregado com sucesso!`,
                'success',
                3000
            );
        }
    }, 100);

    // Performance monitoring
    if (CONFIG.DEBUG) {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('📊 Performance:', {
                loadTime: Math.round(perfData.loadEventEnd - perfData.loadEventStart) + 'ms',
                domContentLoaded: Math.round(perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart) + 'ms',
                totalTime: Math.round(perfData.loadEventEnd - perfData.fetchStart) + 'ms'
            });
        }, 1000);
    }
});

// Service Worker para PWA (se suportado)
if ('serviceWorker' in navigator && CONFIG.FEATURES.pwa) {
    window.addEventListener('load', async () => {
        try {
            await navigator.serviceWorker.register('/sw.js');
            console.log('📱 Service Worker registrado');
        } catch (error) {
            console.log('Service Worker não disponível');
        }
    });
}

console.log('🎯 Sistema de Protocolo Municipal Ultra Moderno v' + CONFIG.APP.version + ' Carregado!');