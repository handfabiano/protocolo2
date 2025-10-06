/**
 * Configurações do Sistema de Protocolo Municipal
 * @author Sistema Municipal
 * @version 2.0.0
 */

// Configurações principais
const CONFIG = {
    // Informações do gabinete
    GABINETE: {
        nome: "Gab. do Ver. Marcelo Nunes",
        vereador: "Marcelo Nunes",
        cargo: "Vereador",
        municipio: "Município"
    },

    // Configurações de arquivo
    FILES: {
        maxSize: 10 * 1024 * 1024, // 10MB
        allowedTypes: [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/jpg', 
            'image/png',
            'text/plain'
        ],
        allowedExtensions: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'txt']
    },

    // Configurações de formulário
    FORM: {
        maxSteps: 4,
        validation: {
            realTime: true,
            showErrors: true
        },
        autoSave: false,
        autoComplete: true
    },

    // Configurações de UI
    UI: {
        animations: {
            duration: 300,
            easing: 'ease'
        },
        notifications: {
            duration: 5000,
            maxVisible: 3
        },
        tooltips: {
            delay: 500
        }
    },

    // URLs da API (para futuro uso)
    API: {
        baseUrl: '/api/v1',
        endpoints: {
            protocols: '/protocols',
            search: '/protocols/search',
            upload: '/files/upload',
            organs: '/organs'
        }
    },

    // Configurações de desenvolvimento
    DEBUG: true,
    VERSION: '2.0.0'
};

// Tipos de documento disponíveis
const DOCUMENT_TYPES = {
    'oficio': {
        label: 'Ofício',
        icon: 'ri-file-text-line',
        description: 'Comunicação oficial entre órgãos'
    },
    'memorando': {
        label: 'Memorando',
        icon: 'ri-file-edit-line',
        description: 'Comunicação interna'
    },
    'requerimento': {
        label: 'Requerimento',
        icon: 'ri-file-paper-line',
        description: 'Solicitação formal'
    },
    'processo': {
        label: 'Processo',
        icon: 'ri-folder-line',
        description: 'Conjunto de documentos'
    },
    'lei': {
        label: 'Projeto de Lei',
        icon: 'ri-scales-line',
        description: 'Proposta legislativa'
    },
    'indicacao': {
        label: 'Indicação',
        icon: 'ri-lightbulb-line',
        description: 'Sugestão ao Executivo'
    },
    'mocao': {
        label: 'Moção',
        icon: 'ri-megaphone-line',
        description: 'Manifestação da Câmara'
    },
    'outro': {
        label: 'Outro',
        icon: 'ri-file-line',
        description: 'Outros tipos de documento'
    }
};

// Órgãos mais comuns
const COMMON_ORGANS = [
    'Prefeitura Municipal',
    'Secretaria de Saúde',
    'Secretaria de Educação',
    'Secretaria de Obras',
    'Secretaria de Administração',
    'Secretaria de Finanças',
    'Secretaria de Meio Ambiente',
    'Secretaria de Desenvolvimento Social',
    'Ministério Público',
    'Tribunal de Contas',
    'Defensoria Pública',
    'Polícia Militar',
    'Polícia Civil',
    'Corpo de Bombeiros'
];

// Setores responsáveis por providências
const RESPONSIBLE_SECTORS = {
    'setor-administrativo': {
        label: 'Setor Administrativo',
        icon: 'ri-building-line',
        color: '#3b82f6'
    },
    'setor-juridico': {
        label: 'Setor Jurídico',
        icon: 'ri-scales-line',
        color: '#8b5cf6'
    },
    'setor-obras': {
        label: 'Setor de Obras',
        icon: 'ri-hammer-line',
        color: '#f59e0b'
    },
    'setor-saude': {
        label: 'Setor de Saúde',
        icon: 'ri-health-book-line',
        color: '#10b981'
    },
    'setor-educacao': {
        label: 'Setor de Educação',
        icon: 'ri-book-line',
        color: '#06b6d4'
    },
    'gabinete': {
        label: 'Gabinete do Vereador',
        icon: 'ri-government-line',
        color: '#ef4444'
    }
};

// Níveis de urgência
const URGENCY_LEVELS = {
    'normal': {
        label: 'Normal',
        icon: 'ri-time-line',
        color: '#6b7280',
        priority: 1
    },
    'urgente': {
        label: 'Urgente',
        icon: 'ri-alarm-warning-line',
        color: '#f59e0b',
        priority: 2
    },
    'muito-urgente': {
        label: 'Muito Urgente',
        icon: 'ri-error-warning-line',
        color: '#ef4444',
        priority: 3
    }
};

// Tipos de arquivo e ícones
const FILE_TYPES = {
    'pdf': {
        icon: 'ri-file-pdf-line',
        color: '#dc2626',
        label: 'PDF'
    },
    'doc': {
        icon: 'ri-file-word-line',
        color: '#2563eb',
        label: 'Word'
    },
    'docx': {
        icon: 'ri-file-word-line',
        color: '#2563eb',
        label: 'Word'
    },
    'jpg': {
        icon: 'ri-image-line',
        color: '#16a34a',
        label: 'Imagem'
    },
    'jpeg': {
        icon: 'ri-image-line',
        color: '#16a34a',
        label: 'Imagem'
    },
    'png': {
        icon: 'ri-image-line',
        color: '#16a34a',
        label: 'Imagem'
    },
    'txt': {
        icon: 'ri-file-text-line',
        color: '#6b7280',
        label: 'Texto'
    },
    'default': {
        icon: 'ri-file-line',
        color: '#6b7280',
        label: 'Arquivo'
    }
};

// Status de protocolo
const PROTOCOL_STATUS = {
    'em-andamento': {
        label: 'Em Andamento',
        color: '#3b82f6',
        icon: 'ri-time-line'
    },
    'concluido': {
        label: 'Concluído',
        color: '#10b981',
        icon: 'ri-check-line'
    },
    'aguardando': {
        label: 'Aguardando',
        color: '#f59e0b',
        icon: 'ri-pause-line'
    },
    'cancelado': {
        label: 'Cancelado',
        color: '#ef4444',
        icon: 'ri-close-line'
    }
};

// Mensagens do sistema
const MESSAGES = {
    SUCCESS: {
        PROTOCOL_CREATED: 'Protocolo criado com sucesso!',
        PROTOCOL_FOUND: 'Protocolo encontrado com sucesso!',
        FILE_UPLOADED: 'Arquivo enviado com sucesso!',
        FORM_SAVED: 'Formulário salvo automaticamente'
    },
    ERROR: {
        PROTOCOL_NOT_FOUND: 'Protocolo não encontrado. Verifique o número informado.',
        FILE_SIZE_EXCEEDED: 'Arquivo excede o tamanho máximo permitido (10MB).',
        FILE_TYPE_INVALID: 'Tipo de arquivo não permitido.',
        REQUIRED_FIELDS: 'Preencha todos os campos obrigatórios.',
        NETWORK_ERROR: 'Erro de conexão. Tente novamente.',
        GENERIC_ERROR: 'Ocorreu um erro inesperado. Tente novamente.'
    },
    WARNING: {
        UNSAVED_CHANGES: 'Você tem alterações não salvas. Deseja continuar?',
        FILE_REPLACE: 'Já existe um arquivo com este nome. Deseja substituir?',
        FORM_RESET: 'Isso irá limpar todos os dados do formulário. Confirma?'
    },
    INFO: {
        LOADING: 'Carregando...',
        PROCESSING: 'Processando...',
        SEARCHING: 'Buscando protocolo...',
        UPLOADING: 'Enviando arquivo...'
    }
};

// Validações de formulário
const VALIDATION_RULES = {
    assunto: {
        required: true,
        minLength: 10,
        maxLength: 150
    },
    despacho: {
        required: false, // Será required se providências estiver marcado
        minLength: 20,
        maxLength: 500
    },
    observacoes: {
        required: false,
        maxLength: 300
    },
    numeroDocumento: {
        required: false,
        pattern: /^[\w\-\/]+$/
    },
    protocoloOrigem: {
        required: false, // Será required se protocolo relacionado estiver marcado
        pattern: /^\d{4}-\d{4,6}$/
    }
};

// Configurações de localStorage
const STORAGE_KEYS = {
    FORM_DATA: 'municipalProtocol_formData',
    USER_PREFERENCES: 'municipalProtocol_preferences',
    RECENT_ORGANS: 'municipalProtocol_recentOrgans'
};

// Exportar configurações para uso global
window.CONFIG = CONFIG;
window.DOCUMENT_TYPES = DOCUMENT_TYPES;
window.COMMON_ORGANS = COMMON_ORGANS;
window.RESPONSIBLE_SECTORS = RESPONSIBLE_SECTORS;
window.URGENCY_LEVELS = URGENCY_LEVELS;
window.FILE_TYPES = FILE_TYPES;
window.PROTOCOL_STATUS = PROTOCOL_STATUS;
window.MESSAGES = MESSAGES;
window.VALIDATION_RULES = VALIDATION_RULES;
window.STORAGE_KEYS = STORAGE_KEYS;

// Log de inicialização (apenas em desenvolvimento)
if (CONFIG.DEBUG) {
    console.log('🚀 Sistema de Protocolo Municipal v' + CONFIG.VERSION + ' inicializado');
    console.log('📋 Configurações carregadas:', CONFIG);
}