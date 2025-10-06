<?php
/**
 * Gerenciador de JWT
 * Centraliza toda lógica de tokens
 */

require_once __DIR__ . '/../vendor/autoload.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;
use Firebase\JWT\SignatureInvalidException;

class JWTHandler {
    private static $secret;
    private static $algorithm;
    private static $expiration;
    
    /**
     * Inicializa configurações
     */
    private static function init() {
        if (self::$secret === null) {
            self::$secret = $_ENV['JWT_SECRET'] ?? 'chave-padrao-insegura-mude-isso';
            self::$algorithm = $_ENV['JWT_ALGORITHM'] ?? 'HS256';
            self::$expiration = (int)($_ENV['JWT_EXPIRATION'] ?? 86400); // 24h
        }
    }
    
    /**
     * Gera token JWT
     * 
     * @param array $payload Dados do usuário
     * @return string Token JWT
     */
    public static function encode(array $payload) {
        self::init();
        
        $issuedAt = time();
        $expire = $issuedAt + self::$expiration;
        
        $tokenPayload = [
            'iat' => $issuedAt,           // Issued at
            'exp' => $expire,             // Expiration
            'nbf' => $issuedAt,           // Not before
            'jti' => self::generateJTI(), // JWT ID (único)
            'data' => $payload            // Dados do usuário
        ];
        
        return JWT::encode($tokenPayload, self::$secret, self::$algorithm);
    }
    
    /**
     * Decodifica e valida token JWT
     * 
     * @param string $token Token JWT
     * @return array|false Dados do token ou false se inválido
     */
    public static function decode($token) {
        self::init();
        
        try {
            $decoded = JWT::decode($token, new Key(self::$secret, self::$algorithm));
            return (array) $decoded->data;
            
        } catch (ExpiredException $e) {
            error_log("Token expirado: " . $e->getMessage());
            return false;
            
        } catch (SignatureInvalidException $e) {
            error_log("Token com assinatura inválida: " . $e->getMessage());
            return false;
            
        } catch (Exception $e) {
            error_log("Erro ao decodificar token: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Valida token
     * 
     * @param string $token Token JWT
     * @return bool True se válido
     */
    public static function validate($token) {
        return self::decode($token) !== false;
    }
    
    /**
     * Extrai token do header Authorization
     * 
     * @return string|null Token ou null
     */
    public static function extractFromHeader() {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        
        // Formato: Bearer <token>
        if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            return $matches[1];
        }
        
        return null;
    }
    
    /**
     * Gera ID único para o token
     * 
     * @return string
     */
    private static function generateJTI() {
        return bin2hex(random_bytes(16));
    }
    
    /**
     * Cria token de refresh (validade maior)
     * 
     * @param array $payload Dados do usuário
     * @return string Token de refresh
     */
    public static function createRefreshToken(array $payload) {
        self::init();
        
        $issuedAt = time();
        $expire = $issuedAt + (self::$expiration * 7); // 7x mais tempo
        
        $tokenPayload = [
            'iat' => $issuedAt,
            'exp' => $expire,
            'type' => 'refresh',
            'jti' => self::generateJTI(),
            'data' => $payload
        ];
        
        return JWT::encode($tokenPayload, self::$secret, self::$algorithm);
    }
    
    /**
     * Verifica se é token de refresh
     * 
     * @param string $token Token JWT
     * @return bool
     */
    public static function isRefreshToken($token) {
        self::init();
        
        try {
            $decoded = JWT::decode($token, new Key(self::$secret, self::$algorithm));
            return isset($decoded->type) && $decoded->type === 'refresh';
        } catch (Exception $e) {
            return false;
        }
    }
}