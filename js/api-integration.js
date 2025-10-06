/**
 * Integração com API Backend
 * Este arquivo demonstra como integrar o sistema com uma API real
 * 
 * IMPORTANTE: Este é um arquivo de exemplo para desenvolvimento futuro
 * O sistema atual funciona com dados mockados
 */

class APIService {
    constructor() {
        this.baseURL = CONFIG.API.baseUrl || '/api/v1';
        this.token = null;
        this.retryAttempts = 3;
        this.timeout = 30000; // 30 segundos
        
        this.init();
    }

    /**
     * Inicializa o serviço de API
     */
    init() {
        // Recuperar token salvo se existir
        this.token = StorageUtils.load('api_token');
        
        // Configurar interceptadores se necessário
        this.setupInterceptors();
        
        if (CONFIG.DEBUG) {
            console.log('🌐 Serviço de API inicializado');
        }
    }

    /**
     * Configura interceptadores para requisições
     */
    setupInterceptors() {
        // Interceptar respostas para tratar erros globalmente
        const originalFetch = window.fetch;
        
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                
                // Tratar erros de autenticação
                if (response.status === 401) {
                    this.handleAuthError();
                }
                
                // Tratar erros de servidor
                if (response.status >= 500) {
                    this.handleServerError(response);
                }
                
                return response;
            } catch (error) {
                this.handleNetworkError(error);
                throw error;
            }
        };
    }

    /**
     * Faz requisição HTTP genérica
     * @param {string} endpoint - Endpoint da API
     * @param {Object} options - Opções da requisição
     * @returns {Promise<Object>} Resposta da API
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...this.getAuthHeaders(),
                ...options.headers
            },
            timeout: this.timeout,
            ...options
        };

        // Implementar retry logic
        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
            try {
                const response = await this.fetchWithTimeout(url, defaultOptions);
                
                if (!response.ok) {
                    throw new APIError(response.status, await response.text());
                }
                
                return await response.json();
                
            } catch (error) {
                if (attempt === this.retryAttempts) {
                    throw error;
                }
                
                // Aguardar antes de tentar novamente
                await Utils.sleep(1000 * attempt);
            }
        }
    }

    /**
     * Fetch com timeout
     * @param {string} url - URL da requisição
     * @param {Object} options - Opções da requisição
     * @returns {Promise<Response>} Response da requisição
     */
    async fetchWithTimeout(url, options) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), options.timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            
            return response;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    /**
     * Obtém headers de autenticação
     * @returns {Object} Headers de autenticação
     */
    getAuthHeaders() {
        if (this.token) {
            return {
                'Authorization': `Bearer ${this.token}`
            };
        }
        return {};
    }

    // ========================================
    // Métodos de Protocolo
    // ========================================

    /**
     * Cria um novo protocolo
     * @param {Object} protocolData - Dados do protocolo
     * @returns {Promise<Object>} Protocolo criado
     */
    async createProtocol(protocolData) {
        // Preparar FormData para upload de arquivos
        const formData = new FormData();
        
        // Adicionar dados JSON
        formData.append('data', JSON.stringify({
            tipoMovimento: protocolData.tipoMovimento,
            tipoDocumento: protocolData.tipoDocumento,
            numeroDocumento: protocolData.numeroDocumento,
            assunto: protocolData.assunto,
            orgaoOrigem: protocolData.orgaoOrigem,
            orgaoDestino: protocolData.orgaoDestino,
            responsavel: protocolData.responsavel,
            protocoloRelacionado: protocolData.protocoloRelacionado,
            providencias: protocolData.providencias,
            observacoes: protocolData.observacoes
        }));
        
        // Adicionar arquivos se houver
        if (protocolData.arquivos && protocolData.arquivos.length > 0) {
            protocolData.arquivos.forEach((arquivo, index) => {
                formData.append(`arquivo_${index}`, arquivo.file);
            });
        }
        
        return await this.request(CONFIG.API.endpoints.protocols, {
            method: 'POST',
            body: formData,
            headers: {
                // Remover Content-Type para FormData
                ...this.getAuthHeaders()
            }
        });
    }

    /**
     * Busca protocolo por número
     * @param {string} numero - Número do protocolo
     * @returns {Promise<Object>} Dados do protocolo
     */
    async searchProtocol(numero) {
        const encodedNumero = encodeURIComponent(numero);
        return await this.request(`${CONFIG.API.endpoints.search}/${encodedNumero}`);
    }

    /**
     * Lista protocolos com filtros
     * @param {Object} filters - Filtros de busca
     * @returns {Promise<Array>} Lista de protocolos
     */
    async listProtocols(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = queryParams ? 
            `${CONFIG.API.endpoints.protocols}?${queryParams}` : 
            CONFIG.API.endpoints.protocols;
            
        return await this.request(endpoint);
    }

    /**
     * Atualiza protocolo existente
     * @param {string} id - ID do protocolo
     * @param {Object} updateData - Dados para atualização
     * @returns {Promise<Object>} Protocolo atualizado
     */
    async updateProtocol(id, updateData) {
        return await this.request(`${CONFIG.API.endpoints.protocols}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    }

    /**
     * Exclui protocolo
     * @param {string} id - ID do protocolo
     * @returns {Promise<Object>} Confirmação da exclusão
     */
    async deleteProtocol(id) {
        return await this.request(`${CONFIG.API.endpoints.protocols}/${id}`, {
            method: 'DELETE'
        });
    }

    // ========================================
    // Métodos de Upload
    // ========================================

    /**
     * Faz upload de arquivo individual
     * @param {File} file - Arquivo para upload
     * @param {Function} onProgress - Callback de progresso
     * @returns {Promise<Object>} Dados do arquivo enviado
     */
    async uploadFile(file, onProgress) {
        const formData = new FormData();
        formData.append('file', file);
        
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            
            // Configurar progresso
            xhr.upload.addEventListener('progress', (event) => {
                if (event.lengthComputable && onProgress) {
                    const progress = (event.loaded / event.total) * 100;
                    onProgress(progress);
                }
            });
            
            // Configurar resposta
            xhr.addEventListener('load', () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    resolve(JSON.parse(xhr.responseText));
                } else {
                    reject(new APIError(xhr.status, xhr.responseText));
                }
            });
            
            // Configurar erro
            xhr.addEventListener('error', () => {
                reject(new Error('Erro de rede durante upload'));
            });
            
            // Enviar requisição
            xhr.open('POST', `${this.baseURL}${CONFIG.API.endpoints.upload}`);
            
            // Adicionar headers de autenticação
            if (this.token) {
                xhr.setRequestHeader('Authorization', `Bearer ${this.token}`);
            }
            
            xhr.send(formData);
        });
    }

    // ========================================
    // Métodos de Autenticação
    // ========================================

    /**
     * Autentica usuário
     * @param {string} username - Nome de usuário
     * @param {string} password - Senha
     * @returns {Promise<Object>} Dados de autenticação
     */
    async authenticate(username, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        if (response.token) {
            this.token = response.token;
            StorageUtils.save('api_token', this.token);
        }
        
        return response;
    }

    /**
     * Faz logout do usuário
     * @returns {Promise<void>}
     */
    async logout() {
        try {
            await this.request('/auth/logout', { method: 'POST' });
        } finally {
            this.token = null;
            StorageUtils.remove('api_token');
        }
    }

    /**
     * Verifica se token ainda é válido
     * @returns {Promise<boolean>} Se token é válido
     */
    async validateToken() {
        try {
            await this.request('/auth/validate');
            return true;
        } catch (error) {
            return false;
        }
    }

    // ========================================
    // Métodos de Órgãos
    // ========================================

    /**
     * Lista órgãos disponíveis
     * @returns {Promise<Array>} Lista de órgãos
     */
    async listOrgans() {
        return await this.request(CONFIG.API.endpoints.organs);
    }

    /**
     * Busca órgãos por termo
     * @param {string} term - Termo de busca
     * @returns {Promise<Array>} Órgãos encontrados
     */
    async searchOrgans(term) {
        const encodedTerm = encodeURIComponent(term);
        return await this.request(`${CONFIG.API.endpoints.organs}/search?q=${encodedTerm}`);
    }

    // ========================================
    // Métodos de Relatórios
    // ========================================

    /**
     * Gera relatório de protocolos
     * @param {Object} params - Parâmetros do relatório
     * @returns {Promise<Blob>} Arquivo do relatório
     */
    async generateReport(params) {
        const response = await fetch(`${this.baseURL}/reports/protocols`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...this.getAuthHeaders()
            },
            body: JSON.stringify(params)
        });
        
        if (!response.ok) {
            throw new APIError(response.status, await response.text());
        }
        
        return await response.blob();
    }

    // ========================================
    // Métodos de Tratamento de Erros
    // ========================================

    /**
     * Trata erro de autenticação
     */
    handleAuthError() {
        this.token = null;
        StorageUtils.remove('api_token');
        
        NotificationManager.show(
            'Sessão expirada. Faça login novamente.',
            'warning'
        );
        
        // Redirecionar para login se necessário
        // window.location.href = '/login';
    }

    /**
     * Trata erro de servidor
     * @param {Response} response - Response da requisição
     */
    handleServerError(response) {
        console.error('Erro do servidor:', response.status);
        
        NotificationManager.show(
            'Erro interno do servidor. Tente novamente em alguns minutos.',
            'error'
        );
    }

    /**
     * Trata erro de rede
     * @param {Error} error - Erro de rede
     */
    handleNetworkError(error) {
        console.error('Erro de rede:', error);
        
        NotificationManager.show(
            'Erro de conexão. Verifique sua internet.',
            'error'
        );
    }
}

/**
 * Classe para erros específicos da API
 */
class APIError extends Error {
    constructor(status, message) {
        super(message);
        this.name = 'APIError';
        this.status = status;
    }
}

// ========================================
// Integração com Sistema Existente
// ========================================

/**
 * Adapta o sistema atual para usar API real
 */
class ProductionAdapter {
    constructor() {
        this.apiService = new APIService();
    }

    /**
     * Substitui método de submit do sistema atual
     * @param {Object} protocolData - Dados do protocolo
     * @returns {Promise<Object>} Resultado do envio
     */
    async submitProtocol(protocolData) {
        try {
            // Validar token antes de enviar
            const isValidToken = await this.apiService.validateToken();
            if (!isValidToken) {
                throw new Error('Token inválido');
            }

            // Enviar protocolo
            const result = await this.apiService.createProtocol(protocolData);
            
            return {
                success: true,
                protocol: result,
                message: 'Protocolo criado com sucesso!'
            };
            
        } catch (error) {
            console.error('Erro ao enviar protocolo:', error);
            
            return {
                success: false,
                message: error.message || 'Erro ao criar protocolo'
            };
        }
    }

    /**
     * Substitui busca de protocolo mockada
     * @param {string} numero - Número do protocolo
     * @returns {Promise<Object|null>} Dados do protocolo
     */
    async searchProtocol(numero) {
        try {
            const result = await this.apiService.searchProtocol(numero);
            return result;
        } catch (error) {
            if (error.status === 404) {
                return null; // Protocolo não encontrado
            }
            throw error;
        }
    }

    /**
     * Upload de arquivo com progresso real
     * @param {File} file - Arquivo para upload
     * @param {Function} onProgress - Callback de progresso
     * @returns {Promise<Object>} Dados do arquivo
     */
    async uploadFile(file, onProgress) {
        return await this.apiService.uploadFile(file, onProgress);
    }
}

// ========================================
// Configuração para Produção
// ========================================

/**
 * Configura sistema para produção
 */
function setupProductionMode() {
    if (CONFIG.API.baseUrl && CONFIG.API.baseUrl !== '/api/v1') {
        console.log('🔄 Configurando modo produção...');
        
        const adapter = new ProductionAdapter();
        
        // Substituir métodos do sistema atual
        if (window.municipalProtocolSystem) {
            const originalSubmit = window.municipalProtocolSystem.submitProtocol;
            window.municipalProtocolSystem.submitProtocol = adapter.submitProtocol.bind(adapter);
        }
        
        if (window.protocolSearch) {
            const originalSearch = window.protocolSearch.searchInMockData;
            window.protocolSearch.searchInMockData = adapter.searchProtocol.bind(adapter);
        }
        
        if (window.fileHandler) {
            const originalUpload = window.fileHandler.simulateUpload;
            window.fileHandler.realUpload = adapter.uploadFile.bind(adapter);
        }
        
        console.log('✅ Modo produção configurado');
    }
}

// ========================================
// Exemplos de Uso
// ========================================

/**
 * Exemplos de como usar a API
 */
const APIExamples = {
    
    // Criar protocolo
    async createSampleProtocol() {
        const apiService = new APIService();
        
        const protocolData = {
            tipoMovimento: 'entrada',
            tipoDocumento: 'oficio',
            assunto: 'Solicitação de informações',
            orgaoOrigem: 'Secretaria de Saúde',
            orgaoDestino: 'Gab. do Ver. Marcelo Nunes',
            observacoes: 'Urgente'
        };
        
        try {
            const result = await apiService.createProtocol(protocolData);
            console.log('Protocolo criado:', result);
        } catch (error) {
            console.error('Erro:', error);
        }
    },

    // Buscar protocolos
    async searchSampleProtocols() {
        const apiService = new APIService();
        
        try {
            const protocols = await apiService.listProtocols({
                tipo: 'entrada',
                status: 'em-andamento',
                limit: 10
            });
            console.log('Protocolos encontrados:', protocols);
        } catch (error) {
            console.error('Erro:', error);
        }
    },

    // Upload de arquivo
    async uploadSampleFile() {
        const apiService = new APIService();
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    const result = await apiService.uploadFile(file, (progress) => {
                        console.log(`Upload: ${progress}%`);
                    });
                    console.log('Arquivo enviado:', result);
                } catch (error) {
                    console.error('Erro:', error);
                }
            }
        };
        
        fileInput.click();
    }
};

// Exportar para uso global
window.APIService = APIService;
window.ProductionAdapter = ProductionAdapter;
window.APIExamples = APIExamples;

// Configurar modo produção automaticamente se configurado
document.addEventListener('DOMContentLoaded', () => {
    setupProductionMode();
});

// Log de inicialização
if (CONFIG.DEBUG) {
    console.log('🌐 Integração de API carregada');
    console.log('💡 Use APIExamples para testar funcionalidades');
}