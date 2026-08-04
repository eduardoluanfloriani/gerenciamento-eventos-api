-- =====================================================
-- Banco de Dados: Gerenciamento de Eventos
-- =====================================================

CREATE DATABASE IF NOT EXISTS gerenciamento_eventos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gerenciamento_eventos;

-- =====================================================
-- Tabela: usuarios
-- Responsável pela autenticação (login) dos organizadores
-- =====================================================
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- Tabela: eventos
-- Entidade principal do sistema
-- =====================================================
CREATE TABLE eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  descricao TEXT,
  data_evento DATETIME NOT NULL,
  local VARCHAR(150) NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  capacidade INT NOT NULL DEFAULT 0,
  imagem_url VARCHAR(255),
  usuario_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_eventos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Índices para pesquisa/filtro/ordenação (melhorias planejadas)
CREATE INDEX idx_eventos_nome ON eventos(nome);
CREATE INDEX idx_eventos_categoria ON eventos(categoria);
CREATE INDEX idx_eventos_data ON eventos(data_evento);

-- =====================================================
-- Tabela: participantes
-- Inscrições vinculadas a um evento (1 evento : N participantes)
-- =====================================================
CREATE TABLE participantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evento_id INT NOT NULL,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telefone VARCHAR(20),
  data_inscricao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_participantes_evento
    FOREIGN KEY (evento_id) REFERENCES eventos(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- Dados de teste
-- =====================================================

-- Usuário de teste (senha: "123456" -- lembrar de trocar pelo hash bcrypt real na aplicação)
INSERT INTO usuarios (nome, email, senha_hash) VALUES
('Admin Teste', 'admin@eventos.com', '$2b$10$exemplodehashfake0000000000000000000000000000000');

-- Eventos de teste
INSERT INTO eventos (nome, descricao, data_evento, local, categoria, capacidade, usuario_id) VALUES
('Semana de Tecnologia', 'Palestras sobre inovação e programação', '2026-08-10 09:00:00', 'Auditório Central', 'Tecnologia', 150, 1),
('Feira Gastronômica', 'Exposição de pratos regionais', '2026-08-20 14:00:00', 'Praça da Cidade', 'Gastronomia', 300, 1),
('Workshop de Marketing Digital', 'Curso prático de marketing online', '2026-09-05 13:30:00', 'Sala 12 - Bloco B', 'Educação', 40, 1);

-- Participantes de teste
INSERT INTO participantes (evento_id, nome, email, telefone) VALUES
(1, 'João Silva', 'joao@email.com', '(11) 99999-0001'),
(1, 'Maria Souza', 'maria@email.com', '(11) 99999-0002'),
(2, 'Carlos Lima', 'carlos@email.com', '(11) 99999-0003');

SELECT * FROM eventos;