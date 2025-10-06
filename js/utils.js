/**
 * Utilitários do Sistema de Protocolo Municipal
 * Funções auxiliares e helpers
 */

// Utilitários gerais
const Utils = {
    /**
     * Gera um número de protocolo único
     * @returns {string} Número do protocolo no formato YYYY-NNNNNN
     */
    generateProtocolNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const timestamp = now.getTime().toString().slice(-6);
        const random = Math.floor(100 + Math.random() * 900);
        return `${year}-${timestamp}${random}`;
    },

    /**
     * Formata um tamanho de arquivo em bytes para formato legível
     * @param {number} bytes - Tamanho em bytes
     * @returns {string} Tamanho formatado
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * Obtém informações de tipo de arquivo baseado na extensão
     * @param {string} filename - Nome do arquivo
     * @returns {Object} Informações do tipo de arquivo
     */
    getFileTypeInfo(filename) {
        const extension = filename.split('.').pop().toLowerCase();
        return FILE_TYPES[extension] || FILE_TYPES.default;
    },

    /**
     * Valida se um tipo de arquivo é permitido
     * @param {File} file - Arquivo para validar
     * @returns {boolean} True se permitido
     */
    isFileTypeAllowed(file) {
        return CONFIG.FILES.allowedTypes.includes(file.type) ||
               CONFIG.FILES.allowedExtensions.includes(
                   file.name.split('.').pop().toLowerCase()
               );
    },

    /**
     * Valida se o tamanho do arquivo está dentro do limite
     * @param {File} file - Arquivo para validar
     * @returns {boolean} True se dentro do limite
     */
    isFileSizeValid(file) {
        return file.size <= CONFIG.FILES.maxSize;
    },

    /**
     * Formata uma data para exibição
     * @param {Date|string} date - Data para formatar
     * @param {boolean} includeTime - Se deve incluir horário
     * @returns {string} Data formatada
     */
    formatDate(date, includeTime = false) {
        const d = new Date(date);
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

    /**
     * Sanitiza texto para prevenir XSS
     * @param {string} text - Texto para sanitizar
     * @returns {string} Texto sanitizado
     */
    sanitizeText(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Debounce para eventos
     * @param {Function} func - Função para executar
     * @param {number} wait - Tempo de espera em ms
     * @returns {Function} Função com debounce
     */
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

    /**
     * Converte string para slug
     * @param {string} str - String para converter
     * @returns {string} Slug
     */
    slugify(str) {
        return str
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    },

    /**
     * Copia texto para clipboard
     * @param {string} text - Texto para copiar
     * @returns {Promise<boolean>} Success status
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback para browsers mais antigos
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            return true;
        }
    },

    /**
     * Gera um ID único
     * @returns {string} ID único
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Verifica se é dispositivo móvel
     * @returns {boolean} True se mobile
     */
    isMobile() {
        return window.innerWidth <= 768;
    },

    /**
     * Espera um tempo determinado
     * @param {number} ms - Tempo em milissegundos
     * @returns {Promise} Promise que resolve após o tempo
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

// Utilitários de DOM
const DOMUtils = {
    /**
     * Seleciona elemento(s) do DOM
     * @param {string} selector - Seletor CSS
     * @param {Element} parent - Elemento pai (opcional)
     * @returns {Element|NodeList} Elemento(s) encontrado(s)
     */
    $(selector, parent = document) {
        const elements = parent.querySelectorAll(selector);
        return elements.length === 1 ? elements[0] : elements;
    },

    /**
     * Adiciona classe(s) a um elemento
     * @param {Element} element - Elemento
     * @param {string|Array} classes - Classe(s) para adicionar
     */
    addClass(element, classes) {
        if (Array.isArray(classes)) {
            element.classList.add(...classes);
        } else {
            element.classList.add(classes);
        }
    },

    /**
     * Remove classe(s) de um elemento
     * @param {Element} element - Elemento
     * @param {string|Array} classes - Classe(s) para remover
     */
    removeClass(element, classes) {
        if (Array.isArray(classes)) {
            element.classList.remove(...classes);
        } else {
            element.classList.remove(classes);
        }
    },

    /**
     * Alterna classe(s) em um elemento
     * @param {Element} element - Elemento
     * @param {string|Array} classes - Classe(s) para alternar
     */
    toggleClass(element, classes) {
        if (Array.isArray(classes)) {
            classes.forEach(cls => element.classList.toggle(cls));
        } else {
            element.classList.toggle(classes);
        }
    },

    /**
     * Adiciona evento a elemento(s)
     * @param {Element|NodeList} elements - Elemento(s)
     * @param {string} event - Tipo do evento
     * @param {Function} handler - Função do evento
     * @param {Object} options - Opções do evento
     */
    on(elements, event, handler, options = {}) {
        if (elements.length) {
            Array.from(elements).forEach(el => el.addEventListener(event, handler, options));
        } else {
            elements.addEventListener(event, handler, options);
        }
    },

    /**
     * Remove evento de elemento(s)
     * @param {Element|NodeList} elements - Elemento(s)
     * @param {string} event - Tipo do evento
     * @param {Function} handler - Função do evento
     */
    off(elements, event, handler) {
        if (elements.length) {
            Array.from(elements).forEach(el => el.removeEventListener(event, handler));
        } else {
            elements.removeEventListener(event, handler);
        }
    },

    /**
     * Anima elemento com CSS
     * @param {Element} element - Elemento para animar
     * @param {string} animation - Nome da animação CSS
     * @param {number} duration - Duração em ms
     * @returns {Promise} Promise que resolve quando animação termina
     */
    animate(element, animation, duration = 300) {
        return new Promise(resolve => {
            element.style.animation = `${animation} ${duration}ms ease`;
            
            setTimeout(() => {
                element.style.animation = '';
                resolve();
            }, duration);
        });
    },

    /**
     * Rola suavemente para um elemento
     * @param {Element|string} target - Elemento ou seletor
     * @param {Object} options - Opções de scroll
     */
    scrollTo(target, options = {}) {
        const element = typeof target === 'string' ? this.$(target) : target;
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
                ...options
            });
        }
    },

    /**
     * Cria elemento HTML
     * @param {string} tag - Tag do elemento
     * @param {Object} attributes - Atributos do elemento
     * @param {string} content - Conteúdo do elemento
     * @returns {Element} Elemento criado
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'class') {
                element.className = value;
            } else if (key === 'data') {
                Object.entries(value).forEach(([dataKey, dataValue]) => {
                    element.dataset[dataKey] = dataValue;
                });
            } else {
                element.setAttribute(key, value);
            }
        });
        
        if (content) {
            element.innerHTML = content;
        }
        
        return element;
    }
};

// Utilitários de formulário
const FormUtils = {
    /**
     * Obtém todos os dados do formulário
     * @param {HTMLFormElement} form - Formulário
     * @returns {Object} Dados do formulário
     */
    getFormData(form) {
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            // Handle multiple values (checkboxes, multiple selects)
            if (data[key]) {
                if (!Array.isArray(data[key])) {
                    data[key] = [data[key]];
                }
                data[key].push(value);
            } else {
                data[key] = value;
            }
        }
        
        return data;
    },

    /**
     * Preenche formulário com dados
     * @param {HTMLFormElement} form - Formulário
     * @param {Object} data - Dados para preencher
     */
    setFormData(form, data) {
        Object.entries(data).forEach(([key, value]) => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox' || field.type === 'radio') {
                    field.checked = Boolean(value);
                } else {
                    field.value = value;
                }
            }
        });
    },

    /**
     * Limpa todos os campos do formulário
     * @param {HTMLFormElement} form - Formulário
     */
    clearForm(form) {
        form.reset();
        
        // Limpar erros de validação
        const errorFields = form.querySelectorAll('.error');
        errorFields.forEach(field => field.classList.remove('error'));
        
        const errorMessages = form.querySelectorAll('.error-message');
        errorMessages.forEach(msg => msg.style.display = 'none');
    },

    /**
     * Valida campo individual
     * @param {HTMLInputElement} field - Campo para validar
     * @param {Object} rules - Regras de validação
     * @returns {Object} Resultado da validação
     */
    validateField(field, rules) {
        const value = field.value.trim();
        const errors = [];
        
        if (rules.required && !value) {
            errors.push('Este campo é obrigatório');
        }
        
        if (value && rules.minLength && value.length < rules.minLength) {
            errors.push(`Mínimo ${rules.minLength} caracteres`);
        }
        
        if (value && rules.maxLength && value.length > rules.maxLength) {
            errors.push(`Máximo ${rules.maxLength} caracteres`);
        }
        
        if (value && rules.pattern && !rules.pattern.test(value)) {
            errors.push('Formato inválido');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },

    /**
     * Atualiza contador de caracteres
     * @param {HTMLInputElement} field - Campo de input
     * @param {HTMLElement} counter - Elemento contador
     * @param {number} maxLength - Tamanho máximo
     */
    updateCharCounter(field, counter, maxLength) {
        const currentLength = field.value.length;
        counter.textContent = currentLength;
        
        // Adicionar classes de aviso
        counter.parentElement.classList.remove('warning', 'danger');
        
        if (currentLength > maxLength * 0.9) {
            counter.parentElement.classList.add('danger');
        } else if (currentLength > maxLength * 0.8) {
            counter.parentElement.classList.add('warning');
        }
    }
};

// Utilitários de armazenamento
const StorageUtils = {
    /**
     * Salva dados no localStorage
     * @param {string} key - Chave
     * @param {*} data - Dados para salvar
     */
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.warn('Erro ao salvar no localStorage:', error);
        }
    },

    /**
     * Carrega dados do localStorage
     * @param {string} key - Chave
     * @param {*} defaultValue - Valor padrão se não encontrar
     * @returns {*} Dados carregados
     */
    load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.warn('Erro ao carregar do localStorage:', error);
            return defaultValue;
        }
    },

    /**
     * Remove item do localStorage
     * @param {string} key - Chave para remover
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.warn('Erro ao remover do localStorage:', error);
        }
    },

    /**
     * Limpa todo o localStorage do app
     */
    clear() {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
        } catch (error) {
            console.warn('Erro ao limpar localStorage:', error);
        }
    }
};

// Exportar utilitários para uso global
window.Utils = Utils;
window.DOMUtils = DOMUtils;
window.FormUtils = FormUtils;
window.StorageUtils = StorageUtils;

// Log de inicialização
if (CONFIG.DEBUG) {
    console.log('🔧 Utilitários carregados com sucesso');
}