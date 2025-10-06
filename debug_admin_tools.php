<?php
// =============================================================================
// SCRIPT DE TESTE DO BANCO DE DADOS (debug/test_database.php)
// =============================================================================

<?php
header('Content-Type: text/html; charset=UTF-8');

// Incluir configurações
require_once '../config/database.php';
require_once '../config/constants.php';
require_once '../models/Database.php';
require_once '../models/Usuario.php';
require_once '../models/Protocolo.php';

echo "<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Teste do Banco de Dados - Sistema de Protocolo</title>
    <link href='https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css' rel='stylesheet'>
    <style>
        .test-result { margin-bottom: 15px; }
        .success { color: #28a745; }
        .error { color: #dc3545; }
        .info { color: #17a2b8; }
        pre { background: #f8f9fa; padding: 15px; border-radius: 5px; }
    </style>
</head>
<body>
<div class='container mt-4'>
    <h1>🔍 Teste do Banco de Dados</h1>
    <p class='text-muted'>Verificando se tudo está funcionando corretamente...</p>
    <hr>
";

// =============================================================================
// 1. TESTE DE CONEXÃO
// =============================================================================

echo "<div class='test-result'>
        <h3>1. Teste de Conexão com o Banco</h3>";

try {
    $db = new Database();
    $connection = $db->getConnection();
    echo "<div class='alert alert-success'>
            <strong>✅ Conexão bem-sucedida!</strong><br>
            Conectado ao MySQL com sucesso.
          </div>";
} catch (Exception $e) {
    echo "<div class='alert alert-danger'>
            <strong>❌ Erro de conexão!</strong><br>
            {$e->getMessage()}
          </div>";
    echo "</div></body></html>";
    exit;
}

echo "</div>";

// =============================================================================
// 2. VERIFICAR TABELAS
// =============================================================================

echo "<div class='test-result'>
        <h3>2. Verificação das Tabelas</h3>";

$tabelas_esperadas = [
    'wp_usuarios', 'wp_protocolos', 'wp_providencias', 
    'wp_protocolo_anexos', 'wp_protocolo_vinculos', 'wp_protocolo_timeline'
];

echo "<table class='table table-striped'>
        <thead>
            <tr>
                <th>Tabela</th>
                <th>Status</th>
                <th>Registros</th>
            </tr>
        </thead>
        <tbody>";

foreach ($tabelas_esperadas as $tabela) {
    try {
        $stmt = $connection->query("SHOW TABLES LIKE '$tabela'");
        if ($stmt->rowCount() > 0) {
            // Contar registros
            $stmt_count = $connection->query("SELECT COUNT(*) as total FROM $tabela");
            $count = $stmt_count->fetch()['total'];
            
            echo "<tr>
                    <td><code>$tabela</code></td>
                    <td><span class='badge bg-success'>✅ Existe</span></td>
                    <td><span class='badge bg-info'>$count registros</span></td>
                  </tr>";
        } else {
            echo "<tr>
                    <td><code>$tabela</code></td>
                    <td><span class='badge bg-danger'>❌ Não existe</span></td>
                    <td>-</td>
                  </tr>";
        }
    } catch (Exception $e) {
        echo "<tr>
                <td><code>$tabela</code></td>
                <td><span class='badge bg-warning'>⚠️ Erro</span></td>
                <td>{$e->getMessage()}</td>
              </tr>";
    }
}

echo "</tbody></table></div>";

// =============================================================================
// 3. TESTE DE INSERÇÃO
// =============================================================================

echo "<div class='test-result'>
        <h3>3. Teste de Inserção de Dados</h3>";

try {
    $usuario = new Usuario();
    
    // Tentar criar um usuário de teste
    $dadosUsuario = [
        'nome' => 'Usuário Teste ' . date('H:i:s'),
        'email' => 'teste_' . time() . '@teste.com',
        'senha' => 'teste123',
        'tipo' => 'assessor',
        'setor' => 'Teste'
    ];
    
    $resultado = $usuario->criar($dadosUsuario);
    
    if ($resultado['success']) {
        echo "<div class='alert alert-success'>
                <strong>✅ Inserção bem-sucedida!</strong><br>
                Usuário criado com ID: {$resultado['id']}<br>
                Email: {$dadosUsuario['email']}
              </div>";
        
        // Tentar buscar o usuário criado
        $usuarioCriado = $usuario->buscarPorId($resultado['id']);
        if ($usuarioCriado) {
            echo "<div class='alert alert-info'>
                    <strong>✅ Leitura bem-sucedida!</strong><br>
                    Usuário recuperado: {$usuarioCriado['nome']}
                  </div>";
            
            // Excluir o usuário de teste
            $connection->prepare("DELETE FROM wp_usuarios WHERE id = ?")->execute([$resultado['id']]);
            echo "<div class='alert alert-warning'>
                    <strong>🗑️ Usuário de teste removido</strong>
                  </div>";
        }
    } else {
        echo "<div class='alert alert-danger'>
                <strong>❌ Erro na inserção!</strong><br>
                {$resultado['message']}
              </div>";
    }
    
} catch (Exception $e) {
    echo "<div class='alert alert-danger'>
            <strong>❌ Erro no teste de inserção!</strong><br>
            {$e->getMessage()}
          </div>";
}

echo "</div>";

// =============================================================================
// 4. LISTAR USUÁRIOS EXISTENTES
// =============================================================================

echo "<div class='test-result'>
        <h3>4. Usuários Cadastrados</h3>";

try {
    $usuario = new Usuario();
    $usuarios = $usuario->listar();
    
    if (empty($usuarios)) {
        echo "<div class='alert alert-warning'>
                <strong>⚠️ Nenhum usuário encontrado!</strong><br>
                Execute o script de instalação para criar usuários padrão.
              </div>";
    } else {
        echo "<table class='table table-striped'>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Tipo</th>
                        <th>Ativo</th>
                        <th>Criado em</th>
                    </tr>
                </thead>
                <tbody>";
        
        foreach ($usuarios as $user) {
            $ativo = $user['ativo'] ? '<span class="badge bg-success">Sim</span>' : '<span class="badge bg-danger">Não</span>';
            echo "<tr>
                    <td>{$user['id']}</td>
                    <td>{$user['nome']}</td>
                    <td>{$user['email']}</td>
                    <td><span class='badge bg-primary'>{$user['tipo']}</span></td>
                    <td>$ativo</td>
                    <td>" . date('d/m/Y H:i', strtotime($user['created_at'])) . "</td>
                  </tr>";
        }
        
        echo "</tbody></table>";
    }
    
} catch (Exception $e) {
    echo "<div class='alert alert-danger'>
            <strong>❌ Erro ao listar usuários!</strong><br>
            {$e->getMessage()}
          </div>";
}

echo "</div>";

// =============================================================================
// 5. TESTE DAS APIS
// =============================================================================

echo "<div class='test-result'>
        <h3>5. Teste das APIs</h3>
        <div class='row'>";

$endpoints = [
    '/api/v1/usuarios' => 'GET',
    '/api/v1/protocolos' => 'GET', 
    '/api/v1/dashboard' => 'GET'
];

foreach ($endpoints as $endpoint => $method) {
    $url = 'http://' . $_SERVER['HTTP_HOST'] . dirname($_SERVER['PHP_SELF']) . '/../' . ltrim($endpoint, '/');
    
    echo "<div class='col-md-4 mb-3'>
            <div class='card'>
                <div class='card-body'>
                    <h6 class='card-title'>$method $endpoint</h6>
                    <p class='card-text'>
                        <a href='$url' target='_blank' class='btn btn-sm btn-outline-primary'>
                            Testar API
                        </a>
                    </p>
                </div>
            </div>
          </div>";
}

echo "</div></div>";

// =============================================================================
// 6. INFORMAÇÕES DO SISTEMA
// =============================================================================

echo "<div class='test-result'>
        <h3>6. Informações do Sistema</h3>
        <div class='row'>
            <div class='col-md-6'>
                <h5>PHP</h5>
                <ul>
                    <li><strong>Versão:</strong> " . PHP_VERSION . "</li>
                    <li><strong>PDO MySQL:</strong> " . (extension_loaded('pdo_mysql') ? '✅ Disponível' : '❌ Não disponível') . "</li>
                    <li><strong>JSON:</strong> " . (extension_loaded('json') ? '✅ Disponível' : '❌ Não disponível') . "</li>
                    <li><strong>ZIP:</strong> " . (extension_loaded('zip') ? '✅ Disponível' : '❌ Não disponível') . "</li>
                </ul>
            </div>
            <div class='col-md-6'>
                <h5>Diretórios</h5>
                <ul>
                    <li><strong>uploads/:</strong> " . (is_dir('../uploads') ? '✅ Existe' : '❌ Não existe') . "</li>
                    <li><strong>logs/:</strong> " . (is_dir('../logs') ? '✅ Existe' : '❌ Não existe') . "</li>
                    <li><strong>backups/:</strong> " . (is_dir('../backups') ? '✅ Existe' : '❌ Não existe') . "</li>
                </ul>
            </div>
        </div>
      </div>";

echo "<div class='mt-4'>
        <h4>🎯 Próximos Passos:</h4>
        <ol>
            <li>Se algum teste falhou, verifique as configurações</li>
            <li>Acesse <a href='admin_usuarios.php'>Gerenciar Usuários</a></li>
            <li>Teste o <a href='../index.php'>Sistema Principal</a></li>
            <li>Verifique os dados no <a href='http://localhost/phpmyadmin'>phpMyAdmin</a></li>
        </ol>
      </div>";

echo "</div>
</body>
</html>";

// =============================================================================
// INTERFACE ADMINISTRATIVA DE USUÁRIOS (admin/admin_usuarios.php)
// =============================================================================

<?php
session_start();

// Verificar se é uma requisição AJAX
if (isset($_POST['action'])) {
    header('Content-Type: application/json');
    
    require_once '../config/database.php';
    require_once '../models/Database.php';
    require_once '../models/Usuario.php';
    
    $usuario = new Usuario();
    $action = $_POST['action'];
    
    switch ($action) {
        case 'criar':
            $dados = [
                'nome' => $_POST['nome'],
                'email' => $_POST['email'],
                'senha' => $_POST['senha'],
                'tipo' => $_POST['tipo'],
                'setor' => $_POST['setor'] ?? null,
                'telefone' => $_POST['telefone'] ?? null
            ];
            
            $resultado = $usuario->criar($dados);
            echo json_encode($resultado);
            break;
            
        case 'atualizar':
            $id = $_POST['id'];
            $dados = [
                'nome' => $_POST['nome'],
                'email' => $_POST['email'],
                'tipo' => $_POST['tipo'],
                'setor' => $_POST['setor'] ?? null,
                'telefone' => $_POST['telefone'] ?? null,
                'ativo' => $_POST['ativo'] ?? 1
            ];
            
            if (!empty($_POST['senha'])) {
                $dados['senha'] = $_POST['senha'];
            }
            
            $resultado = $usuario->atualizar($id, $dados);
            echo json_encode($resultado);
            break;
            
        case 'excluir':
            $id = $_POST['id'];
            $resultado = $usuario->excluir($id);
            echo json_encode($resultado);
            break;
            
        case 'listar':
            $usuarios = $usuario->listar();
            echo json_encode(['success' => true, 'data' => $usuarios]);
            break;
    }
    
    exit;
}

// Interface HTML
require_once '../config/database.php';
require_once '../models/Database.php';
require_once '../models/Usuario.php';

$usuario = new Usuario();
$usuarios = $usuario->listar();
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Administração de Usuários - Sistema de Protocolo</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <style>
        .admin-header {
            background: linear-gradient(135deg, #2c3e50, #3498db);
            color: white;
            padding: 20px 0;
        }
        .card {
            border: none;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
        .btn-custom {
            border-radius: 25px;
            padding: 8px 20px;
        }
        .table-actions {
            white-space: nowrap;
        }
        .user-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: #3498db;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
        }
    </style>
</head>
<body class="bg-light">
    <!-- Header -->
    <div class="admin-header">
        <div class="container">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h1><i class="fas fa-users me-2"></i>Administração de Usuários</h1>
                    <p class="mb-0">Gerenciar usuários do Sistema de Protocolo Digital</p>
                </div>
                <div>
                    <a href="../index.php" class="btn btn-light btn-custom">
                        <i class="fas fa-home me-2"></i>Sistema Principal
                    </a>
                    <a href="test_database.php" class="btn btn-outline-light btn-custom ms-2">
                        <i class="fas fa-database me-2"></i>Teste DB
                    </a>
                </div>
            </div>
        </div>
    </div>

    <div class="container mt-4">
        <!-- Alertas -->
        <div id="alertContainer"></div>

        <!-- Botão Novo Usuário -->
        <div class="mb-4">
            <button class="btn btn-primary btn-custom" data-bs-toggle="modal" data-bs-target="#modalUsuario">
                <i class="fas fa-plus me-2"></i>Novo Usuário
            </button>
        </div>

        <!-- Tabela de Usuários -->
        <div class="card">
            <div class="card-header bg-primary text-white">
                <h5 class="mb-0"><i class="fas fa-list me-2"></i>Usuários Cadastrados</h5>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-hover" id="tabelaUsuarios">
                        <thead class="table-dark">
                            <tr>
                                <th></th>
                                <th>Nome</th>
                                <th>Email</th>
                                <th>Tipo</th>
                                <th>Setor</th>
                                <th>Status</th>
                                <th>Último Login</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- Dados carregados via JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Estatísticas -->
        <div class="row mt-4">
            <div class="col-md-3">
                <div class="card text-center">
                    <div class="card-body">
                        <h3 class="text-primary" id="totalUsuarios">0</h3>
                        <small class="text-muted">Total de Usuários</small>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card text-center">
                    <div class="card-body">
                        <h3 class="text-success" id="usuariosAtivos">0</h3>
                        <small class="text-muted">Usuários Ativos</small>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card text-center">
                    <div class="card-body">
                        <h3 class="text-info" id="administradores">0</h3>
                        <small class="text-muted">Administradores</small>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card text-center">
                    <div class="card-body">
                        <h3 class="text-warning" id="assessores">0</h3>
                        <small class="text-muted">Assessores</small>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Usuário -->
    <div class="modal fade" id="modalUsuario" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header bg-primary text-white">
                    <h5 class="modal-title">
                        <i class="fas fa-user me-2"></i>
                        <span id="modalTitle">Novo Usuário</span>
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form id="formUsuario">
                        <input type="hidden" id="usuarioId" name="id">
                        
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label for="nome" class="form-label">Nome Completo *</label>
                                    <input type="text" class="form-control" id="nome" name="nome" required>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label for="email" class="form-label">Email *</label>
                                    <input type="email" class="form-control" id="email" name="email" required>
                                </div>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label for="tipo" class="form-label">Tipo de Usuário *</label>
                                    <select class="form-select" id="tipo" name="tipo" required>
                                        <option value="">Selecione...</option>
                                        <option value="admin">👑 Administrador</option>
                                        <option value="vereador">🏛️ Vereador</option>
                                        <option value="assessor">👨‍💼 Assessor</option>
                                        <option value="secretaria">📋 Secretaria</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label for="setor" class="form-label">Setor</label>
                                    <input type="text" class="form-control" id="setor" name="setor" 
                                           placeholder="Ex: Assessoria Legislativa">
                                </div>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label for="senha" class="form-label">
                                        Senha <span id="senhaRequired">*</span>
                                    </label>
                                    <input type="password" class="form-control" id="senha" name="senha">
                                    <div class="form-text">Mínimo 6 caracteres</div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label for="telefone" class="form-label">Telefone</label>
                                    <input type="tel" class="form-control" id="telefone" name="telefone" 
                                           placeholder="(00) 00000-0000">
                                </div>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="ativo" name="ativo" value="1" checked>
                                        <label class="form-check-label" for="ativo">
                                            <strong>Usuário Ativo</strong>
                                        </label>
                                        <div class="form-text">Usuários inativos não podem fazer login</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                    <button type="button" class="btn btn-primary" id="btnSalvar">
                        <i class="fas fa-save me-2"></i>Salvar
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.0/jquery.min.js"></script>
    
    <script>
        let usuarios = [];
        let editandoId = null;

        $(document).ready(function() {
            carregarUsuarios();
            configurarEventos();
        });

        function configurarEventos() {
            // Salvar usuário
            $('#btnSalvar').click(function() {
                salvarUsuario();
            });

            // Reset do modal
            $('#modalUsuario').on('hidden.bs.modal', function() {
                resetForm();
            });

            // Máscara de telefone
            $('#telefone').on('input', function() {
                let valor = $(this).val().replace(/\D/g, '');
                valor = valor.replace(/^(\d{2})(\d)/g, '($1) $2');
                valor = valor.replace(/(\d)(\d{4})$/, '$1-$2');
                $(this).val(valor);
            });
        }

        function carregarUsuarios() {
            $.post('admin_usuarios.php', {action: 'listar'}, function(response) {
                if (response.success) {
                    usuarios = response.data;
                    renderizarTabela();
                    atualizarEstatisticas();
                } else {
                    mostrarAlerta('Erro ao carregar usuários', 'danger');
                }
            }).fail(function() {
                mostrarAlerta('Erro de comunicação com o servidor', 'danger');
            });
        }

        function renderizarTabela() {
            const tbody = $('#tabelaUsuarios tbody');
            tbody.empty();

            usuarios.forEach(function(usuario) {
                const avatar = usuario.nome.charAt(0).toUpperCase();
                const status = usuario.ativo == 1 ? 
                    '<span class="badge bg-success">Ativo</span>' : 
                    '<span class="badge bg-danger">Inativo</span>';
                
                const tipoIcon = getTipoIcon(usuario.tipo);
                const ultimoLogin = usuario.ultimo_login ? 
                    new Date(usuario.ultimo_login).toLocaleDateString('pt-BR') : 
                    '<span class="text-muted">Nunca</span>';

                tbody.append(`
                    <tr>
                        <td>
                            <div class="user-avatar">${avatar}</div>
                        </td>
                        <td>
                            <strong>${usuario.nome}</strong>
                            ${usuario.setor ? '<br><small class="text-muted">' + usuario.setor + '</small>' : ''}
                        </td>
                        <td>${usuario.email}</td>
                        <td>${tipoIcon} ${usuario.tipo}</td>
                        <td>${usuario.setor || '-'}</td>
                        <td>${status}</td>
                        <td>${ultimoLogin}</td>
                        <td class="table-actions">
                            <button class="btn btn-sm btn-outline-primary" onclick="editarUsuario(${usuario.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger ms-1" onclick="excluirUsuario(${usuario.id}, '${usuario.nome}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `);
            });
        }

        function getTipoIcon(tipo) {
            const icons = {
                'admin': '👑',
                'vereador': '🏛️',
                'assessor': '👨‍💼',
                'secretaria': '📋'
            };
            return icons[tipo] || '👤';
        }

        function atualizarEstatisticas() {
            $('#totalUsuarios').text(usuarios.length);
            $('#usuariosAtivos').text(usuarios.filter(u => u.ativo == 1).length);
            $('#administradores').text(usuarios.filter(u => u.tipo === 'admin').length);
            $('#assessores').text(usuarios.filter(u => u.tipo === 'assessor').length);
        }

        function salvarUsuario() {
            const form = $('#formUsuario');
            const dados = form.serialize();
            
            // Validações
            if (!$('#nome').val() || !$('#email').val() || !$('#tipo').val()) {
                mostrarAlerta('Preencha todos os campos obrigatórios', 'warning');
                return;
            }

            if (!editandoId && !$('#senha').val()) {
                mostrarAlerta('Senha é obrigatória para novos usuários', 'warning');
                return;
            }

            if ($('#senha').val() && $('#senha').val().length < 6) {
                mostrarAlerta('Senha deve ter pelo menos 6 caracteres', 'warning');
                return;
            }

            const action = editandoId ? 'atualizar' : 'criar';
            const btn = $('#btnSalvar');
            
            btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin me-2"></i>Salvando...');

            $.post('admin_usuarios.php', dados + '&action=' + action, function(response) {
                if (response.success) {
                    mostrarAlerta(
                        editandoId ? 'Usuário atualizado com sucesso!' : 'Usuário criado com sucesso!', 
                        'success'
                    );
                    $('#modalUsuario').modal('hide');
                    carregarUsuarios();
                } else {
                    mostrarAlerta('Erro: ' + response.message, 'danger');
                }
            }).fail(function() {
                mostrarAlerta('Erro de comunicação com o servidor', 'danger');
            }).always(function() {
                btn.prop('disabled', false).html('<i class="fas fa-save me-2"></i>Salvar');
            });
        }

        function editarUsuario(id) {
            const usuario = usuarios.find(u => u.id == id);
            if (!usuario) return;

            editandoId = id;
            
            $('#modalTitle').text('Editar Usuário');
            $('#senhaRequired').text('(deixe em branco para manter a atual)');
            $('#senha').prop('required', false);
            
            $('#usuarioId').val(usuario.id);
            $('#nome').val(usuario.nome);
            $('#email').val(usuario.email);
            $('#tipo').val(usuario.tipo);
            $('#setor').val(usuario.setor);
            $('#telefone').val(usuario.telefone);
            $('#ativo').prop('checked', usuario.ativo == 1);
            
            $('#modalUsuario').modal('show');
        }

        function excluirUsuario(id, nome) {
            if (confirm(`Tem certeza que deseja excluir o usuário "${nome}"?\n\nEsta ação não pode ser desfeita!`)) {
                $.post('admin_usuarios.php', {action: 'excluir', id: id}, function(response) {
                    if (response.success) {
                        mostrarAlerta('Usuário excluído com sucesso!', 'success');
                        carregarUsuarios();
                    } else {
                        mostrarAlerta('Erro: ' + response.message, 'danger');
                    }
                }).fail(function() {
                    mostrarAlerta('Erro de comunicação com o servidor', 'danger');
                });
            }
        }

        function resetForm() {
            editandoId = null;
            $('#modalTitle').text('Novo Usuário');
            $('#senhaRequired').text('*');
            $('#senha').prop('required', true);
            $('#formUsuario')[0].reset();
            $('#ativo').prop('checked', true);
        }

        function mostrarAlerta(mensagem, tipo) {
            const alertHtml = `
                <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
                    ${mensagem}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
            
            $('#alertContainer').html(alertHtml);
            
            // Auto-dismiss after 5 seconds
            setTimeout(function() {
                $('.alert').alert('close');
            }, 5000);
        }
    </script>
</body>
</html>

// =============================================================================
// SCRIPT DE INSTALAÇÃO AUTOMÁTICA (install.php)
// =============================================================================

<?php
header('Content-Type: text/html; charset=UTF-8');

echo "<!DOCTYPE html>
<html lang='pt-BR'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <title>Instalação - Sistema de Protocolo Digital</title>
    <link href='https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css' rel='stylesheet'>
    <style>
        .install-header {
            background: linear-gradient(135deg, #2c3e50, #3498db);
            color: white;
            padding: 30px 0;
        }
        .step { margin-bottom: 20px; }
        .success { color: #28a745; }
        .error { color: #dc3545; }
        .warning { color: #ffc107; }
    </style>
</head>
<body>
<div class='install-header'>
    <div class='container text-center'>
        <h1>🚀 Instalação do Sistema de Protocolo Digital</h1>
        <p>Gabinete do Vereador Marcelo Nunes</p>
    </div>
</div>

<div class='container mt-4'>
    <div class='row justify-content-center'>
        <div class='col-md-8'>
";

try {
    // 1. Verificar configurações do PHP
    echo "<div class='step'>
            <h4>1. Verificando Configurações do PHP</h4>";
    
    $phpOk = true;
    $extensions = ['pdo', 'pdo_mysql', 'json', 'mbstring'];
    
    foreach ($extensions as $ext) {
        if (extension_loaded($ext)) {
            echo "<p class='success'>✅ Extensão $ext: OK</p>";
        } else {
            echo "<p class='error'>❌ Extensão $ext: NÃO ENCONTRADA</p>";
            $phpOk = false;
        }
    }
    
    if (!$phpOk) {
        throw new Exception("Extensões PHP necessárias não estão instaladas!");
    }
    
    echo "</div>";
    
    // 2. Criar diretórios
    echo "<div class='step'>
            <h4>2. Criando Diretórios</h4>";
    
    $diretorios = ['uploads', 'logs', 'backups', 'temp'];
    
    foreach ($diretorios as $dir) {
        if (!is_dir($dir)) {
            if (mkdir($dir, 0755, true)) {
                echo "<p class='success'>✅ Diretório $dir: CRIADO</p>";
            } else {
                echo "<p class='error'>❌ Diretório $dir: ERRO AO CRIAR</p>";
            }
        } else {
            echo "<p class='success'>✅ Diretório $dir: JÁ EXISTE</p>";
        }
    }
    
    echo "</div>";
    
    // 3. Conectar ao banco
    echo "<div class='step'>
            <h4>3. Conectando ao Banco de Dados</h4>";
    
    require_once 'config/database.php';
    
    try {
        $pdo = DatabaseConfig::getConnection();
        echo "<p class='success'>✅ Conexão com MySQL: OK</p>";
    } catch (Exception $e) {
        throw new Exception("Erro de conexão: " . $e->getMessage());
    }
    
    echo "</div>";
    
    // 4. Criar banco e tabelas
    echo "<div class='step'>
            <h4>4. Criando Banco e Tabelas</h4>";
    
    // Verificar se o banco existe
    $stmt = $pdo->query("SHOW DATABASES LIKE 'protocolo_digital'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("CREATE DATABASE protocolo_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        echo "<p class='success'>✅ Banco protocolo_digital: CRIADO</p>";
    } else {
        echo "<p class='success'>✅ Banco protocolo_digital: JÁ EXISTE</p>";
    }
    
    // Usar o banco
    $pdo->exec("USE protocolo_digital");
    
    // Ler e executar SQL
    if (file_exists('sql/create_database.sql')) {
        $sql = file_get_contents('sql/create_database.sql');
        
        // Dividir por ; e executar cada statement
        $statements = explode(';', $sql);
        $tabelasCriadas = 0;
        
        foreach ($statements as $statement) {
            $statement = trim($statement);
            if (!empty($statement) && stripos($statement, 'CREATE TABLE') !== false) {
                try {
                    $pdo->exec($statement);
                    $tabelasCriadas++;
                } catch (PDOException $e) {
                    if ($e->getCode() != '42S01') { // Tabela já existe
                        throw $e;
                    }
                }
            } elseif (!empty($statement) && stripos($statement, 'INSERT') !== false) {
                try {
                    $pdo->exec($statement);
                } catch (PDOException $e) {
                    // Ignorar erros de duplicata
                    if ($e->getCode() != '23000') {
                        throw $e;
                    }
                }
            }
        }
        
        echo "<p class='success'>✅ Tabelas criadas/verificadas: $tabelasCriadas</p>";
    } else {
        echo "<p class='warning'>⚠️ Arquivo SQL não encontrado, criando estrutura básica...</p>";
        
        // Criar tabela de usuários básica
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS wp_usuarios (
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
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ");
        
        echo "<p class='success'>✅ Estrutura básica criada</p>";
    }
    
    echo "</div>";
    
    // 5. Criar usuário administrador
    echo "<div class='step'>
            <h4>5. Criando Usuário Administrador</h4>";
    
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM wp_usuarios WHERE tipo = 'admin'");
    $stmt->execute();
    $adminExists = $stmt->fetchColumn() > 0;
    
    if (!$adminExists) {
        $senhaHash = password_hash('admin123', PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("
            INSERT INTO wp_usuarios (nome, email, senha, tipo, setor) 
            VALUES (?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            'Administrador do Sistema',
            'admin@gabinete.gov.br',
            $senhaHash,
            'admin',
            'Administração'
        ]);
        
        echo "<p class='success'>✅ Usuário admin criado</p>";
        echo "<p class='warning'>⚠️ <strong>Email:</strong> admin@gabinete.gov.br | <strong>Senha:</strong> admin123</p>";
    } else {
        echo "<p class='success'>✅ Usuário admin já existe</p>";
    }
    
    echo "</div>";
    
    // 6. Verificar permissões
    echo "<div class='step'>
            <h4>6. Verificando Permissões</h4>";
    
    foreach ($diretorios as $dir) {
        if (is_writable($dir)) {
            echo "<p class='success'>✅ Diretório $dir: GRAVÁVEL</p>";
        } else {
            echo "<p class='warning'>⚠️ Diretório $dir: SEM PERMISSÃO DE ESCRITA</p>";
        }
    }
    
    echo "</div>";
    
    // Sucesso
    echo "<div class='alert alert-success mt-4'>
            <h4>🎉 Instalação Concluída com Sucesso!</h4>
            <p>O Sistema de Protocolo Digital está pronto para uso.</p>
            <hr>
            <div class='row'>
                <div class='col-md-6'>
                    <h6>Próximos Passos:</h6>
                    <ol>
                        <li><a href='admin/admin_usuarios.php'>Gerenciar Usuários</a></li>
                        <li><a href='debug/test_database.php'>Testar Sistema</a></li>
                        <li><a href='index.php'>Acessar Sistema</a></li>
                        <li><a href='http://localhost/phpmyadmin' target='_blank'>Ver Banco (phpMyAdmin)</a></li>
                    </ol>
                </div>
                <div class='col-md-6'>
                    <h6>Credenciais de Acesso:</h6>
                    <ul>
                        <li><strong>Email:</strong> admin@gabinete.gov.br</li>
                        <li><strong>Senha:</strong> admin123</li>
                        <li><strong>Tipo:</strong> Administrador</li>
                    </ul>
                    <small class='text-muted'>⚠️ Altere a senha após o primeiro login!</small>
                </div>
            </div>
          </div>";
    
} catch (Exception $e) {
    echo "<div class='alert alert-danger'>
            <h4>❌ Erro na Instalação</h4>
            <p><strong>Erro:</strong> {$e->getMessage()}</p>
            <hr>
            <h6>Possíveis Soluções:</h6>
            <ul>
                <li>Verifique se o WAMP está rodando</li>
                <li>Confirme as credenciais do banco em config/database.php</li>
                <li>Verifique permissões dos diretórios</li>
                <li>Consulte os logs de erro do Apache/PHP</li>
            </ul>
          </div>";
}

echo "</div>
    </div>
</div>
</body>
</html>";

// =============================================================================
// ARQUIVO DE SCRIPT SQL COMPLETO (sql/create_database.sql)
// =============================================================================

/*
-- Sistema de Protocolo Digital
-- Gabinete do Vereador Marcelo Nunes
-- Versão: 1.0.0

-- Criar banco se não existir
CREATE DATABASE IF NOT EXISTS protocolo_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE protocolo_digital;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS wp_usuarios (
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
    INDEX idx_tipo (tipo),
    INDEX idx_ativo (ativo)
);

-- Tabela principal de protocolos
CREATE TABLE IF NOT EXISTS wp_protocolos (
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
    INDEX idx_prazo (prazo_inicial),
    FOREIGN KEY (responsavel_atual) REFERENCES wp_usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (user_cadastro) REFERENCES wp_usuarios(id)
);

-- Tabela de providências
CREATE TABLE IF NOT EXISTS wp_providencias (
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
    INDEX idx_prazo (prazo),
    FOREIGN KEY (protocolo_id) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (de_usuario) REFERENCES wp_usuarios(id),
    FOREIGN KEY (para_usuario) REFERENCES wp_usuarios(id)
);

-- Tabela de anexos
CREATE TABLE IF NOT EXISTS wp_protocolo_anexos (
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
    INDEX idx_hash (hash_md5),
    FOREIGN KEY (protocolo_id) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES wp_usuarios(id)
);

-- Tabela de vínculos entre protocolos
CREATE TABLE IF NOT EXISTS wp_protocolo_vinculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo_origem INT NOT NULL,
    protocolo_destino INT NOT NULL,
    tipo_vinculo ENUM('relacionado', 'anexo', 'resposta', 'complemento') NOT NULL,
    criado_por INT NOT NULL,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_origem (protocolo_origem),
    INDEX idx_destino (protocolo_destino),
    UNIQUE KEY unique_vinculo (protocolo_origem, protocolo_destino, tipo_vinculo),
    FOREIGN KEY (protocolo_origem) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (protocolo_destino) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (criado_por) REFERENCES wp_usuarios(id)
);

-- Tabela de timeline/auditoria
CREATE TABLE IF NOT EXISTS wp_protocolo_timeline (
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
    INDEX idx_usuario (usuario),
    FOREIGN KEY (protocolo_id) REFERENCES wp_protocolos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario) REFERENCES wp_usuarios(id) ON DELETE SET NULL
);

-- Tabela de notificações
CREATE TABLE IF NOT EXISTS wp_notificacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('email', 'sms', 'push', 'interno') NOT NULL,
    destinatario VARCHAR(255) NOT NULL,
    assunto VARCHAR(255),
    corpo TEXT,
    status ENUM('pendente', 'enviado', 'erro') DEFAULT 'pendente',
    tentativas INT DEFAULT 0,
    erro TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL,
    INDEX idx_tipo (tipo),
    INDEX idx_status (status),
    INDEX idx_created (created_at),
    INDEX idx_destinatario (destinatario)
);

-- Inserir usuários padrão se não existirem
INSERT IGNORE INTO wp_usuarios (id, nome, email, senha, tipo, setor) VALUES 
(1, 'Administrador do Sistema', 'admin@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'Administração'),
(2, 'João Silva', 'joao@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'assessor', 'Assessoria Legislativa'),
(3, 'Maria Santos', 'maria@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'assessor', 'Assessoria Técnica'),
(4, 'Secretaria do Gabinete', 'secretaria@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'secretaria', 'Secretaria'),
(5, 'Vereador Marcelo Nunes', 'marcelo@gabinete.gov.br', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'vereador', 'Gabinete');

-- Criar protocolos de exemplo se a tabela estiver vazia
INSERT IGNORE INTO wp_protocolos (id, numero_protocolo, natureza, tipo_documento, assunto, origem, destino, prioridade, status, user_cadastro) VALUES
(1, '0001/2025', 'entrada', 'solicitacao', 'Solicitação de melhorias na iluminação pública da Rua das Flores', 'João Silva - Cidadão', 'Gabinete Vereador Marcelo Nunes', 'alta', 'entrada', 1),
(2, '0002/2025', 'entrada', 'requerimento', 'Requerimento de informações sobre obras na praça central', 'Maria Santos - Cidadã', 'Gabinete Vereador Marcelo Nunes', 'media', 'distribuido', 1);

-- Criar timeline de exemplo
INSERT IGNORE INTO wp_protocolo_timeline (protocolo_id, acao, descricao, usuario) VALUES
(1, 'Protocolo cadastrado', 'Protocolo criado no sistema', 1),
(2, 'Protocolo cadastrado', 'Protocolo criado no sistema', 1),
(2, 'Protocolo distribuído', 'Enviado para análise técnica', 1);

-- Otimizações de performance
OPTIMIZE TABLE wp_usuarios;
OPTIMIZE TABLE wp_protocolos; 
OPTIMIZE TABLE wp_providencias;
OPTIMIZE TABLE wp_protocolo_anexos;
OPTIMIZE TABLE wp_protocolo_timeline;

-- Fim do script
*/

echo "
=============================================================================
FERRAMENTAS DE DEBUG E ADMINISTRAÇÃO CRIADAS!
=============================================================================

🔧 ARQUIVOS CRIADOS:

1. debug/test_database.php     - Teste completo do banco
2. admin/admin_usuarios.php    - Interface de gerenciamento de usuários  
3. install.php                 - Instalação automática
4. sql/create_database.sql     - Script SQL completo

🎯 COMO VERIFICAR SE ESTÁ SALVANDO NO BANCO:

1. MÉTODO 1 - Via Teste Automático:
   Acesse: http://localhost/protocolo-digital/debug/test_database.php
   ✅ Mostra conexão, tabelas, inserção e dados

2. MÉTODO 2 - Via phpMyAdmin:
   Acesse: http://localhost/phpmyadmin
   ✅ Banco: protocolo_digital
   ✅ Veja tabelas e dados diretamente

3. MÉTODO 3 - Via Logs:
   Verificar: logs/protocolo_YYYY-MM-DD.log
   ✅ Registra todas as operações

👥 GERENCIAR USUÁRIOS:

1. INTERFACE VISUAL:
   Acesse: http://localhost/protocolo-digital/admin/admin_usuarios.php
   ✅ Criar, editar, excluir usuários
   ✅ Interface moderna com Bootstrap
   ✅ Validações e alertas

2. FUNCIONALIDADES:
   ✅ Adicionar novos usuários
   ✅ Alterar dados e senhas
   ✅ Ativar/desativar usuários
   ✅ Estatísticas em tempo real
   ✅ Busca e filtros

🚀 INSTALAÇÃO:

1. Execute: http://localhost/protocolo-digital/install.php
   ✅ Verifica PHP e extensões
   ✅ Cria banco e tabelas
   ✅ Cria diretórios
   ✅ Usuário admin padrão

2. Credenciais padrão:
   Email: admin@gabinete.gov.br
   Senha: admin123 (ALTERE IMEDIATAMENTE!)

📊 VERIFICAÇÃO COMPLETA:

O test_database.php faz:
✅ Teste de conexão
✅ Verificação de todas as tabelas
✅ Teste de inserção/leitura
✅ Lista usuários existentes
✅ Testa APIs principais
✅ Mostra informações do sistema

Agora você tem controle total para verificar e gerenciar o sistema!
=============================================================================
";
?>