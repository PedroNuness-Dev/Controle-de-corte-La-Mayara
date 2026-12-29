CREATE TABLE fila_corte (
                       id INTEGER AUTO_INCREMENT PRIMARY KEY,
                       nome_modelo VARCHAR(255) NOT NULL,
                       quantidade INTEGER NOT NULL,
                       observacao VARCHAR(500),
                       prioridade BOOLEAN NOT NULL DEFAULT FALSE,
                       posicao INTEGER NOT NULL,
                       status VARCHAR(20) NOT NULL DEFAULT 'NA_FILA',
                       data_de_insercao DATE NOT NULL,
                       data_de_cadastro DATE,
                       lote_formatado VARCHAR(50)
);
