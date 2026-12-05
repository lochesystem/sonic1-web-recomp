# Extração local dos sprites — 0.6.0

O visualizador lê 88 quadros da ROM REV00 validada: mapas 0x211E2, DPLC 0x217FE, arte 0x21AFE e paleta 0x2388. Reconstrói as peças, flips e transparência. Gameplay e exportação compartilham `web/sprites.js`.

- Seletor de quadro 0–87 e prévias de poses (caminhada, corrida, bola/pulo, freada, equilíbrio, ferido e todos).
- PNG individual transparente, spritesheet PNG e JSON de coordenadas, dimensões e origem.
- ZIP com 88 PNGs individuais, spritesheet e JSON, gerado no navegador sem dependências de rede.

A spritesheet tem 8 colunas, células de 96 pixels e origem comum no centro de cada célula. O JSON registra o retângulo e a origem dentro de cada quadro, permitindo reconstruir o alinhamento. O quadro 0 vazio é preservado. Prévia e listas de quadros usam 120ms fixos para inspeção: não são tradução integral dos scripts de animação originais. A animação do gameplay também permanece parcial.

`python3 tools/verify-sprites.py ROM.bin` executa Sonic_LoadGfx original (0x13C3E) em Unicorn, captura o buffer gráfico e usa um compositor Python independente para conferir todos os pixels, dimensões e origens dos 88 quadros. Sem divergências. Isso não é um oráculo de framebuffer do VDP.

Os assets não são incluídos no repositório ou no deploy. Cada navegador os gera a partir da ROM fornecida pelo usuário. Os downloads extraídos também não são enviados ao servidor.
