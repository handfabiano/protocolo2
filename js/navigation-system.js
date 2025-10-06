/**
 * Sistema de Navegação Unificado - Versão Corrigida
 * Focado em funcionalidade e compatibilidade
 */

// ========================================
// SISTEMA DE NAVEGAÇÃO SIMPLES E FUNCIONAL
// ========================================

class NavigationSystem {
    constructor() {
        this.currentPage = this.getCurrentPageFromURL();
        this.isInitialized = false;
        this.init();
    }

    init() {
        // Aguardar DOM estar pronto
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setup();
            });
        } else {
            this.setup();
        }
    }

    setup() {
        console.log('🧭 Inicializando sistema de navegação...');
        
        try {
            this.injectNavigation();
            this.setupEventListeners();
            this.updateActiveNavigation();
            this.setupResponsiveNavigation();
            this.isInitialized = true;
            
            console.log('✅ Sistema de navegação inicializado com sucesso!');
        } catch (error) {
            console.error('❌ Erro ao inicializar navegação:', error);
        }
    }

    getCurrentPageFromURL() {
        const path = window.location.pathname;
        const filename = path.split('/').pop() || 'index.html';
        
        // Mapear arquivos para identificadores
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
        // Verificar se já existe sidebar
        if (document.getElementById('sidebar')) {
            console.log('Sidebar já existe, apenas atualizando...');
            this.updateActiveNavigation();
            return;
        }

        // Verificar se existe app-layout
        let appLayout = document.querySelector('.app-layout');
        
        if (!appLayout) {
            // Criar estrutura de layout
            this.wrapPageInLayout();
            appLayout = document.querySelector('.app-layout');
        }

        // Inserir sidebar no início do app-layout
        if (appLayout) {
            appLayout.insertAdjacentHTML('afterbegin', this.getSidebarHTML());
        }

        // Inserir breadcrumbs se necessário
        if (this.currentPage !== 'dashboard') {
            this.insertBreadcrumbs();
        }
    }

    wrapPageInLayout() {
        const body = document.body;
        const currentContent = body.innerHTML;
        
        // Verificar se já existe main-content
        const mainContent = document.querySelector('.main-content');
        
        if (!mainContent) {
            // Envolver todo conteúdo
            body.innerHTML = `
                <div class="app-layout">
                    <main class="main-content dashboard-main">
                        ${currentContent}
                    </main>
                </div>
            `;
        } else {
            // Apenas adicionar classes necessárias
            const parentDiv = document.createElement('div');
            parentDiv.className = 'app-layout';
            
            mainContent.classList.add('dashboard-main');
            mainContent.parentNode.insertBefore(parentDiv, mainContent);
            parentDiv.appendChild(mainContent);
        }
    }

    getSidebarHTML() {
        return `
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-header">
                <div class="sidebar-logo">SP</div>
                <div class="sidebar-title">Sistema Protocolo</div>
                <button class="sidebar-toggle" id="sidebarToggle">
                    <i class="ri-menu-fold-line"></i>
                </button>
            </div>
            
            <nav class="sidebar-nav">
                <div class="nav-section">
                    <div class="nav-section-title">Principal</div>
                    <a href="dashboard.html" class="nav-item" data-page="dashboard">
                        <i class="ri-dashboard-line"></i>
                        <span class="nav-item-text">Dashboard</span>
                    </a>
                    <a href="index.html" class="nav-item" data-page="novo-protocolo">
                        <i class="ri-file-add-line"></i>
                        <span class="nav-item-text">Novo Protocolo</span>
                    </a>
                    <a href="#buscar" class="nav-item" data-page="buscar">
                        <i class="ri-search-line"></i>
                        <span class="nav-item-text">Buscar Protocolos</span>
                    </a>
                </div>
                
                <div class="nav-section">
                    <div class="nav-section-title">Movimentação</div>
                    <a href="#caixa-entrada" class="nav-item" data-page="caixa-entrada">
                        <i class="ri-inbox-line"></i>
                        <span class="nav-item-text">Caixa de Entrada</span>
                        <span class="nav-badge">5</span>
                    </a>
                    <a href="movimentar.html" class="nav-item" data-page="movimentar">
                        <i class="ri-send-plane-line"></i>
                        <span class="nav-item-text">Movimentar</span>
                    </a>
                    <a href="timeline.html" class="nav-item" data-page="historico">
                        <i class="ri-timeline-view"></i>
                        <span class="nav-item-text">Histórico</span>
                    </a>
                </div>
                
                <div class="nav-section">
                    <div class="nav-section-title">Relatórios</div>
                    <a href="#estatisticas" class="nav-item" data-page="estatisticas">
                        <i class="ri-bar-chart-line"></i>
                        <span class="nav-item-text">Estatísticas</span>
                    </a>
                    <a href="#relatorios" class="nav-item" data-page="relatorios">
                        <i class="ri-file-chart-line"></i>
                        <span class="nav-item-text">Relatórios</span>
                    </a>
                    <a href="#exportar" class="nav-item" data-page="exportar">
                        <i class="ri-download-line"></i>
                        <span class="nav-item-text">Exportar</span>
                    </a>
                </div>
                
                <div class="nav-section">
                    <div class="nav-section-title">Sistema</div>
                    <a href="#configuracoes" class="nav-item" data-page="configuracoes">
                        <i class="ri-settings-line"></i>
                        <span class="nav-item-text">Configurações</span>
                    </a>
                    <a href="#perfil" class="nav-item" data-page="perfil">
                        <i class="ri-user-line"></i>
                        <span class="nav-item-text">Perfil</span>
                    </a>
                    <a href="#sair" class="nav-item" data-page="sair">
                        <i class="ri-logout-box-line"></i>
                        <span class="nav-item-text">Sair</span>
                    </a>
                </div>
            </nav>
        </aside>
        `;
    }

    insertBreadcrumbs() {
        const mainContent = document.querySelector('.main-content, .dashboard-main');
        if (!mainContent) return;

        const breadcrumbs = this.getBreadcrumbsForPage(this.currentPage);
        if (breadcrumbs.length === 0) return;

        const breadcrumbHTML = `
        <div class="breadcrumb-container">
            <nav class="breadcrumb">
                ${breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    if (isLast) {
                        return `<span class="breadcrumb-current">${item.label}</span>`;
                    } else {
                        return `<a href="${item.url}" class="breadcrumb-link">${item.label}</a>`;
                    }
                }).join('<i class="ri-arrow-right-s-line breadcrumb-separator"></i>')}
            </nav>
        </div>
        `;

        // Verificar se já existe breadcrumb
        const existingBreadcrumb = mainContent.querySelector('.breadcrumb-container');
        if (existingBreadcrumb) {
            existingBreadcrumb.remove();
        }

        // Inserir no início do main-content
        mainContent.insertAdjacentHTML('afterbegin', breadcrumbHTML);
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

    setupEventListeners() {
        // Toggle sidebar
        const toggleBtn = document.getElementById('sidebarToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleSidebar();
            });
        }

        // Navegação - NÃO INTERCEPTAR, deixar funcionar naturalmente
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            // Apenas efeitos visuais, não interferir na navegação
            item.addEventListener('mouseenter', () => {
                if (!item.classList.contains('active')) {
                    item.style.transform = 'translateX(2px)';
                }
            });

            item.addEventListener('mouseleave', () => {
                item.style.transform = '';
            });

            // Tratar cliques especiais (links com #)
            item.addEventListener('click', (e) => {
                const href = item.getAttribute('href');
                
                // Se for link com #, mostrar notificação
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const page = href.substring(1);
                    this.showNotification(`Funcionalidade "${this.getPageTitle(page)}" em desenvolvimento`, 'info');
                }
                
                // Se for link com .html, deixar navegar normalmente
                // Não fazer preventDefault() para links reais
            });
        });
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

    setupResponsiveNavigation() {
        // Toggle para mobile
        const createMobileToggle = () => {
            if (window.innerWidth <= 768 && !document.getElementById('mobileNavToggle')) {
                const header = document.querySelector('.main-header .header-container');
                if (header) {
                    const mobileToggle = document.createElement('button');
                    mobileToggle.id = 'mobileNavToggle';
                    mobileToggle.className = 'mobile-nav-toggle';
                    mobileToggle.innerHTML = '<i class="ri-menu-line"></i>';
                    mobileToggle.style.cssText = `
                        background: none;
                        border: none;
                        color: white;
                        font-size: 24px;
                        cursor: pointer;
                        padding: 8px;
                        border-radius: 8px;
                        transition: background 0.3s ease;
                        order: -1;
                    `;
                    
                    mobileToggle.addEventListener('click', (e) => {
                        e.preventDefault();
                        const sidebar = document.getElementById('sidebar');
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

        // Fechar sidebar ao clicar fora em mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                const sidebar = document.getElementById('sidebar');
                const mobileToggle = document.getElementById('mobileNavToggle');
                
                if (sidebar && sidebar.classList.contains('open')) {
                    if (!sidebar.contains(e.target) && e.target !== mobileToggle) {
                        sidebar.classList.remove('open');
                    }
                }
            }
        });
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const icon = document.querySelector('#sidebarToggle i');
        
        if (sidebar) {
            sidebar.classList.toggle('collapsed');
            
            if (icon) {
                if (sidebar.classList.contains('collapsed')) {
                    icon.className = 'ri-menu-unfold-line';
                } else {
                    icon.className = 'ri-menu-fold-line';
                }
            }
        }
    }

    updateActiveNavigation() {
        // Remove active de todos os itens
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });

        // Adiciona active no item atual
        const currentNavItem = document.querySelector(`[data-page="${this.currentPage}"]`);
        if (currentNavItem) {
            currentNavItem.classList.add('active');
        }
    }

    showNotification(message, type = 'info') {
        // Usar NotificationManager se disponível
        if (window.NotificationManager) {
            window.NotificationManager.show(message, type);
        } else {
            // Fallback simples
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'info' ? '#3b82f6' : '#10b981'};
                color: white;
                padding: 16px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 1000;
                font-weight: 600;
                max-width: 400px;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            `;
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.transform = 'translateX(0)';
            }, 10);
            
            setTimeout(() => {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
    }

    // Métodos públicos para uso externo
    updateNavBadge(page, count) {
        const navItem = document.querySelector(`[data-page="${page}"]`);
        if (navItem) {
            let badge = navItem.querySelector('.nav-badge');
            
            if (count > 0) {
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'nav-badge';
                    navItem.appendChild(badge);
                }
                badge.textContent = count;
            } else if (badge) {
                badge.remove();
            }
        }
    }
}

// ========================================
// CSS ADICIONAL NECESSÁRIO
// ========================================
const additionalStyles = `
<style>
/* Breadcrumb Styles */
.breadcrumb-container {
    margin-bottom: var(--space-6, 24px);
    padding: var(--space-3, 12px) 0;
}

.breadcrumb {
    display: flex;
    align-items: center;
    gap: var(--space-2, 8px);
    font-size: var(--font-size-sm, 14px);
}

.breadcrumb-link {
    color: var(--gray-600, #6b7280);
    text-decoration: none;
    transition: color 0.3s ease;
}

.breadcrumb-link:hover {
    color: var(--primary, #2563eb);
}

.breadcrumb-current {
    color: var(--gray-900, #111827);
    font-weight: 600;
}

.breadcrumb-separator {
    color: var(--gray-400, #9ca3af);
    font-size: var(--font-size-xs, 12px);
}

/* Mobile Navigation */
.mobile-nav-toggle:hover {
    background: rgba(255, 255, 255, 0.1) !important;
}

/* Mobile Sidebar */
@media (max-width: 768px) {
    .sidebar {
        transform: translateX(-100%);
        position: fixed;
        z-index: 200;
        height: 100vh;
        overflow-y: auto;
    }
    
    .sidebar.open {
        transform: translateX(0);
    }
    
    .dashboard-main {
        margin-left: 0 !important;
    }
    
    .sidebar.collapsed + .dashboard-main {
        margin-left: 0 !important;
    }
}

/* Transições suaves */
.sidebar {
    transition: transform 0.3s ease;
}

.nav-item {
    transition: all 0.3s ease;
}

/* Fix para garantir que o layout funcione */
.app-layout {
    display: flex;
    min-height: 100vh;
}

.main-content.dashboard-main {
    margin-left: 280px;
    transition: margin-left 0.3s ease;
    width: 100%;
    min-height: 100vh;
}

.sidebar.collapsed + .main-content.dashboard-main {
    margin-left: 80px;
}
</style>
`;

// ========================================
// INICIALIZAÇÃO AUTOMÁTICA E SEGURA
// ========================================
function initNavigationSystem() {
    // Inserir estilos necessários
    if (!document.getElementById('navigation-styles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'navigation-styles';
        styleElement.innerHTML = additionalStyles;
        document.head.appendChild(styleElement);
    }
    
    // Inicializar sistema
    if (!window.navigationSystem) {
        window.navigationSystem = new NavigationSystem();
        
        // Tornar disponível globalmente
        window.NavigationSystem = NavigationSystem;
        
        console.log('🎯 Sistema de navegação carregado e funcionando!');
    }
}

// Inicialização segura
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigationSystem);
} else {
    // Se DOM já está pronto, inicializar imediatamente
    initNavigationSystem();
}

// Compatibilidade com sistemas existentes
if (window.CONFIG) {
    window.CONFIG.NAVIGATION = {
        enabled: true,
        autoInit: true,
        version: '1.1.0'
    };
}