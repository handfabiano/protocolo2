<?php
/**
 * Script de Instalação do Banco de Dados
 * Execute APENAS UMA VEZ
 */

require_once __DIR__ . '/../config/database.php';

header('Content-Type: text/html; charset=UTF-8');

echo "<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Instalação - Sistema de Protocolo</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f7fa;
        }
        .box {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            margin: 20px 0;
        }
        .success { border-left: 4px solid #10b981; }
        .error { border-left: 4px solid #ef4444; }
        .info { border-left: 4px solid #3b82f6; }
        h1 { color: #1e293b; }
        h2 { color: #475569; font-size: 18px; margin-top: 20px; }
        .step { 
            background: #f8fafc; 
            padding: 10px; 
            margin: 10px 0; 
            border-radius: 4px;
        }
        .ok { color: #10b981; font-weight: bold; }
        .fail { color: #ef4444; font-weight: bold; }
        code {
            background: #1e293b;
            color: #f8fafc;
            padding: 2px 6px;
            border-radius: 3px;
        }
    </style>
</head>
<body>
    <h1>🚀 Instalação do Sistema de Protocolo Municipal</h1>
";

try {
    echo "<div class='box info'>";
    echo "<h2>📊 Configurações do Banco de Dados</h2>";
    echo "<p><strong>Banco:</strong> u320952164_protocolo2</p>";
    echo "<p><strong>Usuário:</strong> u320952164_protocolo2</p>";
    echo "<p><strong>Data:</strong> " . date('d/m/Y H:i:s') . "</p>";
    echo "</div>";
    
    // TESTE DE CONEXÃO
    echo "<div class='box'>";
    echo "<h2>1️⃣ Testando Conexão...</h2>";
    
    $pdo = DatabaseConfig::getConnection();
    
    echo "<div class='step ok'>✅ Conexão estabelecida com sucesso!</div>";
    echo "</div>";
    
    // CRIAR TABELAS
    echo "<div class='box'>";
    echo "<h2>2️⃣ Criando Tabelas...</h2>";
    
    // Tabela de usuários
    $sql = "CREATE TABLE IF NOT EXISTS wp_usuarios (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($sql);
    echo "<div class='step ok'>✅ Tabela wp_usuarios criada</div>";
    
    // Tabela de protocolos
    $sql = "CREATE TABLE IF NOT EXISTS wp_protocolos (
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
        INDEX idx_numero (numero_protocolo),
        INDEX idx_status (status),
        INDEX idx_prioridade (prioridade)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($sql);
    echo "<div class='step ok'>✅ Tabela wp_protocolos criada</div>";
    
    // Tabela de providências
    $sql = "CREATE TABLE IF NOT EXISTS wp_providencias (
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
        INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($sql);
    echo "<div class='step ok'>✅ Tabela wp_providencias criada</div>";
    
    // Tabela de timeline
    $sql = "CREATE TABLE IF NOT EXISTS wp_protocolo_timeline (
        id INT AUTO_INCREMENT PRIMARY KEY,
        protocolo_id INT NOT NULL,
        acao VARCHAR(100) NOT NULL,
        descricao TEXT,
        usuario INT,
        data_acao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ip_address VARCHAR(45),
        dados_anteriores JSON,
        INDEX idx_protocolo (protocolo_id),
        INDEX idx_data (data_acao)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($sql);
    echo "<div class='step ok'>✅ Tabela wp_protocolo_timeline criada</div>";
    
    // Tabela de anexos
    $sql = "CREATE TABLE IF NOT EXISTS wp_protocolo_anexos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        protocolo_id INT NOT NULL,
        nome_arquivo VARCHAR(255) NOT NULL,
        nome_original VARCHAR(255) NOT NULL,
        tipo_arquivo VARCHAR(100),
        caminho VARCHAR(500) NOT NULL,
        tamanho INT NOT NULL,
        hash_md5 VARCHAR(32),
        uploaded_by INT NOT NULL,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_protocolo (protocolo_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($sql);
    echo "<div class='step ok'>✅ Tabela wp_protocolo_anexos criada</div>";
    
    echo "</div>";
    
    // INSERIR USUÁRIO ADMIN
    echo "<div class='box'>";
    echo "<h2>3️⃣ Criando Usuário Administrador...</h2>";
    
    // Verificar se já existe
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM wp_usuarios WHERE tipo = 'admin'");
    $result = $stmt->fetch();
    
    if ($result['total'] == 0) {
        $senhaHash = password_hash('admin123', PASSWORD_DEFAULT);
        
        $sql = "INSERT INTO wp_usuarios (nome, email, senha, tipo, setor) VALUES 
                ('Administrador do Sistema', 'admin@gabinete.gov.br', ?, 'admin', 'Administração')";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$senhaHash]);
        
        echo "<div class='step ok'>✅ Usuário administrador criado</div>";
        echo "<div class='step info'>";
        echo "<strong>📧 Email:</strong> admin@gabinete.gov.br<br>";
        echo "<strong>🔑 Senha:</strong> admin123<br>";
        echo "<em>⚠️ ALTERE A SENHA após o primeiro login!</em>";
        echo "</div>";
    } else {
        echo "<div class='step ok'>✅ Usuário administrador já existe</div>";
    }
    
    echo "</div>";
    
    // CRIAR DIRETÓRIOS
    echo "<div class='box'>";
    echo "<h2>4️⃣ Criando Diretórios...</h2>";
    
    $diretorios = ['uploads', 'logs', 'backups', 'temp'];
    
    foreach ($diretorios as $dir) {
        $caminho = __DIR__ . '/../' . $dir;
        
        if (!is_dir($caminho)) {
            if (mkdir($caminho, 0755, true)) {
                echo "<div class='step ok'>✅ Diretório /$dir criado</div>";
            } else {
                echo "<div class='step fail'>❌ Erro ao criar /$dir</div>";
            }
        } else {
            echo "<div class='step ok'>✅ Diretório /$dir já existe</div>";
        }
    }
    
    echo "</div>";
    
    // VERIFICAÇÃO FINAL
    echo "<div class='box success'>";
    echo "<h2>🎉 Instalação Concluída!</h2>";
    echo "<p>✅ Banco de dados configurado com sucesso!</p>";
    echo "<p>✅ Tabelas criadas</p>";
    echo "<p>✅ Usuário administrador criado</p>";
    echo "<p>✅ Diretórios preparados</p>";
    echo "<hr>";
    echo "<h3>🚀 Próximos Passos:</h3>";
    echo "<ol>";
    echo "<li>Acesse o sistema: <a href='../index.html' target='_blank'><strong>Abrir Sistema</strong></a></li>";
    echo "<li>Faça login com <code>admin@gabinete.gov.br</code> / <code>admin123</code></li>";
    echo "<li><strong>IMPORTANTE:</strong> Altere a senha do admin imediatamente!</li>";
    echo "<li><strong>SEGURANÇA:</strong> Delete este arquivo (<code>install/setup.php</code>) após a instalação!</li>";
    echo "</ol>";
    echo "</div>";
    
} catch (PDOException $e) {
    echo "<div class='box error'>";
    echo "<h2>❌ Erro na Instalação</h2>";
    echo "<p><strong>Erro:</strong> " . htmlspecialchars($e->getMessage()) . "</p>";
    echo "<h3>Possíveis Soluções:</h3>";
    echo "<ul>";
    echo "<li>Verifique se as credenciais em <code>config/database.php</code> estão corretas</li>";
    echo "<li>Confirme se o banco <code>u320952164_protocolo2</code> foi criado</li>";
    echo "<li>Verifique se o usuário tem permissões adequadas</li>";
    echo "<li>Entre em contato com o suporte da hospedagem se o erro persistir</li>";
    echo "</ul>";
    echo "</div>";
}

echo "</body></html>";
?>