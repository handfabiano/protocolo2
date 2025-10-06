<?php
/**
 * Middleware de Autenticação
 * Valida JWT em todas as rotas protegidas
 */

require_once __DIR__ . '/../utils/JWTHandler.php';
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../models/Usuario.php';

class AuthMiddleware {
    /**
     * Verificar autenticação
     * 
     * @return array|false Dados do usuário ou false
     */
    public static function check() {
        // Extrair token do header
        $token = JWTHandler::extractFromHeader();
        
        if (!$token) {
            self::unauthorized('Token não fornecido');
            return false;
        }
        
        // Validar token
        $payload = JWTHandler::decode($token);
        
        if ($payload === false) {
            self::unauthorized('Token inválido ou expirado');
            return false;
        }
        
        // Buscar usuário atualizado
        $usuario = new Usuario();
        $userData = $usuario->buscarPorId($payload['user_id']);
        
        if (!$userData || !$userData['ativo']) {
            self::unauthorized('Usuário inválido ou inativo');
            return false;
        }
        
        // Adicionar dados do usuário ao request global
        $GLOBALS['current_user'] = $userData;
        
        return $userData;
    }
    
    /**
     * Verificar se usuário tem permissão
     * 
     * @param array $roles Tipos permitidos
     * @return bool
     */
    public static function hasRole(array $roles) {
        $user = self::check();
        
        if (!$user) {
            return false;
        }
        
        if (!in_array($user['tipo'], $roles)) {
            self::forbidden('Sem permissão para esta ação');
            return false;
        }
        
        return true;
    }
    
    /**
     * Apenas admin
     */
    public static function adminOnly() {
        return self::hasRole(['admin']);
    }
    
    /**
     * Retorna usuário atual
     * 
     * @return array|null
     */
    public static function user() {
        return $GLOBALS['current_user'] ?? null;
    }
    
    /**
     * Resposta 401 Unauthorized
     */
    private static function unauthorized($message) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => false,
            'error' => 'Unauthorized',
            'message' => $message
        ]);
        
        Logger::warning('Acesso não autorizado', [
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            'uri' => $_SERVER['REQUEST_URI'] ?? 'unknown'
        ]);
        
        exit;
    }
    
    /**
     * Resposta 403 Forbidden
     */
    private static function forbidden($message) {
        http_response_code(403);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => false,
            'error' => 'Forbidden',
            'message' => $message
        ]);
        
        Logger::warning('Acesso proibido', [
            'user_id' => self::user()['id'] ?? 'unknown',
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            'uri' => $_SERVER['REQUEST_URI'] ?? 'unknown'
        ]);
        
        exit;
    }
}