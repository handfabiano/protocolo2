<?php
// =============================================================================
// API ROUTER PRINCIPAL (api/index.php)
// =============================================================================

<?php
require_once '../config/cors.php';
require_once '../config/database.php';
require_once '../config/constants.php';

// Configurar CORS
configurarCORS();

// Router simples
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);
$path_parts = explode('/', trim($path, '/'));

// Remover 'api' e 'v1' do path
array_shift($path_parts); // remove 'protocolo-digital'
array_shift($path_parts); // remove 'api'
array_shift($path_parts); // remove 'v1'

$resource = $path_parts[0] ?? null;
$id = $path_parts[1] ?? null;
$action = $path_parts[2] ?? null;

switch ($resource) {
    case 'protocolos':
        require_once 'v1/protocolos.php';
        break;
        
    case 'providencias':
        require_once 'v1/providencias.php';
        break;
        
    case 'usuarios':
        require_once 'v1/usuarios.php';
        break;
        
    case 'auth':
        require_once 'v1/auth.php';
        break;
        
    case 'dashboard':
        require_once 'v1/dashboard.php';
        break;
        
    case 'anexos':
        require_once 'v1/anexos.php';
        break;
        
    default:
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Endpoint não encontrado'
        ]);
}

// =============================================================================
// ENDPOINT PROTOCOLOS (api/v1/protocolos.php)
// =============================================================================

<?php
require_once '../../models/Database.php';
require_once '../../models/Protocolo.php';
require_once '../../models/Anexo.php';
require_once '../../controllers/ProtocoloController.php';

$controller = new ProtocoloController();
$method = $_SERVER['REQUEST_METHOD'];

// Extrair ID da URL
global $id, $action;

switch ($method) {
    case 'GET':
        if ($id) {
            if ($action === 'timeline') {
                $controller->timeline($id);
            } elseif ($action === 'anexos') {
                $controller->anexos($id);
            } else {
                $controller->buscar($id);
            }
        } elseif (isset($_GET['action'])) {
            switch ($_GET['action']) {
                case 'estatisticas':
                    $controller->estatisticas();
                    break;
                case 'dashboard':
                    $controller->dashboard();
                    break;
                case 'urgentes':
                    $controller->urgentes();
                    break;
                default:
                    $controller->listar();
            }
        } else {
            $controller->listar();
        }
        break;
        
    case 'POST':
        if ($id && $action === 'anexos') {
            $controller->uploadAnexo($id);
        } else {
            $controller->criar();
        }
        break;
        
    case 'PUT':
        if ($id) {
            $controller->atualizar($id);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID é obrigatório']);
        }
        break;
        
    case 'DELETE':
        if ($id) {
            $controller->excluir($id);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID é obrigatório']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}

// =============================================================================
// ENDPOINT PROVIDÊNCIAS (api/v1/providencias.php)
// =============================================================================

<?php
require_once '../../models/Database.php';
require_once '../../models/Providencia.php';
require_once '../../controllers/ProvidenciaController.php';

$controller = new ProvidenciaController();
$method = $_SERVER['REQUEST_METHOD'];

global $id, $action;

switch ($method) {
    case 'GET':
        if ($id) {
            if ($action === 'usuario') {
                // GET /providencias/{usuario_id}/usuario
                $controller->listarPorUsuario($id);
            } else {
                $controller->buscar($id);
            }
        } else {
            $controller->listar();
        }
        break;
        
    case 'POST':
        $controller->criar();
        break;
        
    case 'PUT':
        if ($id && $action) {
            switch ($action) {
                case 'receber':
                    $controller->receber($id);
                    break;
                case 'iniciar':
                    $controller->iniciar($id);
                    break;
                case 'concluir':
                    $controller->concluir($id);
                    break;
                case 'cancelar':
                    $controller->cancelar($id);
                    break;
                default:
                    $controller->atualizar($id);
            }
        } else {
            $controller->atualizar($id);
        }
        break;
        
    case 'DELETE':
        if ($id) {
            $controller->excluir($id);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID é obrigatório']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}

// =============================================================================
// ENDPOINT AUTENTICAÇÃO (api/v1/auth.php)
// =============================================================================

<?php
require_once '../../models/Database.php';
require_once '../../models/Usuario.php';
require_once '../../controllers/UsuarioController.php';

$controller = new UsuarioController();
$method = $_SERVER['REQUEST_METHOD'];

global $action;

if ($method !== 'POST' && $action !== 'me' && $action !== 'logout') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

switch ($action) {
    case 'login':
        $controller->login();
        break;
        
    case 'logout':
        $controller->logout();
        break;
        
    case 'me':
        $controller->dadosUsuario();
        break;
        
    case 'refresh':
        $controller->refreshToken();
        break;
        
    case 'change-password':
        $controller->alterarSenha();
        break;
        
    default:
        if ($method === 'POST') {
            $controller->login(); // Default para login
        } else {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Ação não encontrada']);
        }
}

// =============================================================================
// ENDPOINT USUÁRIOS (api/v1/usuarios.php)
// =============================================================================

<?php
require_once '../../models/Database.php';
require_once '../../models/Usuario.php';
require_once '../../controllers/UsuarioController.php';

// Verificar autenticação
$usuario_controller = new UsuarioController();
$usuario_logado = $usuario_controller->verificarAutenticacao();

if (!$usuario_logado) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Não autorizado']);
    exit;
}

$controller = new UsuarioController();
$method = $_SERVER['REQUEST_METHOD'];

global $id, $action;

switch ($method) {
    case 'GET':
        if ($id) {
            $controller->buscar($id);
        } else {
            $controller->listar();
        }
        break;
        
    case 'POST':
        // Apenas admins podem criar usuários
        if ($usuario_logado['tipo'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Acesso negado']);
            exit;
        }
        $controller->criar();
        break;
        
    case 'PUT':
        if ($id) {
            // Usuários podem editar apenas seus próprios dados (exceto admins)
            if ($usuario_logado['tipo'] !== 'admin' && $usuario_logado['id'] != $id) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Acesso negado']);
                exit;
            }
            $controller->atualizar($id);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID é obrigatório']);
        }
        break;
        
    case 'DELETE':
        // Apenas admins podem excluir usuários
        if ($usuario_logado['tipo'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Acesso negado']);
            exit;
        }
        
        if ($id) {
            $controller->excluir($id);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID é obrigatório']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}

// =============================================================================
// ENDPOINT DASHBOARD (api/v1/dashboard.php)
// =============================================================================

<?php
require_once '../../models/Database.php';
require_once '../../models/Protocolo.php';
require_once '../../models/Providencia.php';
require_once '../../controllers/DashboardController.php';

$controller = new DashboardController();
$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Apenas GET permitido']);
    exit;
}

global $action;

switch ($action) {
    case 'estatisticas':
        $controller->estatisticas();
        break;
        
    case 'protocolos-urgentes':
        $controller->protocolosUrgentes();
        break;
        
    case 'providencias-pendentes':
        $usuario_id = $_GET['usuario_id'] ?? null;
        $controller->providenciasPendentes($usuario_id);
        break;
        
    case 'graficos':
        $controller->dadosGraficos();
        break;
        
    case 'alertas':
        $controller->alertas();
        break;
        
    default:
        $controller->dashboard();
}

// =============================================================================
// ENDPOINT ANEXOS (api/v1/anexos.php)
// =============================================================================

<?php
require_once '../../models/Database.php';
require_once '../../models/Anexo.php';
require_once '../../controllers/AnexoController.php';

$controller = new AnexoController();
$method = $_SERVER['REQUEST_METHOD'];

global $id, $action;

switch ($method) {
    case 'GET':
        if ($id) {
            if ($action === 'download') {
                $controller->download($id);
            } elseif ($action === 'preview') {
                $controller->preview($id);
            } else {
                $controller->info($id);
            }
        } else {
            $protocolo_id = $_GET['protocolo_id'] ?? null;
            if ($protocolo_id) {
                $controller->listarPorProtocolo($protocolo_id);
            } else {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'protocolo_id é obrigatório']);
            }
        }
        break;
        
    case 'POST':
        $controller->upload();
        break;
        
    case 'DELETE':
        if ($id) {
            $controller->excluir($id);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID é obrigatório']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}

// =============================================================================
// CONTROLLER DASHBOARD (controllers/DashboardController.php)
// =============================================================================

<?php
class DashboardController {
    private $db;
    
    public function __construct() {
        $this->db = new Database();
    }
    
    public function dashboard() {
        try {
            $hoje = date('Y-m-d');
            $mesAtual = date('Y-m');
            
            // Estatísticas gerais
            $stats = $this->getEstatisticasGerais();
            
            // Protocolos do mês
            $protocolosMes = $this->getProtocolosMes($mesAtual);
            
            // Providências pendentes
            $providenciasPendentes = $this->getProvidenciasPendentes();
            
            // Protocolos urgentes
            $protocolosUrgentes = $this->getProtocolosUrgentes();
            
            // Gráfico de protocolos por dia (últimos 30 dias)
            $graficoProtocolos = $this->getGraficoProtocolos();
            
            echo json_encode([
                'success' => true,
                'data' => [
                    'estatisticas' => $stats,
                    'protocolos_mes' => $protocolosMes,
                    'providencias_pendentes' => $providenciasPendentes,
                    'protocolos_urgentes' => $protocolosUrgentes,
                    'grafico_protocolos' => $graficoProtocolos
                ]
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao carregar dashboard'
            ]);
        }
    }
    
    public function estatisticas() {
        try {
            $stats = $this->getEstatisticasGerais();
            
            echo json_encode([
                'success' => true,
                'data' => $stats
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao buscar estatísticas'
            ]);
        }
    }
    
    public function protocolosUrgentes() {
        try {
            $protocolos = $this->getProtocolosUrgentes();
            
            echo json_encode([
                'success' => true,
                'data' => $protocolos
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao buscar protocolos urgentes'
            ]);
        }
    }
    
    public function providenciasPendentes($usuario_id = null) {
        try {
            $sql = "SELECT p.*, prot.numero_protocolo, prot.assunto, prot.prioridade,
                    u.nome as para_usuario_nome
                    FROM wp_providencias p
                    LEFT JOIN wp_protocolos prot ON p.protocolo_id = prot.id
                    LEFT JOIN wp_usuarios u ON p.para_usuario = u.id
                    WHERE p.status IN ('criada', 'recebida', 'em_andamento')";
            
            $params = [];
            
            if ($usuario_id) {
                $sql .= " AND p.para_usuario = ?";
                $params[] = $usuario_id;
            }
            
            $sql .= " ORDER BY prot.prioridade DESC, p.created_at ASC";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            $providencias = $stmt->fetchAll();
            
            echo json_encode([
                'success' => true,
                'data' => $providencias
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao buscar providências pendentes'
            ]);
        }
    }
    
    public function dadosGraficos() {
        try {
            $dados = [
                'protocolos_por_mes' => $this->getProtocolosPorMes(),
                'protocolos_por_tipo' => $this->getProtocolosPorTipo(),
                'protocolos_por_status' => $this->getProtocolosPorStatus(),
                'providencias_por_usuario' => $this->getProvidenciasPorUsuario()
            ];
            
            echo json_encode([
                'success' => true,
                'data' => $dados
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao buscar dados dos gráficos'
            ]);
        }
    }
    
    public function alertas() {
        try {
            $alertas = [];
            
            // Protocolos vencendo hoje
            $sql = "SELECT COUNT(*) as total FROM wp_protocolos 
                    WHERE DATE(prazo_inicial) = CURDATE() 
                    AND status NOT IN ('respondido', 'arquivado')";
            $stmt = $this->db->query($sql);
            $vencendoHoje = $stmt->fetch()['total'];
            
            if ($vencendoHoje > 0) {
                $alertas[] = [
                    'tipo' => 'warning',
                    'titulo' => 'Protocolos Vencendo Hoje',
                    'mensagem' => "$vencendoHoje protocolo(s) vencem hoje",
                    'acao' => '/protocolos?prazo=hoje'
                ];
            }
            
            // Protocolos vencidos
            $sql = "SELECT COUNT(*) as total FROM wp_protocolos 
                    WHERE DATE(prazo_inicial) < CURDATE() 
                    AND status NOT IN ('respondido', 'arquivado')";
            $stmt = $this->db->query($sql);
            $vencidos = $stmt->fetch()['total'];
            
            if ($vencidos > 0) {
                $alertas[] = [
                    'tipo' => 'danger',
                    'titulo' => 'Protocolos Vencidos',
                    'mensagem' => "$vencidos protocolo(s) estão vencidos",
                    'acao' => '/protocolos?prazo=vencidos'
                ];
            }
            
            // Providências paradas (mais de 3 dias)
            $sql = "SELECT COUNT(*) as total FROM wp_providencias 
                    WHERE status = 'recebida' 
                    AND DATEDIFF(NOW(), data_recebimento) > 3";
            $stmt = $this->db->query($sql);
            $paradas = $stmt->fetch()['total'];
            
            if ($paradas > 0) {
                $alertas[] = [
                    'tipo' => 'info',
                    'titulo' => 'Providências Paradas',
                    'mensagem' => "$paradas providência(s) não foram iniciadas há mais de 3 dias",
                    'acao' => '/providencias?status=paradas'
                ];
            }
            
            echo json_encode([
                'success' => true,
                'data' => $alertas
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao buscar alertas'
            ]);
        }
    }
    
    private function getEstatisticasGerais() {
        $stats = [];
        
        // Total de protocolos
        $sql = "SELECT COUNT(*) as total FROM wp_protocolos";
        $stmt = $this->db->query($sql);
        $stats['total_protocolos'] = $stmt->fetch()['total'];
        
        // Protocolos pendentes
        $sql = "SELECT COUNT(*) as total FROM wp_protocolos 
                WHERE status NOT IN ('respondido', 'arquivado')";
        $stmt = $this->db->query($sql);
        $stats['protocolos_pendentes'] = $stmt->fetch()['total'];
        
        // Protocolos concluídos
        $sql = "SELECT COUNT(*) as total FROM wp_protocolos 
                WHERE status IN ('respondido', 'arquivado')";
        $stmt = $this->db->query($sql);
        $stats['protocolos_concluidos'] = $stmt->fetch()['total'];
        
        // Vencendo hoje
        $sql = "SELECT COUNT(*) as total FROM wp_protocolos 
                WHERE DATE(prazo_inicial) = CURDATE() 
                AND status NOT IN ('respondido', 'arquivado')";
        $stmt = $this->db->query($sql);
        $stats['vencendo_hoje'] = $stmt->fetch()['total'];
        
        // Por status
        $sql = "SELECT status, COUNT(*) as quantidade 
                FROM wp_protocolos 
                GROUP BY status";
        $stmt = $this->db->query($sql);
        $stats['por_status'] = $stmt->fetchAll();
        
        // Por prioridade
        $sql = "SELECT prioridade, COUNT(*) as quantidade 
                FROM wp_protocolos 
                GROUP BY prioridade";
        $stmt = $this->db->query($sql);
        $stats['por_prioridade'] = $stmt->fetchAll();
        
        return $stats;
    }
    
    private function getProtocolosMes($mes) {
        $sql = "SELECT COUNT(*) as total FROM wp_protocolos 
                WHERE DATE_FORMAT(created_at, '%Y-%m') = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$mes]);
        
        return $stmt->fetch()['total'];
    }
    
    private function getProvidenciasPendentes() {
        $sql = "SELECT COUNT(*) as total FROM wp_providencias 
                WHERE status IN ('criada', 'recebida', 'em_andamento')";
        $stmt = $this->db->query($sql);
        
        return $stmt->fetch()['total'];
    }
    
    private function getProtocolosUrgentes() {
        $sql = "SELECT p.*, u.nome as responsavel_nome 
                FROM wp_protocolos p 
                LEFT JOIN wp_usuarios u ON p.responsavel_atual = u.id 
                WHERE p.prioridade IN ('alta', 'urgente') 
                AND p.status NOT IN ('respondido', 'arquivado') 
                ORDER BY p.prioridade DESC, p.created_at DESC 
                LIMIT 10";
        
        $stmt = $this->db->query($sql);
        
        return $stmt->fetchAll();
    }
    
    private function getGraficoProtocolos() {
        $sql = "SELECT DATE(created_at) as data, COUNT(*) as quantidade 
                FROM wp_protocolos 
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
                GROUP BY DATE(created_at) 
                ORDER BY data";
        
        $stmt = $this->db->query($sql);
        
        return $stmt->fetchAll();
    }
    
    private function getProtocolosPorMes() {
        $sql = "SELECT DATE_FORMAT(created_at, '%Y-%m') as mes, COUNT(*) as quantidade 
                FROM wp_protocolos 
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH) 
                GROUP BY mes 
                ORDER BY mes";
        
        $stmt = $this->db->query($sql);
        
        return $stmt->fetchAll();
    }
    
    private function getProtocolosPorTipo() {
        $sql = "SELECT tipo_documento as tipo, COUNT(*) as quantidade 
                FROM wp_protocolos 
                GROUP BY tipo_documento 
                ORDER BY quantidade DESC";
        
        $stmt = $this->db->query($sql);
        
        return $stmt->fetchAll();
    }
    
    private function getProtocolosPorStatus() {
        $sql = "SELECT status, COUNT(*) as quantidade 
                FROM wp_protocolos 
                GROUP BY status 
                ORDER BY quantidade DESC";
        
        $stmt = $this->db->query($sql);
        
        return $stmt->fetchAll();
    }
    
    private function getProvidenciasPorUsuario() {
        $sql = "SELECT u.nome as usuario, COUNT(*) as quantidade 
                FROM wp_providencias p 
                LEFT JOIN wp_usuarios u ON p.para_usuario = u.id 
                WHERE p.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
                GROUP BY u.nome 
                ORDER BY quantidade DESC 
                LIMIT 10";
        
        $stmt = $this->db->query($sql);
        
        return $stmt->fetchAll();
    }
}

// =============================================================================
// INDEX PRINCIPAL (index.php)
// =============================================================================

<?php
// Página inicial do sistema
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistema de Protocolo Digital - Gabinete Vereador Marcelo Nunes</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
    <div class="container mt-5">
        <div class="row justify-content-center">
            <div class="col-md-8">
                <div class="card">
                    <div class="card-header bg-primary text-white">
                        <h4 class="mb-0">Sistema de Protocolo Digital</h4>
                        <small>Gabinete do Vereador Marcelo Nunes</small>
                    </div>
                    <div class="card-body">
                        <h5>Sistema Instalado com Sucesso!</h5>
                        
                        <div class="alert alert-success">
                            <h6>✅ Back-end configurado e funcionando</h6>
                            <p>Todas as APIs estão prontas para uso.</p>
                        </div>
                        
                        <h6>Endpoints Disponíveis:</h6>
                        <ul class="list-group mb-3">
                            <li class="list-group-item"><code>GET /api/v1/protocolos</code> - Listar protocolos</li>
                            <li class="list-group-item"><code>POST /api/v1/protocolos</code> - Criar protocolo</li>
                            <li class="list-group-item"><code>POST /api/v1/auth/login</code> - Login</li>
                            <li class="list-group-item"><code>GET /api/v1/dashboard</code> - Dashboard</li>
                            <li class="list-group-item"><code>POST /api/v1/providencias</code> - Criar providência</li>
                        </ul>
                        
                        <h6>Usuários de Teste:</h6>
                        <div class="table-responsive">
                            <table class="table table-sm">
                                <thead>
                                    <tr>
                                        <th>Email</th>
                                        <th>Senha</th>
                                        <th>Tipo</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>admin@gabinete.gov.br</td>
                                        <td>password</td>
                                        <td>Administrador</td>
                                    </tr>
                                    <tr>
                                        <td>joao@gabinete.gov.br</td>
                                        <td>password</td>
                                        <td>Assessor</td>
                                    </tr>
                                    <tr>
                                        <td>maria@gabinete.gov.br</td>
                                        <td>password</td>
                                        <td>Assessor</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="mt-4">
                            <a href="frontend/" class="btn btn-primary">Acessar Sistema Frontend</a>
                            <a href="api/" class="btn btn-outline-secondary">Testar APIs</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>

// =============================================================================
// CONFIGURAÇÃO DE INSTALAÇÃO (install.php)
// =============================================================================

<?php
// Script de instalação automática
require_once 'config/database.php';

try {
    $pdo = DatabaseConfig::getConnection();
    
    // Ler e executar script SQL
    $sql = file_get_contents('sql/create_database.sql');
    $statements = explode(';', $sql);
    
    foreach ($statements as $statement) {
        $statement = trim($statement);
        if (!empty($statement)) {
            $pdo->exec($statement);
        }
    }
    
    // Criar diretórios necessários
    $dirs = ['uploads', 'logs', 'temp'];
    foreach ($dirs as $dir) {
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }
    
    echo "✅ Sistema instalado com sucesso!\n";
    echo "📁 Diretórios criados\n";
    echo "🗄️ Banco de dados configurado\n";
    echo "👤 Usuários padrão criados\n";
    echo "\nAcesse: http://localhost/protocolo-digital/\n";
    
} catch (Exception $e) {
    echo "❌ Erro na instalação: " . $e->getMessage() . "\n";
}

// =============================================================================
// ARQUIVO .HTACCESS (para rewrite de URLs)
// =============================================================================

/*
RewriteEngine On

# Redirecionar para HTTPS (opcional)
# RewriteCond %{HTTPS} off
# RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# API Routes
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^api/v1/(.*)$ api/index.php [QSA,L]

# Frontend Routes (se necessário)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php [QSA,L]

# Configurações de segurança
<Files "*.php">
    Header set X-Content-Type-Options nosniff
    Header set X-Frame-Options SAMEORIGIN
    Header set X-XSS-Protection "1; mode=block"
</Files>

# Bloquear acesso a arquivos sensíveis
<FilesMatch "\.(sql|log|ini|conf)$">
    Order allow,deny
    Deny from all
</FilesMatch>
*/
?>