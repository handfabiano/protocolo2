# Sistema de Protocolo Municipal

## 📋 Visão Geral

Sistema web moderno para cadastro e gerenciamento de protocolos municipais do Gabinete do Vereador Marcelo Nunes. O sistema oferece uma interface intuitiva e responsiva para registro eficiente de documentos de entrada e saída.

### ✨ Principais Funcionalidades

- **Interface Multi-step**: Formulário dividido em etapas para melhor experiência
- **Validação em Tempo Real**: Validação instantânea dos campos durante preenchimento
- **Upload de Arquivos**: Suporte a múltiplos formatos com drag & drop
- **Busca de Protocolos**: Sistema de busca de protocolos relacionados
- **Responsivo**: Interface adaptada para desktop, tablet e mobile
- **Auto-save**: Salvamento automático para evitar perda de dados
- **Sistema de Notificações**: Feedback visual para todas as ações

## 🚀 Tecnologias Utilizadas

- **HTML5**: Estrutura semântica moderna
- **CSS3**: Styling avançado com variáveis CSS e animações
- **JavaScript ES6+**: Lógica do frontend com classes e módulos
- **Design System**: Componentes reutilizáveis e consistentes
- **Responsive Design**: Mobile-first com breakpoints otimizados

## 📁 Estrutura do Projeto

```
sistema-protocolo-municipal/
├── index.html              # Página principal
├── assets/                 # Recursos estáticos
│   ├── logo-municipio.svg  # Logo do município
│   ├── logo-vereador.svg   # Logo do vereador
│   └── favicon.ico         # Ícone do site
├── css/
│   └── styles.css          # Estilos principais
├── js/
│   ├── config.js           # Configurações do sistema
│   ├── utils.js            # Funções utilitárias
│   ├── validation.js       # Sistema de validação
│   ├── file-handler.js     # Gerenciador de arquivos
│   ├── form-steps.js       # Gerenciador de steps
│   ├── protocol-search.js  # Sistema de busca
│   └── main.js            # Sistema principal
└── README.md              # Esta documentação
```

## 🛠️ Instalação

### Pré-requisitos

- Servidor web (Apache, Nginx, ou servidor local)
- Navegador moderno (Chrome 80+, Firefox 75+, Safari 13+)

### Passos para Instalação

1. **Clone ou baixe o projeto**
   ```bash
   git clone https://github.com/gabinete-marcelo-nunes/sistema-protocolo.git
   cd sistema-protocolo
   ```

2. **Configure o servidor web**
   - Aponte o DocumentRoot para a 