<?php
/**
 * Sistema de Logging Profissional
 * Usa Monolog
 */

require_once __DIR__ . '/../vendor/autoload.php';

use Monolog\Logger as MonologLogger;
use Monolog\Handler\StreamHandler;
use Monolog\Handler\RotatingFileHandler;
use Monolog\Formatter\LineFormatter;

class Logger {
    private static $logger = null;
    
    /**
     * Inicializa logger
     */
    private static function init() {
        if (self::$logger === null) {
            $logPath = $_ENV['LOG_PATH'] ?? __DIR__ . '/../logs/';
            $logLevel = $_ENV['LOG_LEVEL'] ?? 'error';
            
            // Criar diretório se não existir
            if (!is_dir($logPath)) {
                mkdir($logPath, 0755, true);
            }
            
            // Criar logger
            self::$logger = new MonologLogger('protocolo');
            
            // Handler com rotação diária
            $handler = new RotatingFileHandler(
                $logPath . 'protocolo.log',
                7, // Manter 7 dias
                self::getMonologLevel($logLevel)
            );
            
            // Formato customizado
            $formatter = new LineFormatter(
                "[%datetime%] %channel%.%level_name%: %message% %context%\n",
                "Y-m-d H:i:s"
            );
            
            $handler->setFormatter($formatter);
            self::$logger->pushHandler($handler);
        }
    }
    
    /**
     * Log de INFO
     */
    public static function info($message, array $context = []) {
        self::init();
        self::$logger->info($message, $context);
    }
    
    /**
     * Log de WARNING
     */
    public static function warning($message, array $context = []) {
        self::init();
        self::$logger->warning($message, $context);
    }
    
    /**
     * Log de ERROR
     */
    public static function error($message, array $context = []) {
        self::init();
        self::$logger->error($message, $context);
    }
    
    /**
     * Log de DEBUG
     */
    public static function debug($message, array $context = []) {
        self::init();
        self::$logger->debug($message, $context);
    }
    
    /**
     * Log de CRITICAL
     */
    public static function critical($message, array $context = []) {
        self::init();
        self::$logger->critical($message, $context);
    }
    
    /**
     * Converte nível para Monolog
     */
    private static function getMonologLevel($level) {
        $levels = [
            'debug' => MonologLogger::DEBUG,
            'info' => MonologLogger::INFO,
            'warning' => MonologLogger::WARNING,
            'error' => MonologLogger::ERROR,
            'critical' => MonologLogger::CRITICAL
        ];
        
        return $levels[strtolower($level)] ?? MonologLogger::ERROR;
    }
}