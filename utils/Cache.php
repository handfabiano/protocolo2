<?php
/**
 * Sistema de Cache Simples
 * Usa arquivos (pode evoluir para Redis depois)
 */

class Cache {
    private static $cacheDir;
    private static $ttl;
    
    /**
     * Inicializa cache
     */
    private static function init() {
        if (self::$cacheDir === null) {
            self::$cacheDir = __DIR__ . '/../cache/';
            self::$ttl = (int)($_ENV['CACHE_TTL'] ?? 3600); // 1 hora padrão
            
            // Criar diretório se não existir
            if (!is_dir(self::$cacheDir)) {
                mkdir(self::$cacheDir, 0755, true);
            }
        }
    }
    
    /**
     * Salvar no cache
     * 
     * @param string $key Chave
     * @param mixed $value Valor
     * @param int|null $ttl Tempo de vida (segundos)
     * @return bool
     */
    public static function set($key, $value, $ttl = null) {
        self::init();
        
        $ttl = $ttl ?? self::$ttl;
        $filename = self::getFilename($key);
        
        $data = [
            'expires' => time() + $ttl,
            'value' => $value
        ];
        
        return file_put_contents($filename, serialize($data)) !== false;
    }
    
    /**
     * Buscar do cache
     * 
     * @param string $key Chave
     * @param mixed $default Valor padrão se não encontrar
     * @return mixed
     */
    public static function get($key, $default = null) {
        self::init();
        
        $filename = self::getFilename($key);
        
        if (!file_exists($filename)) {
            return $default;
        }
        
        $data = unserialize(file_get_contents($filename));
        
        // Verificar se expirou
        if ($data['expires'] < time()) {
            self::delete($key);
            return $default;
        }
        
        return $data['value'];
    }
    
    /**
     * Verificar se existe no cache
     * 
     * @param string $key Chave
     * @return bool
     */
    public static function has($key) {
        return self::get($key) !== null;
    }
    
    /**
     * Deletar do cache
     * 
     * @param string $key Chave
     * @return bool
     */
    public static function delete($key) {
        self::init();
        
        $filename = self::getFilename($key);
        
        if (file_exists($filename)) {
            return unlink($filename);
        }
        
        return false;
    }
    
    /**
     * Limpar todo o cache
     * 
     * @return bool
     */
    public static function clear() {
        self::init();
        
        $files = glob(self::$cacheDir . '*.cache');
        
        foreach ($files as $file) {
            unlink($file);
        }
        
        return true;
    }
    
    /**
     * Lembrar (get ou set)
     * 
     * @param string $key Chave
     * @param callable $callback Função para gerar valor
     * @param int|null $ttl Tempo de vida
     * @return mixed
     */
    public static function remember($key, callable $callback, $ttl = null) {
        $value = self::get($key);
        
        if ($value !== null) {
            return $value;
        }
        
        $value = $callback();
        self::set($key, $value, $ttl);
        
        return $value;
    }
    
    /**
     * Gera nome do arquivo
     * 
     * @param string $key Chave
     * @return string
     */
    private static function getFilename($key) {
        return self::$cacheDir . md5($key) . '.cache';
    }
}