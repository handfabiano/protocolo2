/**
 * Sistema de Busca de Protocolos
 * Gerencia busca e exibição de protocolos existentes
 */

class ProtocolSearch {
    constructor() {
        this.searchCache = new Map();
        this.searchTimeout = null;
        this.isSearching = false;
        
        this.init();
    }

    /**
     * Inicializa o sistema de busca
     */
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.loadMockData();
        
        if (CONFIG.DEBUG) {
            console.log('🔍 Sistema de busca de protocolos inicializado');
        }
    }

    /**
     * Configura elementos do DOM
     */
    setupElements() {
        this.searchInput = document.getElementById('protocoloOrigem');
        this.searchButton = document.getElementById('buscarProtocoloBtn');
        this.detailsContainer = document.getElementById('detalhesProtocolo');
        this.detailsElements = {
            assunto: document.getElementById('protocoloAssunto'),
            data: document.getElementById('protocoloData'),
            status: document.getElementById('protocoloStatus')
        };
    }

    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Busca ao clicar no botão
        this.searchButton.addEventListener('click', () => {
            this.performSearch();
        });

        // Busca ao pressionar Enter
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.performSearch();
            }
        });

        // Busca com debounce ao digitar
        this.searchInput.addEventListener('input', Utils.debounce(() => {
            const query = this.searchInput.value.trim();
            if (query.length >= 8) { // Mínimo para formato YYYY-NNNN
                this.performSearch(false); // Busca silenciosa
            } else {
                this.hideDetails();
            }
        }, 800));

        // Limpar ao focar novamente
        this.searchInput.addEventListener('focus', () => {
            if (this.searchInput.value && !this.detailsContainer.classList.contains('show')) {
                this.searchInput.select();
            }
        });
    }

    /**
     * Carrega dados mockados para demonstração
     */
    loadMockData() {
        // Simular banco de dados de protocolos
        this.mockProtocols = [
            {
                numero: '2024-123456',
                assunto: 'Solicitação de informações sobre obras da Rua Principal',
                data: '2024-08-15',
                status: 'em-andamento',
                orgaoOrigem: 'Secretaria de Obras',
                orgaoDestino: CONFIG.GABINETE.nome,
                tipo: 'oficio',
                responsavel: 'João Silva'
            },
            {
                numero: '2024-234567',
                assunto: 'Requerimento sobre iluminação pública',
                data: '2024-08-20',
                status: 'concluido',
                orgaoOrigem: 'Cidadão',
                orgaoDestino: CONFIG.GABINETE.nome,
                tipo: 'requerimento',
                responsavel: 'Maria Santos'
            },
            {
                numero: '2023-987654',
                assunto: 'Indicação para melhorias no transporte público',
                data: '2023-12-10',
                status: 'aguardando',
                orgaoOrigem: CONFIG.GABINETE.nome,
                orgaoDestino: 'Prefeitura Municipal',
                tipo: 'indicacao',
                responsavel: CONFIG.GABINETE.vereador
            },
            {
                numero: '2024-345678',
                assunto: 'Processo administrativo sobre licitação',
                data: '2024-07-25',
                status: 'em-andamento',
                orgaoOrigem: 'Secretaria de Administração',
                orgaoDestino: CONFIG.GABINETE.nome,
                tipo: 'processo',
                responsavel: 'Carlos Oliveira'
            },
            {
                numero: '2024-456789',
                assunto: 'Moção de repúdio sobre poluição sonora',
                data: '2024-09-01',
                status: 'concluido',
                orgaoOrigem: CONFIG.GABINETE.nome,
                orgaoDestino: 'Secretaria de Meio Ambiente',
                tipo: 'mocao',
                responsavel: CONFIG.GABINETE.vereador
            }
        ];

        // Adicionar alguns protocolos com formatos variados para teste
        this.mockProtocols.push(
            ...this.generateRandomProtocols(15)
        );
    }

    /**
     * Gera protocolos aleatórios para teste
     * @param {number} count - Quantidade de protocolos
     * @returns {Array} Lista de protocolos
     */
    generateRandomProtocols(count) {
        const subjects = [
            'Solicitação de melhorias na saúde pública',
            'Requerimento sobre educação infantil',
            'Indicação para pavimentação asfáltica',
            'Processo sobre limpeza urbana',
            'Ofício sobre segurança pública',
            'Memorando interno administrativo',
            'Projeto de lei sobre meio ambiente',
            'Moção sobre cultura local'
        ];

        const organs = [
            'Secretaria de Saúde',
            'Secretaria de Educação',
            'Secretaria de Obras',
            'Secretaria de Meio Ambiente',
            'Prefeitura Municipal',
            'Ministério Público',
            'Tribunal de Contas'
        ];

        const statuses = ['em-andamento', 'concluido', 'aguardando'];
        const types = ['oficio', 'memorando', 'requerimento', 'processo', 'indicacao'];

        const protocols = [];
        const currentYear = new Date().getFullYear();

        for (let i = 0; i < count; i++) {
            const year = Math.random() > 0.7 ? currentYear - 1 : currentYear;
            const number = Math.floor(100000 + Math.random() * 900000);
            
            protocols.push({
                numero: `${year}-${number}`,
                assunto: subjects[Math.floor(Math.random() * subjects.length)],
                data: this.generateRandomDate(year),
                status: statuses[Math.floor(Math.random() * statuses.length)],
                orgaoOrigem: organs[Math.floor(Math.random() * organs.length)],
                orgaoDestino: CONFIG.GABINETE.nome,
                tipo: types[Math.floor(Math.random() * types.length)],
                responsavel: this.generateRandomName()
            });
        }

        return protocols;
    }

    /**
     * Gera data aleatória para um ano
     * @param {number} year - Ano
     * @returns {string} Data no formato YYYY-MM-DD
     */
    generateRandomDate(year) {
        const start = new Date(year, 0, 1);
        const end = year === new Date().getFullYear() ? new Date() : new Date(year, 11, 31);
        const randomTime = start.getTime() + Math.random() * (end.getTime() - start.getTime());
        return new Date(randomTime).toISOString().split('T')[0];
    }

    /**
     * Gera nome aleatório
     * @returns {string} Nome
     */
    generateRandomName() {
        const firstNames = ['João', 'Maria', 'José', 'Ana', 'Carlos', 'Fernanda', 'Pedro', 'Luciana'];
        const lastNames = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Costa', 'Almeida', 'Pereira'];
        
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        
        return `${firstName} ${lastName}`;
    }

    /**
     * Executa a busca de protocolo
     * @param {boolean} showNotification - Se deve mostrar notificação
     */
    async performSearch(showNotification = true) {
        const query = this.searchInput.value.trim();
        
        if (!query) {
            if (showNotification) {
                NotificationManager.show('Digite o número do protocolo', 'warning');
            }
            return;
        }

        // Validar formato básico
        if (!this.isValidProtocolFormat(query)) {
            if (showNotification) {
                NotificationManager.show('Formato inválido. Use YYYY-NNNNNN', 'error');
            }
            return;
        }

        // Verificar cache primeiro
        if (this.searchCache.has(query)) {
            const cachedResult = this.searchCache.get(query);
            this.displayResult(cachedResult, showNotification);
            return;
        }

        // Executar busca
        await this.executeSearch(query, showNotification);
    }

    /**
     * Valida formato do número de protocolo
     * @param {string} query - Número para validar
     * @returns {boolean} Se é válido
     */
    isValidProtocolFormat(query) {
        // Formato: YYYY-NNNNNN (ano-número)
        const pattern = /^\d{4}-\d{4,6}$/;
        return pattern.test(query);
    }

    /**
     * Executa a busca no "banco de dados"
     * @param {string} query - Número do protocolo
     * @param {boolean} showNotification - Se deve mostrar notificação
     */
    async executeSearch(query, showNotification) {
        this.setSearchState(true);

        try {
            // Simular delay de rede
            await Utils.sleep(1000 + Math.random() * 1000);

            // Buscar nos dados mockados
            const result = this.searchInMockData(query);

            // Salvar no cache
            this.searchCache.set(query, result);

            // Exibir resultado
            this.displayResult(result, showNotification);

        } catch (error) {
            console.error('Erro na busca:', error);
            if (showNotification) {
                NotificationManager.show('Erro interno na busca', 'error');
            }
        } finally {
            this.setSearchState(false);
        }
    }

    /**
     * Busca nos dados mockados
     * @param {string} query - Número do protocolo
     * @returns {Object|null} Resultado da busca
     */
    searchInMockData(query) {
        return this.mockProtocols.find(protocol => 
            protocol.numero.toLowerCase() === query.toLowerCase()
        ) || null;
    }

    /**
     * Define estado de busca (loading)
     * @param {boolean} isSearching - Se está buscando
     */
    setSearchState(isSearching) {
        this.isSearching = isSearching;

        if (isSearching) {
            this.searchButton.classList.add('loading');
            this.searchButton.disabled = true;
            this.searchInput.disabled = true;
        } else {
            this.searchButton.classList.remove('loading');
            this.searchButton.disabled = false;
            this.searchInput.disabled = false;
        }
    }

    /**
     * Exibe resultado da busca
     * @param {Object|null} result - Resultado da busca
     * @param {boolean} showNotification - Se deve mostrar notificação
     */
    displayResult(result, showNotification) {
        if (result) {
            this.showDetails(result);
            if (showNotification) {
                NotificationManager.show('Protocolo encontrado!', 'success');
            }
        } else {
            this.hideDetails();
            if (showNotification) {
                NotificationManager.show('Protocolo não encontrado', 'error');
            }
        }
    }

    /**
     * Mostra detalhes do protocolo encontrado
     * @param {Object} protocol - Dados do protocolo
     */
    showDetails(protocol) {
        // Preencher dados
        if (this.detailsElements.assunto) {
            this.detailsElements.assunto.textContent = protocol.assunto;
        }
        
        if (this.detailsElements.data) {
            this.detailsElements.data.textContent = Utils.formatDate(protocol.data);
        }
        
        if (this.detailsElements.status) {
            const statusInfo = PROTOCOL_STATUS[protocol.status] || {
                label: protocol.status,
                color: '#6b7280'
            };
            
            this.detailsElements.status.textContent = statusInfo.label;
            this.detailsElements.status.style.backgroundColor = statusInfo.color;
        }

        // Mostrar container
        this.detailsContainer.classList.add('show');
        
        // Animar entrada
        DOMUtils.animate(this.detailsContainer, 'fadeInDown', 300);

        // Adicionar dados extras se disponível
        this.addExtraDetails(protocol);
    }

    /**
     * Adiciona detalhes extras ao protocolo
     * @param {Object} protocol - Dados do protocolo
     */
    addExtraDetails(protocol) {
        // Verificar se já existe seção de detalhes extras
        let extraDetails = this.detailsContainer.querySelector('.extra-details');
        
        if (!extraDetails) {
            extraDetails = DOMUtils.createElement('div', {
                class: 'extra-details',
                style: 'margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(16, 185, 129, 0.3);'
            });
            
            this.detailsContainer.querySelector('.details-content').appendChild(extraDetails);
        }

        extraDetails.innerHTML = `
            <div class="detail-item">
                <strong>Tipo:</strong>
                <span>${DOCUMENT_TYPES[protocol.tipo]?.label || protocol.tipo}</span>
            </div>
            <div class="detail-item">
                <strong>Órgão de Origem:</strong>
                <span>${protocol.orgaoOrigem}</span>
            </div>
            <div class="detail-item">
                <strong>Responsável:</strong>
                <span>${protocol.responsavel}</span>
            </div>
        `;
    }

    /**
     * Esconde detalhes do protocolo
     */
    hideDetails() {
        this.detailsContainer.classList.remove('show');
        
        // Limpar campos
        Object.values(this.detailsElements).forEach(element => {
            if (element) {
                element.textContent = '';
                element.style.backgroundColor = '';
            }
        });

        // Remover detalhes extras
        const extraDetails = this.detailsContainer.querySelector('.extra-details');
        if (extraDetails) {
            extraDetails.remove();
        }
    }

    /**
     * Limpa busca atual
     */
    clearSearch() {
        this.searchInput.value = '';
        this.hideDetails();
    }

    /**
     * Obtém protocolo encontrado
     * @returns {Object|null} Dados do protocolo
     */
    getFoundProtocol() {
        const query = this.searchInput.value.trim();
        return this.searchCache.get(query) || null;
    }

    /**
     * Busca por termo (para auto-complete futuro)
     * @param {string} term - Termo de busca
     * @returns {Array} Lista de protocolos correspondentes
     */
    searchByTerm(term) {
        if (!term || term.length < 3) return [];

        const normalizedTerm = term.toLowerCase();
        
        return this.mockProtocols.filter(protocol => 
            protocol.numero.toLowerCase().includes(normalizedTerm) ||
            protocol.assunto.toLowerCase().includes(normalizedTerm) ||
            protocol.orgaoOrigem.toLowerCase().includes(normalizedTerm)
        ).slice(0, 10); // Limitar a 10 resultados
    }

    /**
     * Obtém estatísticas de busca
     * @returns {Object} Estatísticas
     */
    getSearchStats() {
        return {
            totalProtocols: this.mockProtocols.length,
            cacheSize: this.searchCache.size,
            searchesMade: this.searchCache.size,
            protocolsByYear: this.getProtocolsByYear(),
            protocolsByStatus: this.getProtocolsByStatus()
        };
    }

    /**
     * Obtém protocolos agrupados por ano
     * @returns {Object} Protocolos por ano
     */
    getProtocolsByYear() {
        return this.mockProtocols.reduce((acc, protocol) => {
            const year = protocol.numero.split('-')[0];
            acc[year] = (acc[year] || 0) + 1;
            return acc;
        }, {});
    }

    /**
     * Obtém protocolos agrupados por status
     * @returns {Object} Protocolos por status
     */
    getProtocolsByStatus() {
        return this.mockProtocols.reduce((acc, protocol) => {
            acc[protocol.status] = (acc[protocol.status] || 0) + 1;
            return acc;
        }, {});
    }

    /**
     * Valida se protocolo pode ser usado como origem
     * @param {Object} protocol - Protocolo para validar
     * @returns {Object} Resultado da validação
     */
    validateAsOrigin(protocol) {
        if (!protocol) {
            return { valid: false, message: 'Protocolo não encontrado' };
        }

        // Protocolo deve ser de entrada para ser usado como origem
        if (protocol.orgaoDestino !== CONFIG.GABINETE.nome) {
            return { 
                valid: false, 
                message: 'Apenas protocolos recebidos podem ser usados como origem' 
            };
        }

        // Protocolo não pode estar cancelado
        if (protocol.status === 'cancelado') {
            return { 
                valid: false, 
                message: 'Protocolo cancelado não pode ser usado como origem' 
            };
        }

        return { valid: true };
    }

    /**
     * Exporta dados de busca para relatório
     * @returns {Object} Dados para relatório
     */
    exportSearchData() {
        return {
            searchHistory: Array.from(this.searchCache.keys()),
            foundProtocols: Array.from(this.searchCache.values()).filter(Boolean),
            stats: this.getSearchStats(),
            exportedAt: new Date().toISOString()
        };
    }
}

// Sistema de notificações para o aplicativo
class NotificationManager {
    static notifications = [];
    static container = null;
    static maxNotifications = CONFIG.UI.notifications.maxVisible;

    /**
     * Inicializa o gerenciador de notificações
     */
    static init() {
        this.container = document.getElementById('notificationContainer');
        if (!this.container) {
            console.warn('Container de notificações não encontrado');
        }
    }

    /**
     * Mostra uma notificação
     * @param {string} message - Mensagem
     * @param {string} type - Tipo (success, error, warning, info)
     * @param {number} duration - Duração em ms
     */
    static show(message, type = 'info', duration = CONFIG.UI.notifications.duration) {
        if (!this.container) this.init();

        const notification = this.createNotification(message, type, duration);
        this.addNotification(notification);
    }

    /**
     * Cria elemento de notificação
     * @param {string} message - Mensagem
     * @param {string} type - Tipo
     * @param {number} duration - Duração
     * @returns {Object} Dados da notificação
     */
    static createNotification(message, type, duration) {
        const id = Utils.generateId();
        const icons = {
            success: 'ri-check-circle-line',
            error: 'ri-error-warning-line',
            warning: 'ri-alert-line',
            info: 'ri-information-line'
        };

        const element = DOMUtils.createElement('div', {
            class: `notification ${type}`,
            data: { notificationId: id }
        });

        element.innerHTML = `
            <div class="notification-icon">
                <i class="${icons[type] || icons.info}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-message">${Utils.sanitizeText(message)}</div>
            </div>
            <div class="notification-close">
                <i class="ri-close-line"></i>
            </div>
        `;

        // Event listener para fechar
        const closeBtn = element.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            this.remove(id);
        });

        return {
            id,
            element,
            type,
            duration,
            createdAt: Date.now()
        };
    }

    /**
     * Adiciona notificação ao container
     * @param {Object} notification - Dados da notificação
     */
    static addNotification(notification) {
        // Remover notificações antigas se exceder limite
        if (this.notifications.length >= this.maxNotifications) {
            const oldest = this.notifications.shift();
            this.removeElement(oldest.element);
        }

        // Adicionar nova notificação
        this.notifications.push(notification);
        this.container.appendChild(notification.element);

        // Animar entrada
        setTimeout(() => {
            notification.element.classList.add('show');
        }, 10);

        // Auto-remover após duração
        if (notification.duration > 0) {
            setTimeout(() => {
                this.remove(notification.id);
            }, notification.duration);
        }
    }

    /**
     * Remove notificação
     * @param {string} id - ID da notificação
     */
    static remove(id) {
        const index = this.notifications.findIndex(n => n.id === id);
        if (index !== -1) {
            const notification = this.notifications[index];
            this.removeElement(notification.element);
            this.notifications.splice(index, 1);
        }
    }

    /**
     * Remove elemento do DOM
     * @param {Element} element - Elemento para remover
     */
    static removeElement(element) {
        element.classList.remove('show');
        setTimeout(() => {
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
        }, 300);
    }

    /**
     * Limpa todas as notificações
     */
    static clear() {
        this.notifications.forEach(notification => {
            this.removeElement(notification.element);
        });
        this.notifications = [];
    }
}

// Exportar classes para uso global
window.ProtocolSearch = ProtocolSearch;
window.NotificationManager = NotificationManager;

// Log de inicialização
if (CONFIG.DEBUG) {
    console.log('🔍 Sistema de busca de protocolos carregado');
    console.log('📢 Gerenciador de notificações carregado');
}