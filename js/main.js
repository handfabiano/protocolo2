/**
 * Sistema Principal - Protocolo Municipal
 * Arquivo principal que coordena todos os módulos
 */

class MunicipalProtocolSystem {
    constructor() {
        this.form = null;
        this.validator = null;
        this.stepManager = null;
        this.fileHandler = null;
        this.protocolSearch = null;
        this.isInitialized = false;
        
        this.init();
    }

    /**
     * Inicializa o sistema completo
     */
    async init() {
        try {
            console.log('🚀 Iniciando Sistema de Protocolo Municipal...');
            
            // Aguardar DOM estar pronto
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // Inicializar módulos em ordem
            await this.initializeModules();
            
            // Configurar sistema
            this.setupSystem();
            
            // Marcar como inicializado
            this.isInitialized = true;
            
            console.log('✅ Sistema inicializado com sucesso!');
            
            // Notificar usuário se em modo debug
            if (CONFIG.DEBUG) {
                setTimeout(() => {
                    NotificationManager.show(
                        'Sistema carregado com sucesso!',
                        'success',
                        2000
                    );
                }, 500);
            }

        } catch (error) {
            console.error('❌ Erro ao inicializar sistema:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Inicializa todos os módulos do sistema
     */
    async initializeModules() {
        // 1. Configurar elementos básicos
        this.form = document.getElementById('protocoloForm');
        if (!this.form) {
            throw new Error('Formulário principal não encontrado');
        }

        // 2. Inicializar sistema de notificações
        NotificationManager.init();

        // 3. Inicializar validador
        this.validator = new FormValidator(this.form);

        // 4. Inicializar gerenciador de steps
        this.stepManager = new FormStepManager(this.form, this.validator);

        // 5. Inicializar gerenciador de arquivos
        this.fileHandler = new FileHandler();

        // 6. Inicializar sistema de busca
        this.protocolSearch = new ProtocolSearch();

        // 7. Tornar disponível globalmente
        window.validator = this.validator;
        window.stepManager = this.stepManager;
        window.fileHandler = this.fileHandler;
        window.protocolSearch = this.protocolSearch;

        console.log('📦 Módulos inicializados');
    }

    /**
     * Configura o sistema completo
     */
    setupSystem() {
        // Configurar envio do formulário
        this.setupFormSubmission();
        
        // Configurar auto-save se habilitado
        if (CONFIG.FORM.autoSave) {
            this.setupAutoSave();
        }

        // Configurar atalhos de teclado
        this.setupKeyboardShortcuts();

        // Configurar detecção de mudanças não salvas
        this.setupUnsavedChangesDetection();

        // Carregar dados salvos se existirem
        this.loadSavedData();

        // Configurar eventos do sistema
        this.setupSystemEvents();

        console.log('⚙️ Sistema configurado');
    }

    /**
     * Configura envio do formulário
     */
    setupFormSubmission() {
        this.form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleFormSubmission();
        });
    }

    /**
     * Gerencia envio do formulário
     */
    async handleFormSubmission() {
        try {
            // Mostrar loading
            this.showLoadingOverlay();

            // Validar formulário completo
            const validation = this.validator.validateForm();
            if (!validation.valid) {
                this.hideLoadingOverlay();
                NotificationManager.show(
                    'Corrija os erros antes de enviar o protocolo',
                    'error'
                );
                
                // Mostrar resumo dos erros
                this.showValidationErrors(validation.errors);
                return;
            }

            // Aguardar uploads se houver
            if (this.fileHandler.hasActiveUploads()) {
                NotificationManager.show('Aguardando conclusão dos uploads...', 'info');
                await this.fileHandler.waitForUploads();
            }

            // Preparar dados para envio
            const protocolData = this.prepareSubmissionData();

            // Simular envio (substituir por chamada real da API)
            const result = await this.submitProtocol(protocolData);

            // Processar resultado
            await this.handleSubmissionResult(result);

        } catch (error) {
            console.error('Erro no envio:', error);
            this.hideLoadingOverlay();
            NotificationManager.show(
                'Erro ao enviar protocolo. Tente novamente.',
                'error'
            );
        }
    }

    /**
     * Prepara dados para envio
     * @returns {Object} Dados completos do protocolo
     */
    prepareSubmissionData() {
        const formData = FormUtils.getFormData(this.form);
        const filesData = this.fileHandler.getFilesMetadata();
        const protocolNumber = Utils.generateProtocolNumber();

        return {
            // Dados básicos
            numero: protocolNumber,
            tipoMovimento: formData.tipoMovimento,
            tipoDocumento: formData.tipoDocumento,
            numeroDocumento: formData.numeroDocumento || protocolNumber,
            assunto: formData.assunto,
            
            // Órgãos
            orgaoOrigem: formData.orgaoOrigem,
            orgaoDestino: formData.orgaoDestino,
            responsavel: formData.responsavel,
            
            // Protocolo relacionado
            protocoloRelacionado: formData.provocadoProtocolo ? {
                numero: formData.protocoloOrigem,
                detalhes: this.protocolSearch.getFoundProtocol()
            } : null,
            
            // Providências
            providencias: formData.precisaProvidencias ? {
                despacho: formData.despacho,
                responsavel: formData.responsavelProvidencias,
                prazo: formData.prazoProvidencias,
                urgencia: formData.urgencia || 'normal'
            } : null,
            
            // Arquivos
            arquivos: filesData,
            
            // Observações
            observacoes: formData.observacoes,
            
            // Metadados
            criadoEm: new Date().toISOString(),
            criadoPor: CONFIG.GABINETE.vereador,
            versao: CONFIG.VERSION,
            
            // Dados de auditoria
            sistemaOrigem: 'protocolo-municipal-web',
            ipOrigem: 'localhost', // Em produção, capturar IP real
            userAgent: navigator.userAgent
        };
    }

    /**
     * Simula envio do protocolo (substituir por API real)
     * @param {Object} protocolData - Dados do protocolo
     * @returns {Promise<Object>} Resultado do envio
     */
    async submitProtocol(protocolData) {
        // Simular delay de rede
        await Utils.sleep(2000 + Math.random() * 2000);

        // Simular possível erro (5% de chance)
        if (Math.random() < 0.05) {
            throw new Error('Erro de conexão com servidor');
        }

        // Salvar órgãos usados para auto-complete futuro
        this.saveRecentOrgans(protocolData);

        // Simular resposta de sucesso
        return {
            success: true,
            protocol: {
                ...protocolData,
                status: 'registrado',
                hash: this.generateProtocolHash(protocolData),
                url: `${window.location.origin}/protocolo/${protocolData.numero}`
            },
            message: 'Protocolo registrado com sucesso!'
        };
    }

    /**
     * Salva órgãos recentes para auto-complete
     * @param {Object} protocolData - Dados do protocolo
     */
    saveRecentOrgans(protocolData) {
        const recentOrgans = StorageUtils.load(STORAGE_KEYS.RECENT_ORGANS, []);
        
        [protocolData.orgaoOrigem, protocolData.orgaoDestino].forEach(organ => {
            if (organ && organ !== CONFIG.GABINETE.nome) {
                // Remover se já existe
                const index = recentOrgans.indexOf(organ);
                if (index > -1) {
                    recentOrgans.splice(index, 1);
                }
                
                // Adicionar no início
                recentOrgans.unshift(organ);
                
                // Manter apenas 10 mais recentes
                if (recentOrgans.length > 10) {
                    recentOrgans.pop();
                }
            }
        });
        
        StorageUtils.save(STORAGE_KEYS.RECENT_ORGANS, recentOrgans);
    }

    /**
     * Gera hash do protocolo para verificação
     * @param {Object} protocolData - Dados do protocolo
     * @returns {string} Hash do protocolo
     */
    generateProtocolHash(protocolData) {
        const dataString = JSON.stringify({
            numero: protocolData.numero,
            assunto: protocolData.assunto,
            criadoEm: protocolData.criadoEm
        });
        
        // Simular hash (em produção, usar crypto apropriado)
        return btoa(dataString).substring(0, 16);
    }

    /**
     * Processa resultado do envio
     * @param {Object} result - Resultado do envio
     */
    async handleSubmissionResult(result) {
        this.hideLoadingOverlay();

        if (result.success) {
            // Mostrar sucesso
            NotificationManager.show(
                `Protocolo ${result.protocol.numero} criado com sucesso!`,
                'success',
                5000
            );

            // Mostrar detalhes do protocolo criado
            await this.showSuccessModal(result.protocol);

            // Limpar formulário e dados salvos
            this.resetForm();

        } else {
            NotificationManager.show(
                result.message || 'Erro ao criar protocolo',
                'error'
            );
        }
    }

    /**
     * Mostra modal de sucesso
     * @param {Object} protocol - Dados do protocolo criado
     */
    async showSuccessModal(protocol) {
        // Por ora, usar alert simples (pode ser expandido para modal customizado)
        const message = `
Protocolo criado com sucesso!

Número: ${protocol.numero}
Assunto: ${protocol.assunto}
Status: ${protocol.status.toUpperCase()}
Hash: ${protocol.hash}

O protocolo foi registrado no sistema.
        `.trim();

        alert(message);

        // Opção de copiar número do protocolo
        if (confirm('Deseja copiar o número do protocolo?')) {
            await Utils.copyToClipboard(protocol.numero);
            NotificationManager.show('Número do protocolo copiado!', 'info');
        }
    }

    /**
     * Reseta o formulário completamente
     */
    resetForm() {
        // Limpar formulário
        FormUtils.clearForm(this.form);
        
        // Resetar validação
        this.validator.clearAllErrors();
        
        // Voltar para primeiro step
        this.stepManager.goToStep(1);
        
        // Limpar arquivos
        this.fileHandler.clearFiles();
        
        // Limpar busca de protocolo
        this.protocolSearch.clearSearch();
        
        // Remover dados salvos
        this.stepManager.clearSavedData();
        
        // Reset campos dinâmicos
        this.resetDynamicFields();
        
        console.log('🔄 Formulário resetado');
    }

    /**
     * Reseta campos dinâmicos
     */
    resetDynamicFields() {
        // Habilitar campos de órgão
        const orgaoOrigem = this.form.querySelector('#orgaoOrigem');
        const orgaoDestino = this.form.querySelector('#orgaoDestino');
        
        if (orgaoOrigem) {
            orgaoOrigem.disabled = false;
            orgaoOrigem.value = '';
        }
        
        if (orgaoDestino) {
            orgaoDestino.disabled = false;
            orgaoDestino.value = '';
        }

        // Esconder campos dependentes
        const dependentGroups = this.form.querySelectorAll('.dependent-fields');
        dependentGroups.forEach(group => {
            group.classList.remove('active');
        });

        // Desmarcar checkboxes
        const checkboxes = this.form.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
            const parentCard = checkbox.closest('.checkbox-card');
            if (parentCard) {
                parentCard.classList.remove('checked');
            }
        });
    }

    /**
     * Mostra overlay de loading
     */
    showLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('show');
        }
    }

    /**
     * Esconde overlay de loading
     */
    hideLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
    }

    /**
     * Mostra erros de validação
     * @param {Array} errors - Lista de erros
     */
    showValidationErrors(errors) {
        if (errors.length > 0) {
            const errorList = errors.slice(0, 3).join('\n• ');
            const message = `Erros encontrados:\n• ${errorList}`;
            
            if (errors.length > 3) {
                message += `\n... e mais ${errors.length - 3} erro(s)`;
            }
            
            alert(message);
        }
    }

    /**
     * Configura auto-save
     */
    setupAutoSave() {
        // Auto-save a cada 30 segundos
        setInterval(() => {
            if (this.hasFormData()) {
                this.stepManager.saveStepData();
            }
        }, 30000);

        // Auto-save ao sair de campos importantes
        const importantFields = this.form.querySelectorAll('#assunto, #despacho, #observacoes');
        importantFields.forEach(field => {
            field.addEventListener('blur', Utils.debounce(() => {
                this.stepManager.saveStepData();
            }, 2000));
        });
    }

    /**
     * Verifica se há dados no formulário
     * @returns {boolean} Se há dados
     */
    hasFormData() {
        const requiredFields = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        
        for (let field of requiredFields) {
            if (field.value.trim()) {
                return true;
            }
        }
        
        return this.fileHandler.getStats().totalFiles > 0;
    }

    /**
     * Configura atalhos de teclado
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl + S para salvar
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.stepManager.saveStepData();
                NotificationManager.show('Dados salvos', 'info', 1000);
            }
            
            // Ctrl + Enter para enviar (se no último step)
            if (e.ctrlKey && e.key === 'Enter') {
                if (this.stepManager.isComplete()) {
                    e.preventDefault();
                    this.handleFormSubmission();
                }
            }
            
            // Escape para limpar notificações
            if (e.key === 'Escape') {
                NotificationManager.clear();
            }
        });
    }

    /**
     * Configura detecção de mudanças não salvas
     */
    setupUnsavedChangesDetection() {
        window.addEventListener('beforeunload', (e) => {
            if (this.validator.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = MESSAGES.WARNING.UNSAVED_CHANGES;
                return e.returnValue;
            }
        });
    }

    /**
     * Carrega dados salvos
     */
    loadSavedData() {
        // Carregar dados do formulário se existirem
        const savedData = StorageUtils.load(STORAGE_KEYS.FORM_DATA);
        
        if (savedData && Object.keys(savedData).length > 0) {
            const loadSaved = confirm('Foram encontrados dados não enviados. Deseja restaurá-los?');
            
            if (loadSaved) {
                this.stepManager.loadSavedData();
            } else {
                StorageUtils.remove(STORAGE_KEYS.FORM_DATA);
            }
        }
    }

    /**
     * Configura eventos do sistema
     */
    setupSystemEvents() {
        // Log de atividade se em modo debug
        if (CONFIG.DEBUG) {
            this.setupDebugLogging();
        }

        // Detectar mudanças de rede
        window.addEventListener('online', () => {
            NotificationManager.show('Conexão restaurada', 'success', 2000);
        });

        window.addEventListener('offline', () => {
            NotificationManager.show('Sem conexão com internet', 'warning', 5000);
        });

        // Detectar erros JavaScript
        window.addEventListener('error', (e) => {
            console.error('Erro JavaScript:', e.error);
            
            if (CONFIG.DEBUG) {
                NotificationManager.show('Erro interno detectado', 'error');
            }
        });
    }

    /**
     * Configura logging de debug
     */
    setupDebugLogging() {
        // Log de mudanças em campos importantes
        const importantFields = this.form.querySelectorAll('#assunto, #orgaoOrigem, #orgaoDestino');
        
        importantFields.forEach(field => {
            field.addEventListener('change', () => {
                console.log(`📝 Campo alterado: ${field.id} = "${field.value}"`);
            });
        });

        // Log de mudanças de step
        const originalGoToStep = this.stepManager.goToStep.bind(this.stepManager);
        this.stepManager.goToStep = (stepNumber, addToHistory = true) => {
            console.log(`📋 Navegando para step ${stepNumber}`);
            return originalGoToStep(stepNumber, addToHistory);
        };
    }

    /**
     * Gerencia erro de inicialização
     * @param {Error} error - Erro ocorrido
     */
    handleInitializationError(error) {
        // Mostrar erro na tela
        const errorMessage = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #fee2e2;
                border: 2px solid #ef4444;
                border-radius: 8px;
                padding: 20px;
                max-width: 400px;
                text-align: center;
                z-index: 9999;
                font-family: system-ui, sans-serif;
            ">
                <h3 style="color: #dc2626; margin-bottom: 10px;">
                    ⚠️ Erro de Inicialização
                </h3>
                <p style="color: #991b1b; margin-bottom: 15px;">
                    O sistema não pôde ser carregado completamente.
                </p>
                <button onclick="location.reload()" style="
                    background: #ef4444;
                    color: white;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 4px;
                    cursor: pointer;
                ">
                    Recarregar Página
                </button>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', errorMessage);
        
        // Desabilitar formulário se existir
        if (this.form) {
            this.form.style.opacity = '0.5';
            this.form.style.pointerEvents = 'none';
        }
    }

    /**
     * Obtém estatísticas do sistema
     * @returns {Object} Estatísticas
     */
    getSystemStats() {
        return {
            initialized: this.isInitialized,
            currentStep: this.stepManager?.currentStep || 0,
            formValid: this.validator?.isValid || false,
            filesUploaded: this.fileHandler?.getStats().totalFiles || 0,
            protocolsSearched: this.protocolSearch?.getSearchStats().cacheSize || 0,
            version: CONFIG.VERSION,
            uptime: Date.now() - (this.startTime || Date.now())
        };
    }

    /**
     * Método para debug e troubleshooting
     */
    debug() {
        console.group('🔧 Debug do Sistema');
        console.log('Estatísticas:', this.getSystemStats());
        console.log('Configuração:', CONFIG);
        console.log('Formulário:', FormUtils.getFormData(this.form));
        console.log('Arquivos:', this.fileHandler?.getStats());
        console.log('Validação:', this.validator?.getErrorSummary());
        console.groupEnd();
    }
}

// Inicializar sistema quando script carregar
document.addEventListener('DOMContentLoaded', () => {
    // Marcar tempo de início
    window.systemStartTime = Date.now();
    
    // Criar instância global do sistema
    window.municipalProtocolSystem = new MunicipalProtocolSystem();
    
    // Disponibilizar método de debug globalmente
    window.debugSystem = () => window.municipalProtocolSystem.debug();
    
    // Log final
    if (CONFIG.DEBUG) {
        console.log('🎉 Sistema de Protocolo Municipal carregado!');
        console.log('💡 Digite debugSystem() no console para informações de debug');
    }
});

// Exportar sistema principal
window.MunicipalProtocolSystem = MunicipalProtocolSystem;