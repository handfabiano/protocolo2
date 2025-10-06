/**
 * Sistema de Validação do Formulário
 * Gerencia validação em tempo real e validação completa
 */

class FormValidator {
    constructor(form) {
        this.form = form;
        this.errors = new Map();
        this.isValid = false;
        
        this.init();
    }

    /**
     * Inicializa o sistema de validação
     */
    init() {
        this.setupEventListeners();
        this.setupCharCounters();
        
        if (CONFIG.DEBUG) {
            console.log('✅ Sistema de validação inicializado');
        }
    }

    /**
     * Configura os event listeners para validação em tempo real
     */
    setupEventListeners() {
        // Validação em tempo real para campos obrigatórios
        const requiredFields = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        
        requiredFields.forEach(field => {
            // Validar ao sair do campo
            field.addEventListener('blur', (e) => {
                this.validateField(e.target);
            });

            // Remover erro ao digitar (após 1 segundo de pausa)
            field.addEventListener('input', Utils.debounce((e) => {
                if (field.classList.contains('error')) {
                    this.validateField(e.target);
                }
            }, 1000));
        });

        // Validação especial para radio buttons de tipo de movimento
        const tipoMovimentoRadios = this.form.querySelectorAll('input[name="tipoMovimento"]');
        tipoMovimentoRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                this.clearFieldError(radio);
                this.updateMovementCardSelection();
            });
        });

        // Validação para checkboxes que controlam campos dependentes
        const dependentCheckboxes = this.form.querySelectorAll('#provocadoProtocolo, #precisaProvidencias');
        dependentCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.handleDependentFields(checkbox);
            });
        });
    }

    /**
     * Configura contadores de caracteres
     */
    setupCharCounters() {
        const fieldsWithCounters = [
            { field: '#assunto', counter: '#assuntoCounter', max: 150 },
            { field: '#despacho', counter: '#despachoCounter', max: 500 },
            { field: '#observacoes', counter: '#observacoesCounter', max: 300 }
        ];

        fieldsWithCounters.forEach(({ field, counter, max }) => {
            const fieldElement = this.form.querySelector(field);
            const counterElement = this.form.querySelector(counter);
            
            if (fieldElement && counterElement) {
                fieldElement.addEventListener('input', () => {
                    FormUtils.updateCharCounter(fieldElement, counterElement, max);
                });
            }
        });
    }

    /**
     * Valida um campo individual
     * @param {HTMLElement} field - Campo para validar
     * @returns {boolean} Se o campo é válido
     */
    validateField(field) {
        const fieldName = field.name || field.id;
        const rules = this.getValidationRules(fieldName);
        const result = FormUtils.validateField(field, rules);

        if (result.valid) {
            this.clearFieldError(field);
            this.errors.delete(fieldName);
        } else {
            this.showFieldError(field, result.errors[0]);
            this.errors.set(fieldName, result.errors);
        }

        return result.valid;
    }

    /**
     * Obtém as regras de validação para um campo
     * @param {string} fieldName - Nome do campo
     * @returns {Object} Regras de validação
     */
    getValidationRules(fieldName) {
        const baseRules = VALIDATION_RULES[fieldName] || {};
        
        // Regras dinâmicas baseadas no estado do formulário
        if (fieldName === 'protocoloOrigem') {
            const provocadoCheckbox = this.form.querySelector('#provocadoProtocolo');
            baseRules.required = provocadoCheckbox && provocadoCheckbox.checked;
        }

        if (['despacho', 'responsavelProvidencias', 'prazoProvidencias'].includes(fieldName)) {
            const providenciasCheckbox = this.form.querySelector('#precisaProvidencias');
            baseRules.required = providenciasCheckbox && providenciasCheckbox.checked;
        }

        return baseRules;
    }

    /**
     * Mostra erro em um campo
     * @param {HTMLElement} field - Campo com erro
     * @param {string} message - Mensagem de erro
     */
    showFieldError(field, message) {
        field.classList.add('error');
        field.classList.remove('success');
        
        // Encontrar ou criar elemento de erro
        let errorElement = field.nextElementSibling;
        if (!errorElement || !errorElement.classList.contains('error-message')) {
            errorElement = field.parentElement.querySelector('.error-message');
        }
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }

        // Animar o campo se necessário
        if (!field.classList.contains('animated-error')) {
            field.classList.add('animated-error');
            DOMUtils.animate(field, 'shake', 300).then(() => {
                field.classList.remove('animated-error');
            });
        }
    }

    /**
     * Remove erro de um campo
     * @param {HTMLElement} field - Campo para limpar erro
     */
    clearFieldError(field) {
        field.classList.remove('error');
        field.classList.add('success');
        
        // Esconder mensagem de erro
        const errorElement = field.parentElement.querySelector('.error-message');
        if (errorElement) {
            errorElement.style.display = 'none';
        }

        // Remover classe de sucesso após um tempo
        setTimeout(() => {
            field.classList.remove('success');
        }, 2000);
    }

    /**
     * Atualiza seleção visual dos cards de movimento
     */
    updateMovementCardSelection() {
        const cards = this.form.querySelectorAll('.movement-card');
        const selectedRadio = this.form.querySelector('input[name="tipoMovimento"]:checked');
        
        cards.forEach(card => {
            card.classList.remove('selected');
        });
        
        if (selectedRadio) {
            const selectedCard = selectedRadio.closest('.movement-card');
            if (selectedCard) {
                selectedCard.classList.add('selected');
            }
        }
    }

    /**
     * Gerencia campos dependentes
     * @param {HTMLElement} checkbox - Checkbox que controla campos dependentes
     */
    handleDependentFields(checkbox) {
        const isChecked = checkbox.checked;
        
        if (checkbox.id === 'provocadoProtocolo') {
            const dependentGroup = this.form.querySelector('#protocoloOrigemGroup');
            const protocoloOrigem = this.form.querySelector('#protocoloOrigem');
            
            if (isChecked) {
                dependentGroup.classList.add('active');
                protocoloOrigem.setAttribute('required', 'required');
            } else {
                dependentGroup.classList.remove('active');
                protocoloOrigem.removeAttribute('required');
                this.clearFieldError(protocoloOrigem);
                
                // Limpar dados relacionados
                protocoloOrigem.value = '';
                const detalhes = this.form.querySelector('#detalhesProtocolo');
                if (detalhes) {
                    detalhes.classList.remove('show');
                }
            }
        }

        if (checkbox.id === 'precisaProvidencias') {
            const dependentGroup = this.form.querySelector('#camposProvidencias');
            const requiredFields = ['despacho', 'responsavelProvidencias', 'prazoProvidencias'];
            
            if (isChecked) {
                dependentGroup.classList.add('active');
                requiredFields.forEach(fieldId => {
                    const field = this.form.querySelector(`#${fieldId}`);
                    if (field) {
                        field.setAttribute('required', 'required');
                    }
                });
            } else {
                dependentGroup.classList.remove('active');
                requiredFields.forEach(fieldId => {
                    const field = this.form.querySelector(`#${fieldId}`);
                    if (field) {
                        field.removeAttribute('required');
                        this.clearFieldError(field);
                        
                        // Limpar valores
                        if (field.tagName === 'SELECT') {
                            field.selectedIndex = 0;
                        } else {
                            field.value = '';
                        }
                    }
                });
            }
        }

        // Animar transição
        const parentCard = checkbox.closest('.checkbox-card');
        if (parentCard) {
            if (isChecked) {
                parentCard.classList.add('checked');
            } else {
                parentCard.classList.remove('checked');
            }
        }
    }

    /**
     * Valida todo o formulário
     * @returns {Object} Resultado da validação completa
     */
    validateForm() {
        this.errors.clear();
        const formData = FormUtils.getFormData(this.form);
        const errors = [];

        // Validar tipo de movimento
        if (!formData.tipoMovimento) {
            errors.push('Selecione o tipo de movimento');
            const tipoMovimentoRadios = this.form.querySelectorAll('input[name="tipoMovimento"]');
            tipoMovimentoRadios.forEach(radio => {
                this.showFieldError(radio, 'Selecione uma opção');
            });
        }

        // Validar campos obrigatórios básicos
        const requiredFields = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                errors.push(`Campo "${this.getFieldLabel(field)}" é obrigatório`);
            }
        });

        // Validações específicas
        this.validateSpecificRules(formData, errors);

        this.isValid = errors.length === 0;

        return {
            valid: this.isValid,
            errors: errors,
            fieldErrors: Object.fromEntries(this.errors)
        };
    }

    /**
     * Validações específicas do formulário
     * @param {Object} formData - Dados do formulário
     * @param {Array} errors - Array de erros
     */
    validateSpecificRules(formData, errors) {
        // Validar consistência de órgãos
        if (formData.tipoMovimento === 'entrada') {
            if (formData.orgaoDestino !== CONFIG.GABINETE.nome) {
                errors.push('Para protocolo de entrada, o órgão de destino deve ser o gabinete');
            }
        } else if (formData.tipoMovimento === 'saida') {
            if (formData.orgaoOrigem !== CONFIG.GABINETE.nome) {
                errors.push('Para protocolo de saída, o órgão de origem deve ser o gabinete');
            }
        }

        // Validar data de prazo (se providências estiver marcado)
        const precisaProvidencias = this.form.querySelector('#precisaProvidencias');
        if (precisaProvidencias && precisaProvidencias.checked) {
            const prazoField = this.form.querySelector('#prazoProvidencias');
            if (prazoField && prazoField.value) {
                const prazoDate = new Date(prazoField.value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                if (prazoDate < today) {
                    this.showFieldError(prazoField, 'O prazo não pode ser anterior a hoje');
                    errors.push('Data de prazo inválida');
                }
            }
        }

        // Validar formato do número de protocolo de origem
        const provocadoProtocolo = this.form.querySelector('#provocadoProtocolo');
        if (provocadoProtocolo && provocadoProtocolo.checked) {
            const protocoloOrigemField = this.form.querySelector('#protocoloOrigem');
            if (protocoloOrigemField && protocoloOrigemField.value) {
                const pattern = /^\d{4}-\d{4,6}$/;
                if (!pattern.test(protocoloOrigemField.value)) {
                    this.showFieldError(protocoloOrigemField, 'Formato deve ser YYYY-NNNNNN');
                    errors.push('Formato de protocolo de origem inválido');
                }
            }
        }
    }

    /**
     * Obtém o label de um campo para mensagens de erro
     * @param {HTMLElement} field - Campo
     * @returns {string} Label do campo
     */
    getFieldLabel(field) {
        const label = this.form.querySelector(`label[for="${field.id}"]`);
        if (label) {
            return label.textContent.replace('*', '').trim();
        }
        return field.name || field.id || 'Campo';
    }

    /**
     * Valida um step específico
     * @param {number} stepNumber - Número do step
     * @returns {boolean} Se o step é válido
     */
    validateStep(stepNumber) {
        const stepElement = this.form.querySelector(`[data-step="${stepNumber}"]`);
        if (!stepElement) return true;

        const stepFields = stepElement.querySelectorAll('input[required], select[required], textarea[required]');
        let stepValid = true;

        stepFields.forEach(field => {
            if (!this.validateField(field)) {
                stepValid = false;
            }
        });

        // Validações específicas por step
        if (stepNumber === 1) {
            const tipoMovimento = this.form.querySelector('input[name="tipoMovimento"]:checked');
            if (!tipoMovimento) {
                stepValid = false;
                NotificationManager.show('Selecione o tipo de movimento', 'error');
            }
        }

        return stepValid;
    }

    /**
     * Limpa todos os erros do formulário
     */
    clearAllErrors() {
        this.errors.clear();
        
        const errorFields = this.form.querySelectorAll('.error');
        errorFields.forEach(field => {
            this.clearFieldError(field);
        });

        const errorMessages = this.form.querySelectorAll('.error-message');
        errorMessages.forEach(msg => {
            msg.style.display = 'none';
        });
    }

    /**
     * Obtém resumo dos erros
     * @returns {Array} Lista de erros
     */
    getErrorSummary() {
        return Array.from(this.errors.values()).flat();
    }

    /**
     * Verifica se o formulário tem alterações não salvas
     * @returns {boolean} Se há alterações
     */
    hasUnsavedChanges() {
        // Esta função pode ser expandida para comparar com dados salvos
        const requiredFields = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        
        for (let field of requiredFields) {
            if (field.value.trim()) {
                return true;
            }
        }
        
        return false;
    }
}

// Exportar classe para uso global
window.FormValidator = FormValidator;

// Log de inicialização
if (CONFIG.DEBUG) {
    console.log('🛡️ Sistema de validação carregado');
}