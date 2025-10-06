<?php
/**
 * Configuração do Banco de Dados
 * Agora usando variáveis de ambiente (.env)
 */

require_once __DIR__ . '/../vendor/autoload.php';

use Dotenv\Dotenv;

// Carregar variáveis de ambiente
if (file_exists(__DIR__ . '/../.env')) {
    $dotenv = Dotenv::createImmutable(__DIR__ . '/..');
    $dotenv->load();
}

class DatabaseConfig {
    private static $instance = null;
    private static $connection = null;
    
    // Configurações do .env
    private static function getHost() {
        return $_ENV['DB_HOST'] ?? 'localhost';
    }
    
    private static function getDbName() {
        return $_ENV['DB_NAME'] ?? '';
    }
    
    private static function getUsername() {
        return $_ENV['DB_USER'] ?? '';
    }
    
    private static function getPassword() {
        return $_ENV['DB_PASS'] ?? '';
    }
    
    private static function getCharset() {
        return $_ENV['DB_CHARSET'] ?? 'utf8mb4';
    }
    
    /**
     * Singleton - Uma única conexão
     */
    public static function getConnection() {
        if (self::$connection === null) {
            self::connect();
        }
        return self::$connection;
    }
    
    /**
     * Estabelece conexão
     */
    private static function connect() {
        try {
            $dsn = sprintf(
                "mysql:host=%s;dbname=%s;charset=%s",
                self::getHost(),
                self::getDbName(),
                self::getCharset()
            );
            
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_PERSISTENT => true, // ✅ Conexão persistente (performance)
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
            ];
            
            self::$connection = new PDO(
                $dsn,
                self::getUsername(),
                self::getPassword(),
                $options
            );
            
            // Log de sucesso (apenas em dev)
            if (self::isDebugMode()) {
                error_log("✅ Conexão com banco estabelecida: " . self::getDbName());
            }
            
        } catch (PDOException $e) {
            self::handleConnectionError($e);
        }
    }
    
    /**
     * Trata erros de conexão
     */
    private static function handleConnectionError(PDOException $e) {
        // Log detalhado do erro
        error_log("❌ Erro de conexão DB: " . $e->getMessage());
        
        // Em produção, não mostra detalhes
        if (self::isDebugMode()) {
            die("Erro de conexão: " . $e->getMessage());
        } else {
            die("Erro ao conectar ao banco de dados. Contate o administrador.");
        }
    }
    
    /**
     * Verifica se está em modo debug
     */
    private static function isDebugMode() {
        return ($_ENV['APP_DEBUG'] ?? 'false') === 'true';
    }
    
    /**
     * Testa a conexão
     */
    public static function test() {
        try {
            $conn = self::getConnection();
            $stmt = $conn->query("SELECT 1");
            
            return [
                'success' => true,
                'message' => 'Conexão estabelecida com sucesso!',
                'database' => self::getDbName(),
                'host' => self::getHost()
            ];
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }
    
    /**
     * Fecha a conexão
     */
    public static function disconnect() {
        self::$connection = null;
    }
}