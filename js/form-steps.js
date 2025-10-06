/**
 * Gerenciador de Steps do Formulário
 * Controla navegação entre etapas e validação por step
 */

class FormStepManager {
    constructor(form, validator) {
        this.form = form;
        this.validator = validator;
        this.currentStep = 1;
        this.totalSteps = CONFIG.FORM.maxSteps;
        this.stepHistory = [1];
        
        this.init();
    }

    /**
     * Inicializa o gerenciador de steps
     */
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.updateStepDisplay();
        this.updateNavigation();
        
        if (CONFIG.DEBUG) {
            console.log('📋 Gerenciador de steps inicializado');
        }
    }

    /**
     * Configura elementos do DOM
     */
    setupElements() {
        this.stepElements = this.form.querySelectorAll('.form-step');
        this.progressSteps = document.querySelectorAll('.progress-step');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.submitBtn = document.getElementById('submitBtn');
        this.reviewSection = document.getElementById('reviewSection');
    }

    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Botão anterior
        this.prevBtn.addEventListener('click', () => {
            this.goToPreviousStep();
        });

        // Botão próximo
        this.nextBtn.addEventListener('click', () => {
            this.goToNextStep();
        });

        // Clicks nos indicadores de progresso
        this.progressSteps.forEach((step, index) => {
            step.addEventListener('click', () => {
                const stepNumber = index + 1;
                if (this.canNavigateToStep(stepNumber)) {
                    this.goToStep(stepNumber);
                }
            });
        });

        // Teclado - Enter e setas
        document.addEventListener('keydown', (e) => {
            if (e.target.closest('.protocolo-form')) {
                this.handleKeyNavigation(e);
            }
        });
    }

    /**
     * Vai para o próximo step
     */
    async goToNextStep() {
        // Validar step atual
        if (!await this.validateCurrentStep()) {
            return;
        }

        // Salvar dados do step (auto-save)
        if (CONFIG.FORM.autoSave) {
            this.saveStepData();
        }

        if (this.currentStep < this.totalSteps) {
            const nextStep = this.currentStep + 1;
            
            // Preparar step específico se necessário
            await this.prepareStep(nextStep);
            
            this.goToStep(nextStep);
        }
    }

    /**
     * Vai para o step anterior
     */
    goToPreviousStep() {
        if (this.currentStep > 1) {
            // Usar histórico se disponível
            if (this.stepHistory.length > 1) {
                this.stepHistory.pop(); // Remove step atual
                const previousStep = this.stepHistory[this.stepHistory.length - 1];
                this.goToStep(previousStep, false);
            } else {
                this.goToStep(this.currentStep - 1, false);
            }
        }
    }

    /**
     * Vai para um step específico
     * @param {number} stepNumber - Número do step
     * @param {boolean} addToHistory - Se deve adicionar ao histórico
     */
    async goToStep(stepNumber, addToHistory = true) {
        if (stepNumber < 1 || stepNumber > this.totalSteps) {
            return;
        }

        // Adicionar ao histórico
        if (addToHistory && !this.stepHistory.includes(stepNumber)) {
            this.stepHistory.push(stepNumber);
        }

        // Animar transição
        await this.animateStepTransition(this.currentStep, stepNumber);
        
        this.currentStep = stepNumber;
        this.updateStepDisplay();
        this.updateNavigation();
        this.updateProgressBar();
        
        // Focar primeiro campo do step
        this.focusFirstField();
        
        // Scroll para o topo
        DOMUtils.scrollTo('.protocolo-container');
    }

    /**
     * Anima transição entre steps
     * @param {number} fromStep - Step de origem
     * @param {number} toStep - Step de destino
     */
    async animateStepTransition(fromStep, toStep) {
        const fromElement = this.form.querySelector(`[data-step="${fromStep}"]`);
        const toElement = this.form.querySelector(`[data-step="${toStep}"]`);
        
        if (!fromElement || !toElement) return;

        // Determinar direção da animação
        const direction = toStep > fromStep ? 'left' : 'right';
        
        // Animar saída do step atual
        fromElement.style.transform = direction === 'left' ? 'translateX(-100%)' : 'translateX(100%)';
        fromElement.style.opacity = '0';
        
        // Preparar entrada do novo step
        toElement.style.display = 'block';
        toElement.style.transform = direction === 'left' ? 'translateX(100%)' : 'translateX(-100%)';
        toElement.style.opacity = '0';
        
        await Utils.sleep(150);
        
        // Esconder step anterior
        fromElement.classList.remove('active');
        fromElement.style.display = 'none';
        fromElement.style.transform = '';
        fromElement.style.opacity = '';
        
        // Animar entrada do novo step
        toElement.classList.add('active');
        toElement.style.transform = 'translateX(0)';
        toElement.style.opacity = '1';
        
        await Utils.sleep(300);
        
        // Limpar estilos inline
        toElement.style.transform = '';
        toElement.style.opacity = '';
    }

    /**
     * Atualiza exibição dos steps
     */
    updateStepDisplay() {
        this.stepElements.forEach((step, index) => {
            const stepNumber = index + 1;
            
            if (stepNumber === this.currentStep) {
                step.classList.add('active');
                step.style.display = 'block';
            } else {
                step.classList.remove('active');
                step.style.display = 'none';
            }
        });
    }

    /**
     * Atualiza navegação (botões)
     */
    updateNavigation() {
        // Botão anterior
        this.prevBtn.style.display = this.currentStep > 1 ? 'inline-flex' : 'none';
        
        // Botão próximo / enviar
        if (this.currentStep === this.totalSteps) {
            this.nextBtn.style.display = 'none';
            this.submitBtn.style.display = 'inline-flex';
        } else {
            this.nextBtn.style.display = 'inline-flex';
            this.submitBtn.style.display = 'none';
        }

        // Atualizar textos dos botões baseado no step
        this.updateButtonTexts();
    }

    /**
     * Atualiza textos dos botões baseado no contexto
     */
    updateButtonTexts() {
        const stepTexts = {
            1: { next: 'Continuar', prev: '' },
            2: { next: 'Próximo', prev: 'Voltar' },
            3: { next: 'Revisar', prev: 'Voltar' },
            4: { next: '', prev: 'Voltar', submit: 'Enviar Protocolo' }
        };

        const texts = stepTexts[this.currentStep] || {};
        
        if (texts.next) this.nextBtn.innerHTML = `${texts.next} <i class="ri-arrow-right-line"></i>`;
        if (texts.prev) this.prevBtn.innerHTML = `<i class="ri-arrow-left-line"></i> ${texts.prev}`;
        if (texts.submit) this.submitBtn.innerHTML = `<i class="ri-send-plane-line"></i> ${texts.submit}`;
    }

    /**
     * Atualiza barra de progresso
     */
    updateProgressBar() {
        this.progressSteps.forEach((step, index) => {
            const stepNumber = index + 1;
            
            step.classList.remove('active', 'completed');
            
            if (stepNumber === this.currentStep) {
                step.classList.add('active');
            } else if (stepNumber < this.currentStep || this.stepHistory.includes(stepNumber)) {
                step.classList.add('completed');
            }
        });
    }

    /**
     * Valida step atual
     * @returns {Promise<boolean>} Se o step é válido
     */
    async validateCurrentStep() {
        const isValid = this.validator.validateStep(this.currentStep);
        
        if (!isValid) {
            // Scroll para primeiro campo com erro
            const firstError = this.form.querySelector('.form-step.active .error');
            if (firstError) {
                DOMUtils.scrollTo(firstError, { block: 'center' });
                firstError.focus();
            }
        }
        
        return isValid;
    }

    /**
     * Verifica se pode navegar para um step
     * @param {number} stepNumber - Número do step
     * @returns {boolean} Se pode navegar
     */
    canNavigateToStep(stepNumber) {
        // Sempre pode voltar para steps anteriores
        if (stepNumber < this.currentStep) {
            return true;
        }
        
        // Para avançar, deve validar steps intermediários
        if (stepNumber > this.currentStep) {
            // Por ora, permitir apenas próximo step
            return stepNumber === this.currentStep + 1;
        }
        
        return stepNumber === this.currentStep;
    }

    /**
     * Prepara step específico antes de exibir
     * @param {number} stepNumber - Número do step
     */
    async prepareStep(stepNumber) {
        switch (stepNumber) {
            case 2:
                this.prepareDataStep();
                break;
            case 3:
                this.prepareFilesStep();
                break;
            case 4:
                await this.prepareReviewStep();
                break;
        }
    }

    /**
     * Prepara step de dados (2)
     */
    prepareDataStep() {
        // Configurar campos baseado no tipo de movimento
        const tipoMovimento = this.form.querySelector('input[name="tipoMovimento"]:checked');
        if (tipoMovimento) {
            this.setupMovementFields(tipoMovimento.value);
        }

        // Configurar auto-complete para órgãos
        this.setupOrganAutoComplete();
    }

    /**
     * Configura campos baseado no tipo de movimento
     * @param {string} tipoMovimento - Tipo de movimento selecionado
     */
    setupMovementFields(tipoMovimento) {
        const orgaoOrigem = this.form.querySelector('#orgaoOrigem');
        const orgaoDestino = this.form.querySelector('#orgaoDestino');
        
        if (tipoMovimento === 'entrada') {
            orgaoDestino.value = CONFIG.GABINETE.nome;
            orgaoDestino.disabled = true;
            orgaoOrigem.disabled = false;
            orgaoOrigem.placeholder = 'Digite o órgão de origem';
            
            // Focar campo de origem
            setTimeout(() => orgaoOrigem.focus(), 100);
            
        } else if (tipoMovimento === 'saida') {
            orgaoOrigem.value = CONFIG.GABINETE.nome;
            orgaoOrigem.disabled = true;
            orgaoDestino.disabled = false;
            orgaoDestino.placeholder = 'Digite o órgão de destino';
            
            // Focar campo de destino
            setTimeout(() => orgaoDestino.focus(), 100);
        }
    }

    /**
     * Configura auto-complete para órgãos
     */
    setupOrganAutoComplete() {
        // Esta função pode ser expandida para implementar auto-complete
        // Por ora, apenas carrega órgãos recentes do localStorage
        const recentOrgans = StorageUtils.load(STORAGE_KEYS.RECENT_ORGANS, []);
        
        if (recentOrgans.length > 0) {
            // Adicionar órgãos recentes ao datalist
            const datalist = this.form.querySelector('#orgaos-list');
            if (datalist) {
                recentOrgans.forEach(organ => {
                    if (!datalist.querySelector(`option[value="${organ}"]`)) {
                        const option = document.createElement('option');
                        option.value = organ;
                        datalist.appendChild(option);
                    }
                });
            }
        }
    }

    /**
     * Prepara step de arquivos (3)
     */
    prepareFilesStep() {
        // Atualizar estatísticas de arquivos se fileHandler estiver disponível
        if (window.fileHandler) {
            const stats = window.fileHandler.getStats();
            this.updateFileStats(stats);
        }
    }

    /**
     * Atualiza estatísticas de arquivos
     * @param {Object} stats - Estatísticas dos arquivos
     */
    updateFileStats(stats) {
        // Esta função pode exibir estatísticas dos arquivos
        // Por ora, apenas log para debug
        if (CONFIG.DEBUG && stats.totalFiles > 0) {
            console.log('📊 Estatísticas de arquivos:', stats);
        }
    }

    /**
     * Prepara step de revisão (4)
     */
    async prepareReviewStep() {
        const formData = FormUtils.getFormData(this.form);
        const reviewHTML = this.generateReviewHTML(formData);
        this.reviewSection.innerHTML = reviewHTML;
        
        // Aguardar um pouco para renderização
        await Utils.sleep(100);
        
        // Adicionar listeners para edição rápida
        this.setupQuickEdit();
    }

    /**
     * Gera HTML para revisão dos dados
     * @param {Object} formData - Dados do formulário
     * @returns {string} HTML da revisão
     */
    generateReviewHTML(formData) {
        const sections = [
            {
                title: 'Tipo de Protocolo',
                icon: 'ri-file-list-line',
                items: this.getMovementReviewItems(formData)
            },
            {
                title: 'Dados do Documento',
                icon: 'ri-file-text-line',
                items: this.getDocumentReviewItems(formData)
            },
            {
                title: 'Órgãos Envolvidos',
                icon: 'ri-building-line',
                items: this.getOrgansReviewItems(formData)
            }
        ];

        // Adicionar seção de providências se necessário
        if (formData.precisaProvidencias) {
            sections.push({
                title: 'Providências',
                icon: 'ri-task-line',
                items: this.getProvidenciasReviewItems(formData)
            });
        }

        // Adicionar seção de arquivos se houver
        if (window.fileHandler && window.fileHandler.getStats().totalFiles > 0) {
            sections.push({
                title: 'Arquivos Anexados',
                icon: 'ri-attachment-line',
                items: this.getFilesReviewItems()
            });
        }

        return sections.map(section => `
            <div class="review-group">
                <h3><i class="${section.icon}"></i> ${section.title}</h3>
                ${section.items.map(item => `
                    <div class="review-item">
                        <div class="review-label">${item.label}</div>
                        <div class="review-value ${item.value ? '' : 'empty'}">${item.value || 'Não informado'}</div>
                    </div>
                `).join('')}
            </div>
        `).join('');
    }

    /**
     * Obtém itens de revisão para movimento
     * @param {Object} formData - Dados do formulário
     * @returns {Array} Itens de revisão
     */
    getMovementReviewItems(formData) {
        return [
            {
                label: 'Tipo de Movimento',
                value: formData.tipoMovimento ? 
                    (formData.tipoMovimento === 'entrada' ? 'Entrada' : 'Saída') : ''
            },
            {
                label: 'Tipo de Documento',
                value: DOCUMENT_TYPES[formData.tipoDocumento]?.label || formData.tipoDocumento
            },
            {
                label: 'Número do Documento',
                value: formData.numeroDocumento || 'Será gerado automaticamente'
            }
        ];
    }

    /**
     * Obtém itens de revisão para documento
     * @param {Object} formData - Dados do formulário
     * @returns {Array} Itens de revisão
     */
    getDocumentReviewItems(formData) {
        const items = [
            {
                label: 'Assunto',
                value: formData.assunto
            },
            {
                label: 'Responsável',
                value: formData.responsavel
            }
        ];

        if (formData.provocadoProtocolo) {
            items.push({
                label: 'Protocolo de Origem',
                value: formData.protocoloOrigem
            });
        }

        if (formData.observacoes) {
            items.push({
                label: 'Observações',
                value: formData.observacoes
            });
        }

        return items;
    }

    /**
     * Obtém itens de revisão para órgãos
     * @param {Object} formData - Dados do formulário
     * @returns {Array} Itens de revisão
     */
    getOrgansReviewItems(formData) {
        return [
            {
                label: 'Órgão de Origem',
                value: formData.orgaoOrigem
            },
            {
                label: 'Órgão de Destino',
                value: formData.orgaoDestino
            }
        ];
    }

    /**
     * Obtém itens de revisão para providências
     * @param {Object} formData - Dados do formulário
     * @returns {Array} Itens de revisão
     */
    getProvidenciasReviewItems(formData) {
        const items = [
            {
                label: 'Despacho',
                value: formData.despacho
            },
            {
                label: 'Responsável',
                value: RESPONSIBLE_SECTORS[formData.responsavelProvidencias]?.label || formData.responsavelProvidencias
            },
            {
                label: 'Prazo',
                value: formData.prazoProvidencias ? Utils.formatDate(formData.prazoProvidencias) : ''
            },
            {
                label: 'Urgência',
                value: URGENCY_LEVELS[formData.urgencia]?.label || formData.urgencia
            }
        ];

        return items;
    }

    /**
     * Obtém itens de revisão para arquivos
     * @returns {Array} Itens de revisão
     */
    getFilesReviewItems() {
        const stats = window.fileHandler.getStats();
        const files = window.fileHandler.getFilesMetadata();
        
        return [
            {
                label: 'Total de Arquivos',
                value: `${stats.totalFiles} arquivo(s)`
            },
            {
                label: 'Tamanho Total',
                value: stats.totalSizeFormatted
            },
            {
                label: 'Arquivos',
                value: files.map(file => `${file.name} (${Utils.formatFileSize(file.size)})`).join(', ')
            }
        ];
    }

    /**
     * Configura edição rápida na revisão
     */
    setupQuickEdit() {
        const reviewItems = this.reviewSection.querySelectorAll('.review-item');
        
        reviewItems.forEach(item => {
            item.addEventListener('click', () => {
                // Esta função pode ser expandida para permitir edição rápida
                // Por ora, apenas mostra tooltip
                item.title = 'Clique em "Voltar" para editar este campo';
            });
        });
    }

    /**
     * Foca primeiro campo do step atual
     */
    focusFirstField() {
        const currentStepElement = this.form.querySelector(`[data-step="${this.currentStep}"]`);
        if (currentStepElement) {
            const firstInput = currentStepElement.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 300);
            }
        }
    }

    /**
     * Gerencia navegação por teclado
     * @param {KeyboardEvent} e - Evento de teclado
     */
    handleKeyNavigation(e) {
        // Enter no último campo do step avança
        if (e.key === 'Enter' && !e.shiftKey) {
            const activeElement = document.activeElement;
            const isLastField = this.isLastFieldInStep(activeElement);
            
            if (isLastField && this.currentStep < this.totalSteps) {
                e.preventDefault();
                this.goToNextStep();
            }
        }
        
        // Ctrl + Arrow para navegação entre steps
        if (e.ctrlKey) {
            if (e.key === 'ArrowRight' && this.currentStep < this.totalSteps) {
                e.preventDefault();
                this.goToNextStep();
            } else if (e.key === 'ArrowLeft' && this.currentStep > 1) {
                e.preventDefault();
                this.goToPreviousStep();
            }
        }
    }

    /**
     * Verifica se é o último campo do step
     * @param {Element} element - Elemento para verificar
     * @returns {boolean} Se é o último campo
     */
    isLastFieldInStep(element) {
        const currentStepElement = this.form.querySelector(`[data-step="${this.currentStep}"]`);
        if (!currentStepElement) return false;
        
        const fields = currentStepElement.querySelectorAll('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');
        const lastField = fields[fields.length - 1];
        
        return element === lastField;
    }

    /**
     * Salva dados do step atual
     */
    saveStepData() {
        const formData = FormUtils.getFormData(this.form);
        StorageUtils.save(STORAGE_KEYS.FORM_DATA, {
            ...formData,
            currentStep: this.currentStep,
            savedAt: new Date().toISOString()
        });
        
        if (CONFIG.DEBUG) {
            console.log('💾 Dados do formulário salvos automaticamente');
        }
    }

    /**
     * Carrega dados salvos do formulário
     */
    loadSavedData() {
        const savedData = StorageUtils.load(STORAGE_KEYS.FORM_DATA);
        
        if (savedData && savedData.currentStep) {
            FormUtils.setFormData(this.form, savedData);
            this.goToStep(savedData.currentStep);
            
            NotificationManager.show(
                'Dados do formulário restaurados',
                'info',
                3000
            );
        }
    }

    /**
     * Limpa dados salvos
     */
    clearSavedData() {
        StorageUtils.remove(STORAGE_KEYS.FORM_DATA);
    }

    /**
     * Obtém progresso atual em porcentagem
     * @returns {number} Progresso (0-100)
     */
    getProgress() {
        return Math.round((this.currentStep / this.totalSteps) * 100);
    }

    /**
     * Verifica se formulário está completo
     * @returns {boolean} Se está completo
     */
    isComplete() {
        return this.currentStep === this.totalSteps;
    }
}

// Exportar classe para uso global
window.FormStepManager = FormStepManager;

// Log de inicialização
if (CONFIG.DEBUG) {
    console.log('📋 Gerenciador de steps carregado');
}