-- Importe no banco vazio selecionado no phpMyAdmin (nome sugerido: hairstyle).
-- MySQL 5.7+/MariaDB 10.4+, InnoDB, utf8mb4_unicode_ci. Datas gravadas em UTC.
-- Este arquivo não apaga nem altera tabelas já existentes.

CREATE TABLE usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  senha VARCHAR(255) NOT NULL,
  versao_sessao INT UNSIGNED NOT NULL DEFAULT 1,
  tentativas_login SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  bloqueado_ate DATETIME NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE perfil_capilar (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  formato_rosto VARCHAR(30) NOT NULL DEFAULT 'oval',
  tipo_cabelo VARCHAR(30) NOT NULL DEFAULT 'ondulado',
  comprimento TINYINT UNSIGNED NOT NULL DEFAULT 2,
  preferencias TEXT NOT NULL,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_perfil_usuario (usuario_id),
  CONSTRAINT fk_perfil_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE visuais (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  nome VARCHAR(80) NOT NULL,
  tipo ENUM('individual','comparacao') NOT NULL DEFAULT 'individual',
  favorito TINYINT(1) NOT NULL DEFAULT 0,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_visuais_usuario_data (usuario_id, criado_em),
  CONSTRAINT fk_visuais_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE visuais_itens (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  visual_id INT UNSIGNED NOT NULL,
  posicao TINYINT UNSIGNED NOT NULL,
  corte VARCHAR(30) NOT NULL,
  cor CHAR(7) NOT NULL,
  textura VARCHAR(30) NOT NULL,
  penteado VARCHAR(30) NOT NULL,
  formato_rosto VARCHAR(30) NOT NULL,
  comprimento TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_visual_posicao (visual_id, posicao),
  CONSTRAINT fk_item_visual FOREIGN KEY (visual_id) REFERENCES visuais (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE perguntas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NULL,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  mensagem TEXT NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_perguntas_usuario (usuario_id),
  CONSTRAINT fk_pergunta_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE recuperacao_senha (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expira_em DATETIME NOT NULL,
  usado_em DATETIME NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_recuperacao_token (token_hash),
  KEY idx_recuperacao_usuario_data (usuario_id, criado_em),
  CONSTRAINT fk_recuperacao_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
