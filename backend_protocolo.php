<?php
/**
 * SISTEMA DE PROTOCOLO DIGITAL - BACK-END COMPLETO
 * Gabinete do Vereador Marcelo Nunes
 * 
 * Estrutura de arquivos:
 * /protocolo-digital/
 * ├── config/
 * │   ├── database.php
 * │   ├── constants.php
 * │   └── cors.php
 * ├── models/
 * │   ├── Database.php
 * │   ├── Protocolo.php
 * │   ├── Providencia.php
 * │   ├── Usuario.php
 * │   └── Anexo.php
 * ├── controllers/
 * │   ├── ProtocoloController.php
 * │   ├── ProvidenciaController.php
 * │   ├── UsuarioController.php
 * │   └── DashboardController.php
 * ├── api/
 * │   ├── v1/
 * │   │   ├── protocolos.php
 * │   │   ├── providencias.php
 * │   │   ├── usuarios.php
 * │   │   ├── dashboard.php
 * │   │   └── auth.php
 * │   └── index.php
 * ├── uploads/
 * ├── logs/
 * ├── sql/
 * │   └── create_database.sql
 * └── index.php
 */

// =============================================================================
// 1. CONFIGURAÇÃO DO BANCO DE DADOS (config/database.php)
// =============================================================================

class DatabaseConfig {
    private static $host = 'localhost';
    private static $dbname = 'protocolo_digital';
    private static $username = 'root';
    private static $password = '';
    private static $charset = 'utf8mb4';
    
    public static function getConnection() {
        try {
            $dsn = "mysql:host=" . self::$host . ";dbname=" . self::$dbname . ";charset=" . self::$charset;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
            ];
            
            return new PDO($dsn, self::$username, self::$password, $options);
        } catch (PDOException $e) {
            error_log("Database connection error: " . $e->getMessage());
            throw new Exception("Erro de conexão com o banco de dados");
        }
    }
}

// =============================================================================
// 2. CONSTANTES DO SISTEMA (config/constants.php)
// =============================================================================

define('PROTOCOLO_VERSION', '1.0.0');
define('BASE_PATH', __DIR__ . '/..');
define('UPLOAD_PATH', BASE_PATH . '/uploads');
define('LOG_PATH', BASE_PATH . '/logs');
define('MAX_FILE_SIZE', 20 * 1024 * 1024); // 20MB
define('ALLOWED_FILE_TYPES', ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'gif']);

// Status dos protocolos
define('STATUS_ENTRADA', 'entrada');
define('STATUS_DISTRIBUIDO', 'distribuido');
define('STATUS_PROVIDENCIA', 'providencia');
define('STATUS_RESPONDIDO', 'respondido');
define('STATUS_ARQUIVADO', 'arquivado');

// Prioridades
define('PRIORIDADE_BAIXA', 'baixa');
define('PRIORIDADE_MEDIA', 'media');
define('PRIORIDADE_ALTA', 'alta');
define('PRIORIDADE_URGENTE', 'urgente');

// Tipos de usuário
define('USER_ADMIN', 'admin');
define('USER_ASSESSOR', 'assessor');
define('USER_SECRETARIA', 'secretaria');
define('USER_VEREADOR', 'vereador');

// =============================================================================
// 3. CORS E HEADERS (config/cors.php)
// =============================================================================

function configurarCORS() {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Content-Type: application/json; charset=UTF-8");
    
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

// =============================================================================
// 4. CLASSE DATABASE (models/Database.php)
// =============================================================================

class Database {
    private $connection;
    
    public function __construct() {
        $this->connection = DatabaseConfig::getConnection();
    }
    
    public function getConnection() {
        return $this->connection;
    }
    
    public function beginTransaction() {
        return $this->connection->beginTransaction();
    }
    
    public function commit() {
        return $this->connection->commit();
    }
    
    public function rollback() {
        return $this->connection->rollback();
    }
    
    public function lastInsertId() {
        return $this->connection->lastInsertId();
    }
    
    public function prepare($sql) {
        return $this->connection->prepare($sql);
    }
    
    public function query($sql) {
        return $this->connection->query($sql);
    }
}

// =============================================================================
// 5. MODEL PROTOCOLO (models/Protocolo.php)
// =============================================================================

class Protocolo {
    private $db;
    
    public function __construct() {
        $this->db = new Database();
    }
    
    public function criar($dados) {
        try {
            $this->db->beginTransaction();
            
            // Gerar número do protocolo
            $numero_protocolo = $this->gerarNumeroProtocolo();
            
            $sql = "INSERT INTO wp_protocolos (
                numero_protocolo, natureza, tipo_documento, assunto, origem, destino,
                email_origem, telefone_origem, prioridade, confidencialidade, 
                exige_providencia, prazo_inicial, responsavel_atual, observacoes,
                user_cadastro, created_at, updated_at, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $numero_protocolo,
                $dados['natureza'],
                $dados['tipo_documento'],
                $dados['assunto'],
                $dados['origem'],
                $dados['destino'],
                $dados['email_origem'] ?? null,
                $dados['telefone_origem'] ?? null,
                $dados['prioridade'],
                $dados['confidencialidade'],
                $dados['exige_providencia'] ? 1 : 0,
                $dados['prazo_inicial'] ?? null,
                $dados['responsavel_atual'] ?? null,
                $dados['observacoes'] ?? null,
                $dados['user_cadastro'],
                STATUS_ENTRADA
            ]);
            
            $protocolo_id = $this->db->lastInsertId();
            
            // Registrar na timeline
            $this->registrarTimeline($protocolo_id, 'Protocolo cadastrado', 'Sistema cadastrou o protocolo', $dados['user_cadastro']);
            
            // Se exige providência, criar a primeira
            if ($dados['exige_providencia'] && !empty($dados['responsavel_atual'])) {
                $this->criarProvidenciaInicial($protocolo_id, $dados['responsavel_atual'], $dados['user_cadastro']);
            }
            
            $this->db->commit();
            
            return [
                'success' => true,
                'id' => $protocolo_id,
                'numero_protocolo' => $numero_protocolo,
                'message' => 'Protocolo cadastrado com sucesso'
            ];
            
        } catch (Exception $e) {
            $this->db->rollback();
            error_log("Erro ao criar protocolo: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao cadastrar protocolo: ' . $e->getMessage()
            ];
        }
    }
    
    public function listar($filtros = []) {
        $sql = "SELECT p.*, u.nome as responsavel_nome 
                FROM wp_protocolos p 
                LEFT JOIN wp_usuarios u ON p.responsavel_atual = u.id 
                WHERE 1=1";
        $params = [];
        
        if (!empty($filtros['status'])) {
            $sql .= " AND p.status = ?";
            $params[] = $filtros['status'];
        }
        
        if (!empty($filtros['prioridade'])) {
            $sql .= " AND p.prioridade = ?";
            $params[] = $filtros['prioridade'];
        }
        
        if (!empty($filtros['busca'])) {
            $sql .= " AND (p.numero_protocolo LIKE ? OR p.assunto LIKE ? OR p.origem LIKE ?)";
            $busca = '%' . $filtros['busca'] . '%';
            $params[] = $busca;
            $params[] = $busca;
            $params[] = $busca;
        }
        
        if (!empty($filtros['data_inicio'])) {
            $sql .= " AND DATE(p.created_at) >= ?";
            $params[] = $filtros['data_inicio'];
        }
        
        if (!empty($filtros['data_fim'])) {
            $sql .= " AND DATE(p.created_at) <= ?";
            $params[] = $filtros['data_fim'];
        }
        
        $sql .= " ORDER BY p.created_at DESC";
        
        if (!empty($filtros['limit'])) {
            $sql .= " LIMIT " . intval($filtros['limit']);
            if (!empty($filtros['offset'])) {
                $sql .= " OFFSET " . intval($filtros['offset']);
            }
        }
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        
        return $stmt->fetchAll();
    }
    
    public function buscarPorId($id) {
        $sql = "SELECT p.*, u.nome as responsavel_nome 
                FROM wp_protocolos p 
                LEFT JOIN wp_usuarios u ON p.responsavel_atual = u.id 
                WHERE p.id = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$id]);
        
        return $stmt->fetch();
    }
    
    public function atualizar($id, $dados) {
        try {
            $campos = [];
            $params = [];
            
            foreach ($dados as $campo => $valor) {
                if ($campo !== 'id') {
                    $campos[] = "$campo = ?";
                    $params[] = $valor;
                }
            }
            
            $params[] = $id;
            
            $sql = "UPDATE wp_protocolos SET " . implode(', ', $campos) . ", updated_at = NOW() WHERE id = ?";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return [
                'success' => true,
                'message' => 'Protocolo atualizado com sucesso'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao atualizar protocolo: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao atualizar protocolo'
            ];
        }
    }
    
    public function excluir($id) {
        try {
            $this->db->beginTransaction();
            
            // Excluir timeline
            $sql = "DELETE FROM wp_protocolo_timeline WHERE protocolo_id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            // Excluir providências
            $sql = "DELETE FROM wp_providencias WHERE protocolo_id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            // Excluir anexos
            $sql = "DELETE FROM wp_protocolo_anexos WHERE protocolo_id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            // Excluir vínculos
            $sql = "DELETE FROM wp_protocolo_vinculos WHERE protocolo_origem = ? OR protocolo_destino = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id, $id]);
            
            // Excluir protocolo
            $sql = "DELETE FROM wp_protocolos WHERE id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            $this->db->commit();
            
            return [
                'success' => true,
                'message' => 'Protocolo excluído com sucesso'
            ];
            
        } catch (Exception $e) {
            $this->db->rollback();
            error_log("Erro ao excluir protocolo: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao excluir protocolo'
            ];
        }
    }
    
    public function getTimeline($protocolo_id) {
        $sql = "SELECT t.*, u.nome as usuario_nome 
                FROM wp_protocolo_timeline t 
                LEFT JOIN wp_usuarios u ON t.usuario = u.id 
                WHERE t.protocolo_id = ? 
                ORDER BY t.data_acao ASC";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$protocolo_id]);
        
        return $stmt->fetchAll();
    }
    
    public function registrarTimeline($protocolo_id, $acao, $descricao, $usuario_id, $dados_anteriores = null) {
        $sql = "INSERT INTO wp_protocolo_timeline (
            protocolo_id, acao, descricao, usuario, data_acao, ip_address, dados_anteriores
        ) VALUES (?, ?, ?, ?, NOW(), ?, ?)";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            $protocolo_id,
            $acao,
            $descricao,
            $usuario_id,
            $_SERVER['REMOTE_ADDR'] ?? 'localhost',
            $dados_anteriores ? json_encode($dados_anteriores) : null
        ]);
        
        return $this->db->lastInsertId();
    }
    
    public function getEstatisticas() {
        $stats = [];
        
        // Total de protocolos
        $sql = "SELECT COUNT(*) as total FROM wp_protocolos";
        $stmt = $this->db->query($sql);
        $stats['total'] = $stmt->fetch()['total'];
        
        // Por status
        $sql = "SELECT status, COUNT(*) as quantidade FROM wp_protocolos GROUP BY status";
        $stmt = $this->db->query($sql);
        $stats['por_status'] = $stmt->fetchAll();
        
        // Por prioridade
        $sql = "SELECT prioridade, COUNT(*) as quantidade FROM wp_protocolos GROUP BY prioridade";
        $stmt = $this->db->query($sql);
        $stats['por_prioridade'] = $stmt->fetchAll();
        
        // Vencendo hoje
        $sql = "SELECT COUNT(*) as vencendo FROM wp_protocolos WHERE DATE(prazo_inicial) = CURDATE() AND status NOT IN ('respondido', 'arquivado')";
        $stmt = $this->db->query($sql);
        $stats['vencendo_hoje'] = $stmt->fetch()['vencendo'];
        
        // Urgentes
        $sql = "SELECT * FROM wp_protocolos WHERE prioridade IN ('alta', 'urgente') AND status NOT IN ('respondido', 'arquivado') ORDER BY created_at DESC LIMIT 10";
        $stmt = $this->db->query($sql);
        $stats['urgentes'] = $stmt->fetchAll();
        
        return $stats;
    }
    
    private function gerarNumeroProtocolo() {
        $ano = date('Y');
        
        // Buscar o último número do ano
        $sql = "SELECT MAX(CAST(SUBSTRING_INDEX(numero_protocolo, '/', 1) AS UNSIGNED)) as ultimo_numero 
                FROM wp_protocolos 
                WHERE YEAR(created_at) = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$ano]);
        $resultado = $stmt->fetch();
        
        $proximo_numero = ($resultado['ultimo_numero'] ?? 0) + 1;
        
        return sprintf('%04d/%d', $proximo_numero, $ano);
    }
    
    private function criarProvidenciaInicial($protocolo_id, $responsavel_id, $user_cadastro) {
        $providencia = new Providencia();
        return $providencia->criar([
            'protocolo_id' => $protocolo_id,
            'de_usuario' => $user_cadastro,
            'para_usuario' => $responsavel_id,
            'instrucao' => 'Protocolo distribuído para análise inicial',
            'status' => 'criada',
            'tipo' => 'distribuicao'
        ]);
    }
}

// =============================================================================
// 6. MODEL PROVIDÊNCIA (models/Providencia.php)
// =============================================================================

class Providencia {
    private $db;
    
    public function __construct() {
        $this->db = new Database();
    }
    
    public function criar($dados) {
        try {
            $this->db->beginTransaction();
            
            $sql = "INSERT INTO wp_providencias (
                protocolo_id, de_usuario, para_usuario, instrucao, prazo, 
                tipo, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $dados['protocolo_id'],
                $dados['de_usuario'],
                $dados['para_usuario'],
                $dados['instrucao'],
                $dados['prazo'] ?? null,
                $dados['tipo'] ?? 'geral',
                'criada'
            ]);
            
            $providencia_id = $this->db->lastInsertId();
            
            // Atualizar protocolo
            $protocolo = new Protocolo();
            $protocolo->atualizar($dados['protocolo_id'], [
                'responsavel_atual' => $dados['para_usuario'],
                'status' => STATUS_PROVIDENCIA
            ]);
            
            // Registrar na timeline
            $protocolo->registrarTimeline(
                $dados['protocolo_id'],
                'Providência criada',
                'Providência enviada para ' . $this->getNomeUsuario($dados['para_usuario']),
                $dados['de_usuario']
            );
            
            $this->db->commit();
            
            return [
                'success' => true,
                'id' => $providencia_id,
                'message' => 'Providência criada com sucesso'
            ];
            
        } catch (Exception $e) {
            $this->db->rollback();
            error_log("Erro ao criar providência: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao criar providência'
            ];
        }
    }
    
    public function listarPorProtocolo($protocolo_id) {
        $sql = "SELECT p.*, 
                u1.nome as de_usuario_nome,
                u2.nome as para_usuario_nome
                FROM wp_providencias p
                LEFT JOIN wp_usuarios u1 ON p.de_usuario = u1.id
                LEFT JOIN wp_usuarios u2 ON p.para_usuario = u2.id
                WHERE p.protocolo_id = ?
                ORDER BY p.created_at DESC";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$protocolo_id]);
        
        return $stmt->fetchAll();
    }
    
    public function listarPorUsuario($usuario_id, $status = null) {
        $sql = "SELECT p.*, prot.numero_protocolo, prot.assunto,
                u1.nome as de_usuario_nome
                FROM wp_providencias p
                LEFT JOIN wp_protocolos prot ON p.protocolo_id = prot.id
                LEFT JOIN wp_usuarios u1 ON p.de_usuario = u1.id
                WHERE p.para_usuario = ?";
        
        $params = [$usuario_id];
        
        if ($status) {
            $sql .= " AND p.status = ?";
            $params[] = $status;
        }
        
        $sql .= " ORDER BY p.created_at DESC";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        
        return $stmt->fetchAll();
    }
    
    public function atualizar($id, $dados) {
        try {
            $campos = [];
            $params = [];
            
            foreach ($dados as $campo => $valor) {
                if ($campo !== 'id') {
                    $campos[] = "$campo = ?";
                    $params[] = $valor;
                }
            }
            
            $params[] = $id;
            
            $sql = "UPDATE wp_providencias SET " . implode(', ', $campos) . ", updated_at = NOW() WHERE id = ?";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return [
                'success' => true,
                'message' => 'Providência atualizada com sucesso'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao atualizar providência: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao atualizar providência'
            ];
        }
    }
    
    public function receberProvidencia($id, $usuario_id) {
        $dados = [
            'status' => 'recebida',
            'data_recebimento' => date('Y-m-d H:i:s')
        ];
        
        $resultado = $this->atualizar($id, $dados);
        
        if ($resultado['success']) {
            // Registrar na timeline
            $providencia = $this->buscarPorId($id);
            $protocolo = new Protocolo();
            $protocolo->registrarTimeline(
                $providencia['protocolo_id'],
                'Providência recebida',
                'Providência recebida pelo usuário',
                $usuario_id
            );
        }
        
        return $resultado;
    }
    
    public function iniciarProvidencia($id, $usuario_id) {
        $dados = [
            'status' => 'em_andamento',
            'data_inicio' => date('Y-m-d H:i:s')
        ];
        
        $resultado = $this->atualizar($id, $dados);
        
        if ($resultado['success']) {
            $providencia = $this->buscarPorId($id);
            $protocolo = new Protocolo();
            $protocolo->registrarTimeline(
                $providencia['protocolo_id'],
                'Providência iniciada',
                'Usuário iniciou a execução da providência',
                $usuario_id
            );
        }
        
        return $resultado;
    }
    
    public function concluirProvidencia($id, $observacoes, $usuario_id) {
        $dados = [
            'status' => 'concluida',
            'data_conclusao' => date('Y-m-d H:i:s'),
            'observacoes' => $observacoes
        ];
        
        $resultado = $this->atualizar($id, $dados);
        
        if ($resultado['success']) {
            $providencia = $this->buscarPorId($id);
            $protocolo = new Protocolo();
            $protocolo->registrarTimeline(
                $providencia['protocolo_id'],
                'Providência concluída',
                'Providência concluída: ' . $observacoes,
                $usuario_id
            );
            
            // Verificar se todas as providências do protocolo foram concluídas
            $this->verificarConclusaoProtocolo($providencia['protocolo_id']);
        }
        
        return $resultado;
    }
    
    public function buscarPorId($id) {
        $sql = "SELECT p.*, 
                u1.nome as de_usuario_nome,
                u2.nome as para_usuario_nome,
                prot.numero_protocolo, prot.assunto
                FROM wp_providencias p
                LEFT JOIN wp_usuarios u1 ON p.de_usuario = u1.id
                LEFT JOIN wp_usuarios u2 ON p.para_usuario = u2.id
                LEFT JOIN wp_protocolos prot ON p.protocolo_id = prot.id
                WHERE p.id = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$id]);
        
        return $stmt->fetch();
    }
    
    private function getNomeUsuario($usuario_id) {
        $sql = "SELECT nome FROM wp_usuarios WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$usuario_id]);
        $resultado = $stmt->fetch();
        
        return $resultado ? $resultado['nome'] : 'Usuário #' . $usuario_id;
    }
    
    private function verificarConclusaoProtocolo($protocolo_id) {
        $sql = "SELECT COUNT(*) as pendentes FROM wp_providencias 
                WHERE protocolo_id = ? AND status NOT IN ('concluida', 'cancelada')";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$protocolo_id]);
        $resultado = $stmt->fetch();
        
        if ($resultado['pendentes'] == 0) {
            $protocolo = new Protocolo();
            $protocolo->atualizar($protocolo_id, ['status' => STATUS_RESPONDIDO]);
            $protocolo->registrarTimeline(
                $protocolo_id,
                'Protocolo respondido',
                'Todas as providências foram concluídas',
                null
            );
        }
    }
}

// =============================================================================
// 7. MODEL USUÁRIO (models/Usuario.php)
// =============================================================================

class Usuario {
    private $db;
    
    public function __construct() {
        $this->db = new Database();
    }
    
    public function autenticar($email, $senha) {
        $sql = "SELECT * FROM wp_usuarios WHERE email = ? AND ativo = 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$email]);
        
        $usuario = $stmt->fetch();
        
        if ($usuario && password_verify($senha, $usuario['senha'])) {
            // Atualizar último login
            $this->atualizarUltimoLogin($usuario['id']);
            
            // Gerar token JWT (simplificado)
            $token = $this->gerarToken($usuario);
            
            return [
                'success' => true,
                'token' => $token,
                'usuario' => [
                    'id' => $usuario['id'],
                    'nome' => $usuario['nome'],
                    'email' => $usuario['email'],
                    'tipo' => $usuario['tipo'],
                    'setor' => $usuario['setor']
                ]
            ];
        }
        
        return [
            'success' => false,
            'message' => 'Email ou senha inválidos'
        ];
    }
    
    public function criar($dados) {
        try {
            $sql = "INSERT INTO wp_usuarios (
                nome, email, senha, tipo, setor, telefone, ativo, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, 1, NOW(), NOW())";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $dados['nome'],
                $dados['email'],
                password_hash($dados['senha'], PASSWORD_DEFAULT),
                $dados['tipo'],
                $dados['setor'] ?? null,
                $dados['telefone'] ?? null
            ]);
            
            return [
                'success' => true,
                'id' => $this->db->lastInsertId(),
                'message' => 'Usuário criado com sucesso'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao criar usuário: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao criar usuário'
            ];
        }
    }
    
    public function listar() {
        $sql = "SELECT id, nome, email, tipo, setor, telefone, ativo, created_at, ultimo_login 
                FROM wp_usuarios 
                ORDER BY nome";
        
        $stmt = $this->db->query($sql);
        return $stmt->fetchAll();
    }
    
    public function buscarPorId($id) {
        $sql = "SELECT id, nome, email, tipo, setor, telefone, ativo, created_at, ultimo_login 
                FROM wp_usuarios 
                WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$id]);
        
        return $stmt->fetch();
    }
    
    public function atualizar($id, $dados) {
        try {
            $campos = [];
            $params = [];
            
            foreach ($dados as $campo => $valor) {
                if ($campo !== 'id' && $campo !== 'senha') {
                    $campos[] = "$campo = ?";
                    $params[] = $valor;
                }
            }
            
            if (isset($dados['senha']) && !empty($dados['senha'])) {
                $campos[] = "senha = ?";
                $params[] = password_hash($dados['senha'], PASSWORD_DEFAULT);
            }
            
            $params[] = $id;
            
            $sql = "UPDATE wp_usuarios SET " . implode(', ', $campos) . ", updated_at = NOW() WHERE id = ?";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return [
                'success' => true,
                'message' => 'Usuário atualizado com sucesso'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao atualizar usuário: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao atualizar usuário'
            ];
        }
    }
    
    public function validarToken($token) {
        // Implementação simplificada de validação de token
        // Em produção, usar biblioteca JWT apropriada
        $dados = base64_decode($token);
        $info = json_decode($dados, true);
        
        if ($info && isset($info['user_id']) && isset($info['exp'])) {
            if ($info['exp'] > time()) {
                return $this->buscarPorId($info['user_id']);
            }
        }
        
        return false;
    }
    
    private function gerarToken($usuario) {
        // Token simplificado - em produção usar JWT library
        $payload = [
            'user_id' => $usuario['id'],
            'email' => $usuario['email'],
            'tipo' => $usuario['tipo'],
            'exp' => time() + (24 * 60 * 60) // 24 horas
        ];
        
        return base64_encode(json_encode($payload));
    }
    
    private function atualizarUltimoLogin($usuario_id) {
        $sql = "UPDATE wp_usuarios SET ultimo_login = NOW() WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$usuario_id]);
    }
}

// =============================================================================
// 8. MODEL ANEXO (models/Anexo.php)
// =============================================================================

class Anexo {
    private $db;
    
    public function __construct() {
        $this->db = new Database();
    }
    
    public function salvar($protocolo_id, $arquivo, $usuario_id) {
        try {
            $nome_original = $arquivo['name'];
            $extensao = strtolower(pathinfo($nome_original, PATHINFO_EXTENSION));
            
            // Validar extensão
            if (!in_array($extensao, ALLOWED_FILE_TYPES)) {
                return [
                    'success' => false,
                    'message' => 'Tipo de arquivo não permitido'
                ];
            }
            
            // Validar tamanho
            if ($arquivo['size'] > MAX_FILE_SIZE) {
                return [
                    'success' => false,
                    'message' => 'Arquivo muito grande. Máximo 20MB'
                ];
            }
            
            // Gerar nome único
            $nome_arquivo = $protocolo_id . '_' . time() . '_' . uniqid() . '.' . $extensao;
            $caminho_completo = UPLOAD_PATH . '/' . $nome_arquivo;
            
            // Criar diretório se não existir
            if (!is_dir(UPLOAD_PATH)) {
                mkdir(UPLOAD_PATH, 0755, true);
            }
            
            // Mover arquivo
            if (move_uploaded_file($arquivo['tmp_name'], $caminho_completo)) {
                // Calcular hash MD5
                $hash_md5 = md5_file($caminho_completo);
                
                // Salvar no banco
                $sql = "INSERT INTO wp_protocolo_anexos (
                    protocolo_id, nome_arquivo, nome_original, tipo_arquivo, 
                    caminho, tamanho, hash_md5, uploaded_by, upload_date
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())";
                
                $stmt = $this->db->prepare($sql);
                $stmt->execute([
                    $protocolo_id,
                    $nome_arquivo,
                    $nome_original,
                    $arquivo['type'],
                    $caminho_completo,
                    $arquivo['size'],
                    $hash_md5,
                    $usuario_id
                ]);
                
                $anexo_id = $this->db->lastInsertId();
                
                // Registrar na timeline
                $protocolo = new Protocolo();
                $protocolo->registrarTimeline(
                    $protocolo_id,
                    'Anexo adicionado',
                    'Arquivo anexado: ' . $nome_original,
                    $usuario_id
                );
                
                return [
                    'success' => true,
                    'id' => $anexo_id,
                    'nome_arquivo' => $nome_arquivo,
                    'message' => 'Arquivo anexado com sucesso'
                ];
            }
            
            return [
                'success' => false,
                'message' => 'Erro ao mover o arquivo'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao salvar anexo: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao salvar anexo'
            ];
        }
    }
    
    public function listarPorProtocolo($protocolo_id) {
        $sql = "SELECT a.*, u.nome as uploaded_by_nome
                FROM wp_protocolo_anexos a
                LEFT JOIN wp_usuarios u ON a.uploaded_by = u.id
                WHERE a.protocolo_id = ?
                ORDER BY a.upload_date DESC";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$protocolo_id]);
        
        return $stmt->fetchAll();
    }
    
    public function buscarPorId($id) {
        $sql = "SELECT * FROM wp_protocolo_anexos WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$id]);
        
        return $stmt->fetch();
    }
    
    public function excluir($id, $usuario_id) {
        try {
            $anexo = $this->buscarPorId($id);
            
            if (!$anexo) {
                return [
                    'success' => false,
                    'message' => 'Anexo não encontrado'
                ];
            }
            
            // Excluir arquivo físico
            if (file_exists($anexo['caminho'])) {
                unlink($anexo['caminho']);
            }
            
            // Excluir do banco
            $sql = "DELETE FROM wp_protocolo_anexos WHERE id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            // Registrar na timeline
            $protocolo = new Protocolo();
            $protocolo->registrarTimeline(
                $anexo['protocolo_id'],
                'Anexo removido',
                'Arquivo removido: ' . $anexo['nome_original'],
                $usuario_id
            );
            
            return [
                'success' => true,
                'message' => 'Anexo excluído com sucesso'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao excluir anexo: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao excluir anexo'
            ];
        }
    }
}

// =============================================================================
// 9. CONTROLLER PROTOCOLO (controllers/ProtocoloController.php)
// =============================================================================

class ProtocoloController {
    private $protocolo;
    private $anexo;
    
    public function __construct() {
        $this->protocolo = new Protocolo();
        $this->anexo = new Anexo();
    }
    
    public function criar() {
        try {
            $dados = json_decode(file_get_contents('php://input'), true);
            
            // Validar dados obrigatórios
            $required = ['natureza', 'tipo_documento', 'assunto', 'origem', 'destino', 'prioridade', 'user_cadastro'];
            foreach ($required as $field) {
                if (empty($dados[$field])) {
                    throw new Exception("Campo obrigatório: $field");
                }
            }
            
            $resultado = $this->protocolo->criar($dados);
            
            http_response_code($resultado['success'] ? 201 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
    
    public function listar() {
        try {
            $filtros = $_GET;
            $protocolos = $this->protocolo->listar($filtros);
            
            echo json_encode([
                'success' => true,
                'data' => $protocolos
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao listar protocolos'
            ]);
        }
    }
    
    public function buscar($id) {
        try {
            $protocolo = $this->protocolo->buscarPorId($id);
            
            if (!$protocolo) {
                http_response_code(404);
                echo json_encode([
                    'success' => false,
                    'message' => 'Protocolo não encontrado'
                ]);
                return;
            }
            
            // Buscar timeline
            $timeline = $this->protocolo->getTimeline($id);
            
            // Buscar anexos
            $anexos = $this->anexo->listarPorProtocolo($id);
            
            echo json_encode([
                'success' => true,
                'data' => [
                    'protocolo' => $protocolo,
                    'timeline' => $timeline,
                    'anexos' => $anexos
                ]
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao buscar protocolo'
            ]);
        }
    }
    
    public function atualizar($id) {
        try {
            $dados = json_decode(file_get_contents('php://input'), true);
            $resultado = $this->protocolo->atualizar($id, $dados);
            
            http_response_code($resultado['success'] ? 200 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
    
    public function excluir($id) {
        try {
            $resultado = $this->protocolo->excluir($id);
            
            http_response_code($resultado['success'] ? 200 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
    
    public function estatisticas() {
        try {
            $stats = $this->protocolo->getEstatisticas();
            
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
    
    public function uploadAnexo($protocolo_id) {
        try {
            if (!isset($_FILES['arquivo'])) {
                throw new Exception('Nenhum arquivo enviado');
            }
            
            $usuario_id = $_POST['usuario_id'] ?? null;
            if (!$usuario_id) {
                throw new Exception('ID do usuário é obrigatório');
            }
            
            $resultado = $this->anexo->salvar($protocolo_id, $_FILES['arquivo'], $usuario_id);
            
            http_response_code($resultado['success'] ? 201 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
}

// =============================================================================
// 10. CONTROLLER PROVIDÊNCIA (controllers/ProvidenciaController.php)
// =============================================================================

class ProvidenciaController {
    private $providencia;
    
    public function __construct() {
        $this->providencia = new Providencia();
    }
    
    public function criar() {
        try {
            $dados = json_decode(file_get_contents('php://input'), true);
            
            // Validar dados obrigatórios
            $required = ['protocolo_id', 'de_usuario', 'para_usuario', 'instrucao'];
            foreach ($required as $field) {
                if (empty($dados[$field])) {
                    throw new Exception("Campo obrigatório: $field");
                }
            }
            
            $resultado = $this->providencia->criar($dados);
            
            http_response_code($resultado['success'] ? 201 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
    
    public function listarPorUsuario($usuario_id) {
        try {
            $status = $_GET['status'] ?? null;
            $providencias = $this->providencia->listarPorUsuario($usuario_id, $status);
            
            echo json_encode([
                'success' => true,
                'data' => $providencias
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao listar providências'
            ]);
        }
    }
    
    public function receber($id) {
        try {
            $dados = json_decode(file_get_contents('php://input'), true);
            $usuario_id = $dados['usuario_id'] ?? null;
            
            if (!$usuario_id) {
                throw new Exception('ID do usuário é obrigatório');
            }
            
            $resultado = $this->providencia->receberProvidencia($id, $usuario_id);
            
            http_response_code($resultado['success'] ? 200 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
    
    public function iniciar($id) {
        try {
            $dados = json_decode(file_get_contents('php://input'), true);
            $usuario_id = $dados['usuario_id'] ?? null;
            
            if (!$usuario_id) {
                throw new Exception('ID do usuário é obrigatório');
            }
            
            $resultado = $this->providencia->iniciarProvidencia($id, $usuario_id);
            
            http_response_code($resultado['success'] ? 200 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
    
    public function concluir($id) {
        try {
            $dados = json_decode(file_get_contents('php://input'), true);
            $usuario_id = $dados['usuario_id'] ?? null;
            $observacoes = $dados['observacoes'] ?? '';
            
            if (!$usuario_id) {
                throw new Exception('ID do usuário é obrigatório');
            }
            
            $resultado = $this->providencia->concluirProvidencia($id, $observacoes, $usuario_id);
            
            http_response_code($resultado['success'] ? 200 : 400);
            echo json_encode($resultado);
            
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }
}

// =============================================================================
// SCRIPTS SQL PARA CRIAÇÃO DO BANCO (sql/create_database.sql)
// =============================================================================

/*
CREATE DATABASE protocolo_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE protocolo_digital;

-- Tabela de usuários
CREATE TABLE wp_usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('admin', 'assessor', 'secretaria', 'vereador') NOT NULL,
    setor VARCHAR(100),
    telefone VARCHAR(20),
    ativo BOOLEAN DEFAULT TRUE,
    ultimo_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_tipo (tipo)
);

-- Tabela principal de protocolos
CREATE TABLE wp_protocolos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_protocolo VARCHAR(20) UNIQUE NOT NULL,
    natureza ENUM('entrada', 'saida', 'interno') NOT NULL,
    tipo_documento VARCHAR(50) NOT NULL,
    assunto TEXT NOT NULL,
    origem VARCHAR(255) NOT NULL,
    destino VARCHAR(255) NOT NULL,
    email_origem VARCHAR(255),
    telefone_origem VARCHAR(20),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('entrada', 'distribuido', 'providencia', 'respondido', 'arquivado') DEFAULT 'entrada',
    prioridade ENUM('baixa', 'media', 'alta', 'urgente') DEFAULT 'media',
    confidencialidade ENUM('publica', 'restrita', 'confidencial', 'secreta') DEFAULT 'publica',
    exige_providencia BOOLEAN DEFAULT FALSE,
    prazo_inicial DATE NULL,
    responsavel_atual INT,
    observacoes TEXT,
    user_cadastro INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_numero_protocolo (numero_protocolo),
    INDEX idx_data_cadastro (data_cadastro),
    INDEX idx_status (status),
    INDEX idx_prioridade (prioridade),
    INDEX idx_responsavel (responsavel_atual),
    FOREIGN KEY (responsavel_atual) REFERENCES wp_usuarios(id),
    FOREIGN KEY (user_cadastro) REFERENCES wp_usuarios(id)
);

-- Tabela de providências
CREATE TABLE wp_providencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo_id INT NOT NULL,
    de_usuario INT NOT NULL,
    para_usuario INT NOT NULL,
    status ENUM('criada', 'recebida', 'em_andamento', 'concluida', 'cancelada') DEFAULT 'criada',
    prazo DATE NULL,
    instrucao TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'geral',
    data_recebimento TIMESTAMP NULL,
    data_inicio TIMESTAMP NULL,
    data_conclusao TIMESTAMP NULL,
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_protocolo (protocolo_id),
    INDEX idx_para_usuario (para_usuario),
    INDEX idx_status (status),
    FOREIGN KEY (protocolo_id) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (de_usuario) REFERENCES wp_usuarios(id),
    FOREIGN KEY (para_usuario) REFERENCES wp_usuarios(id)
);

-- Tabela de anexos
CREATE TABLE wp_protocolo_anexos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo_id INT NOT NULL,
    nome_arquivo VARCHAR(255) NOT NULL,
    nome_original VARCHAR(255) NOT NULL,
    tipo_arquivo VARCHAR(100),
    caminho VARCHAR(500) NOT NULL,
    tamanho INT NOT NULL,
    hash_md5 VARCHAR(32),
    ocr_text TEXT,
    uploaded_by INT NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_protocolo (protocolo_id),
    FOREIGN KEY (protocolo_id) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES wp_usuarios(id)
);

-- Tabela de vínculos entre protocolos
CREATE TABLE wp_protocolo_vinculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo_origem INT NOT NULL,
    protocolo_destino INT NOT NULL,
    tipo_vinculo ENUM('relacionado', 'anexo', 'resposta', 'complemento') NOT NULL,
    criado_por INT NOT NULL,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_origem (protocolo_origem),
    INDEX idx_destino (protocolo_destino),
    FOREIGN KEY (protocolo_origem) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (protocolo_destino) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (criado_por) REFERENCES wp_usuarios(id)
);

-- Tabela de timeline/auditoria
CREATE TABLE wp_protocolo_timeline (
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo_id INT NOT NULL,
    acao VARCHAR(100) NOT NULL,
    descricao TEXT,
    usuario INT,
    data_acao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    dados_anteriores JSON,
    INDEX idx_protocolo (protocolo_id),
    INDEX idx_data_acao (data_acao),
    FOREIGN KEY (protocolo_id) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario) REFERENCES wp_usuarios(id)
);

-- Inserir usuário administrador padrão
INSERT INTO wp_usuarios (nome, email, senha, tipo) VALUES 
('Administrador', 'admin@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Inserir usuários de exemplo
INSERT INTO wp_usuarios (nome, email, senha, tipo, setor) VALUES 
('João Silva', 'joao@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'assessor', 'Assessoria Legislativa'),
('Maria Santos', 'maria@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'assessor', 'Assessoria Técnica'),
('Secretaria Gabinete', 'secretaria@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'secretaria', 'Secretaria'),
('Vereador Marcelo Nunes', 'marcelo@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'vereador', 'Gabinete');
*/

// =============================================================================
// API ENDPOINTS (api/v1/protocolos.php)
// =============================================================================

/*
require_once '../../config/cors.php';
require_once '../../config/database.php';
require_once '../../config/constants.php';
require_once '../../models/Database.php';
require_once '../../models/Protocolo.php';
require_once '../../models/Anexo.php';
require_once '../../controllers/ProtocoloController.php';

configurarCORS();

$controller = new ProtocoloController();
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path_parts = explode('/', trim($path, '/'));

// Extrair ID se presente na URL
$id = isset($path_parts[4]) ? intval($path_parts[4]) : null;

switch ($method) {
    case 'GET':
        if ($id) {
            if (isset($_GET['action']) && $_GET['action'] === 'estatisticas') {
                $controller->estatisticas();
            } else {
                $controller->buscar($id);
            }
        } elseif (isset($_GET['action']) && $_GET['action'] === 'estatisticas') {
            $controller->estatisticas();
        } else {
            $controller->listar();
        }
        break;
        
    case 'POST':
        if ($id && isset($_GET['action']) && $_GET['action'] === 'upload') {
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
*/

// =============================================================================
// INSTALAÇÃO E CONFIGURAÇÃO
// =============================================================================

echo "
=============================================================================
INSTALAÇÃO DO SISTEMA DE PROTOCOLO DIGITAL
=============================================================================

1. CONFIGURAÇÃO DO WAMP:
   - Copie todos os arquivos para: C:/wamp64/www/protocolo-digital/
   - Acesse: http://localhost/phpmyadmin
   - Crie o banco: protocolo_digital
   - Execute o script SQL em: sql/create_database.sql

2. ESTRUTURA DE PASTAS:
   protocolo-digital/
   ├── config/           # Configurações
   ├── models/           # Models/Classes
   ├── controllers/      # Controllers
   ├── api/v1/          # Endpoints da API
   ├── uploads/         # Arquivos anexados
   ├── logs/            # Logs do sistema
   └── sql/             # Scripts SQL

3. CONFIGURAÇÃO:
   - Edite config/database.php com suas credenciais
   - Ajuste as constantes em config/constants.php
   - Configure permissões da pasta uploads/

4. ENDPOINTS DA API:
   GET    /api/v1/protocolos              # Listar protocolos
   POST   /api/v1/protocolos              # Criar protocolo
   GET    /api/v1/protocolos/{id}         # Buscar protocolo
   PUT    /api/v1/protocolos/{id}         # Atualizar protocolo
   DELETE /api/v1/protocolos/{id}         # Excluir protocolo
   GET    /api/v1/protocolos?action=stats # Estatísticas
   
   POST   /api/v1/providencias            # Criar providência
   GET    /api/v1/providencias/usuario/{id} # Listar por usuário
   PUT    /api/v1/providencias/{id}/receber # Receber providência
   PUT    /api/v1/providencias/{id}/iniciar # Iniciar providência
   PUT    /api/v1/providencias/{id}/concluir # Concluir providência
   
   POST   /api/v1/auth/login              # Login
   POST   /api/v1/auth/logout             # Logout
   GET    /api/v1/auth/me                 # Dados do usuário logado

5. USUÁRIOS PADRÃO:
   admin@gabinete.gov.br / password
   joao@gabinete.gov.br / password
   maria@gabinete.gov.br / password

6. TESTES:
   - Acesse: http://localhost/protocolo-digital/
   - Use Postman para testar APIs
   - Verifique logs em: logs/

=============================================================================
Sistema criado para o Gabinete do Vereador Marcelo Nunes
Versão: 1.0.0
=============================================================================
";
?>