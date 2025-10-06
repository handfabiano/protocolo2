<?php
/**
 * Model de Usuário - VERSÃO OTIMIZADA
 */

require_once __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../utils/JWTHandler.php';

class Usuario {
    private $db;
    
    public function __construct() {
        $this->db = new Database();
    }
    
    /**
     * Autenticar usuário
     * ✅ Agora usa JWT real
     */
    public function autenticar($email, $senha) {
        try {
            $sql = "SELECT * FROM wp_usuarios WHERE email = ? AND ativo = 1";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$email]);
            
            $usuario = $stmt->fetch();
            
            if (!$usuario) {
                return [
                    'success' => false,
                    'message' => 'Usuário não encontrado ou inativo'
                ];
            }
            
            // Verifica senha
            if (!password_verify($senha, $usuario['senha'])) {
                // Log de tentativa falha
                $this->logTentativaFalha($email);
                
                return [
                    'success' => false,
                    'message' => 'Senha incorreta'
                ];
            }
            
            // Atualizar último login
            $this->atualizarUltimoLogin($usuario['id']);
            
            // ✅ Gerar tokens JWT (access + refresh)
            $payload = [
                'user_id' => $usuario['id'],
                'email' => $usuario['email'],
                'tipo' => $usuario['tipo'],
                'nome' => $usuario['nome']
            ];
            
            $accessToken = JWTHandler::encode($payload);
            $refreshToken = JWTHandler::createRefreshToken($payload);
            
            return [
                'success' => true,
                'access_token' => $accessToken,
                'refresh_token' => $refreshToken,
                'token_type' => 'Bearer',
                'expires_in' => $_ENV['JWT_EXPIRATION'] ?? 86400,
                'usuario' => [
                    'id' => $usuario['id'],
                    'nome' => $usuario['nome'],
                    'email' => $usuario['email'],
                    'tipo' => $usuario['tipo'],
                    'setor' => $usuario['setor']
                ]
            ];
            
        } catch (Exception $e) {
            error_log("Erro na autenticação: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao processar autenticação'
            ];
        }
    }
    
    /**
     * Validar token JWT
     * ✅ Agora usa JWTHandler
     */
    public function validarToken($token) {
        $payload = JWTHandler::decode($token);
        
        if ($payload === false) {
            return false;
        }
        
        // Buscar dados atualizados do usuário
        return $this->buscarPorId($payload['user_id']);
    }
    
    /**
     * Renovar token (refresh)
     */
    public function renovarToken($refreshToken) {
        if (!JWTHandler::isRefreshToken($refreshToken)) {
            return [
                'success' => false,
                'message' => 'Token de refresh inválido'
            ];
        }
        
        $payload = JWTHandler::decode($refreshToken);
        
        if ($payload === false) {
            return [
                'success' => false,
                'message' => 'Token expirado ou inválido'
            ];
        }
        
        // Gerar novo access token
        $newAccessToken = JWTHandler::encode($payload);
        
        return [
            'success' => true,
            'access_token' => $newAccessToken,
            'token_type' => 'Bearer',
            'expires_in' => $_ENV['JWT_EXPIRATION'] ?? 86400
        ];
    }
    
    /**
     * Criar usuário
     * ✅ Com validações melhoradas
     */
    public function criar($dados) {
        try {
            // Validações
            $erros = $this->validarDadosUsuario($dados);
            if (!empty($erros)) {
                return [
                    'success' => false,
                    'message' => 'Dados inválidos',
                    'errors' => $erros
                ];
            }
            
            // Verificar se email já existe
            if ($this->emailExiste($dados['email'])) {
                return [
                    'success' => false,
                    'message' => 'Email já cadastrado'
                ];
            }
            
            $sql = "INSERT INTO wp_usuarios (
                nome, email, senha, tipo, setor, telefone, ativo, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 1, NOW())";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $dados['nome'],
                $dados['email'],
                password_hash($dados['senha'], PASSWORD_DEFAULT, ['cost' => 12]),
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
    
    /**
     * Listar usuários
     * ✅ Com paginação
     */
    public function listar($page = 1, $perPage = 50, $filters = []) {
        try {
            $offset = ($page - 1) * $perPage;
            
            $sql = "SELECT id, nome, email, tipo, setor, telefone, ativo, 
                           created_at, ultimo_login 
                    FROM wp_usuarios 
                    WHERE 1=1";
            
            $params = [];
            
            // Filtros
            if (!empty($filters['tipo'])) {
                $sql .= " AND tipo = ?";
                $params[] = $filters['tipo'];
            }
            
            if (isset($filters['ativo'])) {
                $sql .= " AND ativo = ?";
                $params[] = $filters['ativo'];
            }
            
            if (!empty($filters['busca'])) {
                $sql .= " AND (nome LIKE ? OR email LIKE ?)";
                $busca = '%' . $filters['busca'] . '%';
                $params[] = $busca;
                $params[] = $busca;
            }
            
            // Total de registros
            $stmtCount = $this->db->prepare(str_replace('id, nome, email, tipo, setor, telefone, ativo, created_at, ultimo_login', 'COUNT(*) as total', $sql));
            $stmtCount->execute($params);
            $total = $stmtCount->fetch()['total'];
            
            // Paginação
            $sql .= " ORDER BY nome LIMIT ? OFFSET ?";
            $params[] = $perPage;
            $params[] = $offset;
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return [
                'success' => true,
                'data' => $stmt->fetchAll(),
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => $perPage,
                    'total' => $total,
                    'total_pages' => ceil($total / $perPage)
                ]
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao listar usuários: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao listar usuários'
            ];
        }
    }
    
    /**
     * Buscar por ID
     */
    public function buscarPorId($id) {
        $sql = "SELECT id, nome, email, tipo, setor, telefone, ativo, 
                       created_at, ultimo_login 
                FROM wp_usuarios 
                WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$id]);
        
        return $stmt->fetch();
    }
    
    /**
     * Atualizar usuário
     */
    public function atualizar($id, $dados) {
        try {
            $campos = [];
            $params = [];
            
            if (isset($dados['nome'])) {
                $campos[] = "nome = ?";
                $params[] = $dados['nome'];
            }
            
            if (isset($dados['email'])) {
                // Verificar se email já existe em outro usuário
                if ($this->emailExisteOutroUsuario($dados['email'], $id)) {
                    return [
                        'success' => false,
                        'message' => 'Email já cadastrado para outro usuário'
                    ];
                }
                $campos[] = "email = ?";
                $params[] = $dados['email'];
            }
            
            if (isset($dados['tipo'])) {
                $campos[] = "tipo = ?";
                $params[] = $dados['tipo'];
            }
            
            if (isset($dados['setor'])) {
                $campos[] = "setor = ?";
                $params[] = $dados['setor'];
            }
            
            if (isset($dados['telefone'])) {
                $campos[] = "telefone = ?";
                $params[] = $dados['telefone'];
            }
            
            if (isset($dados['ativo'])) {
                $campos[] = "ativo = ?";
                $params[] = $dados['ativo'];
            }
            
            if (isset($dados['senha']) && !empty($dados['senha'])) {
                $campos[] = "senha = ?";
                $params[] = password_hash($dados['senha'], PASSWORD_DEFAULT, ['cost' => 12]);
            }
            
            if (empty($campos)) {
                return [
                    'success' => false,
                    'message' => 'Nenhum campo para atualizar'
                ];
            }
            
            $campos[] = "updated_at = NOW()";
            $params[] = $id;
            
            $sql = "UPDATE wp_usuarios SET " . implode(', ', $campos) . " WHERE id = ?";
            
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
    
    /**
     * Excluir usuário (soft delete)
     */
    public function excluir($id) {
        try {
            // Não deletar, apenas desativar
            $sql = "UPDATE wp_usuarios SET ativo = 0, updated_at = NOW() WHERE id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            return [
                'success' => true,
                'message' => 'Usuário desativado com sucesso'
            ];
            
        } catch (Exception $e) {
            error_log("Erro ao excluir usuário: " . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Erro ao excluir usuário'
            ];
        }
    }
    
    // ===== MÉTODOS AUXILIARES =====
    
    private function validarDadosUsuario($dados) {
        $erros = [];
        
        if (empty($dados['nome']) || strlen($dados['nome']) < 3) {
            $erros['nome'] = 'Nome deve ter no mínimo 3 caracteres';
        }
        
        if (empty($dados['email']) || !filter_var($dados['email'], FILTER_VALIDATE_EMAIL)) {
            $erros['email'] = 'Email inválido';
        }
        
        if (empty($dados['senha']) || strlen($dados['senha']) < 6) {
            $erros['senha'] = 'Senha deve ter no mínimo 6 caracteres';
        }
        
        if (empty($dados['tipo']) || !in_array($dados['tipo'], ['admin', 'assessor', 'secretaria', 'vereador'])) {
            $erros['tipo'] = 'Tipo de usuário inválido';
        }
        
        return $erros;
    }
    
    private function emailExiste($email) {
        $sql = "SELECT COUNT(*) as total FROM wp_usuarios WHERE email = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$email]);
        return $stmt->fetch()['total'] > 0;
    }
    
    private function emailExisteOutroUsuario($email, $userId) {
        $sql = "SELECT COUNT(*) as total FROM wp_usuarios WHERE email = ? AND id != ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$email, $userId]);
        return $stmt->fetch()['total'] > 0;
    }
    
    private function atualizarUltimoLogin($userId) {
        $sql = "UPDATE wp_usuarios SET ultimo_login = NOW() WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId]);
    }
    
    private function logTentativaFalha($email) {
        error_log("Tentativa de login falha para: $email - IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    }
}