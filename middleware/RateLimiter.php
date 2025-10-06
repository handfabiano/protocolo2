<?php
/**
 * Rate Limiter
 * Previne abuso de API
 */

class RateLimiter {
    private static $storage = [];
    private static $maxAttempts;
    private static $decayMinutes;
    
    /**
     * Inicializa
     */
    private static function init() {
        if (empty(self::$maxAttempts)) {
            self::$maxAttempts = (int)($_ENV['RATE_LIMIT_MAX_ATTEMPTS'] ?? 60);
            self::$decayMinutes = (int)($_ENV['RATE_LIMIT_DECAY_MINUTES'] ?? 1);
        }
    }
    
    /**
     * Verificar rate limit
     * 
     * @param string $key Chave (IP ou user_id)
     * @return bool True se passou no limite
     */
    public static function attempt($key) {
        self::init();
        
        if (!self::isEnabled()) {
            return true;
        }
        
        $key = self::resolveKey($key);
        $attempts = self::getAttempts($key);
        
        if ($attempts >= self::$maxAttempts) {
            self::tooManyAttempts();
            return false;
        }
        
        self::incrementAttempts($key);
        return true;
    }
    
    /**
     * Limpar tentativas
     * 
     * @param string $key Chave
     */
    public static function clear($key) {
        $key = self::resolveKey($key);
        unset(self::$storage[$key]);
    }
    
    /**
     * Obter tentativas
     */
    private static function getAttempts($key) {
        if (!isset(self::$storage[$key])) {
            return 0;
        }
        
        $data = self::$storage[$key];
        
        // Verificar se expirou
        if ($data['expires'] < time()) {
            unset(self::$storage[$key]);
            return 0;
        }
        
        return $data['attempts'];
    }
    
    /**
     * Incrementar tentativas
     */
    private static function incrementAttempts($key) {
        $expires = time() + (self::$decayMinutes * 60);
        
        if (!isset(self::$storage[$key])) {
            self::$storage[$key] = [
                'attempts' => 1,
                'expires' => $expires
            ];
        } else {
            self::$storage[$key]['attempts']++;
        }
    }
    
    /**
     * Resolver chave
     */
    private static function resolveKey($key) {
        if ($key === 'ip') {
            return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        }
        
        return $key;
    }
    
    /**
     * Verificar se está habilitado
     */
    private static function isEnabled() {
        return ($_ENV['RATE_LIMIT_ENABLED'] ?? 'true') === 'true';
    }
    
    /**
     * Resposta de muitas tentativas
     */
    private static function tooManyAttempts() {
        http_response_code(429);
        header('Content-Type: application/json');
        header('Retry-After: ' . (self::$decayMinutes * 60));
        
        echo json_encode([
            'success' => false,
            'error' => 'Too Many Requests',
            'message' => 'Limite de requisições excedido. Tente novamente em ' . self::$decayMinutes . ' minuto(s).',
            'retry_after' => self::$decayMinutes * 60
        ]);
        
        Logger::warning('Rate limit excedido', [
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
        ]);
        
        exit;
    }
}