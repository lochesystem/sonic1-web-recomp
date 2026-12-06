# Controle externo — 0.11.4

O laboratório lê controles pela Gamepad API, sem restringir por marca. Disponível na partida original e na seção experimental com Spin Dash/Super Sonic.

## Como usar no celular

1. Conecte seu GameSir ao aparelho por Bluetooth ou USB, conforme o modelo.
2. Abra o laboratório no navegador, carregue sua ROM e toque **Ativar controle e som** na seção Controle externo.
3. Aperte e solte um botão no controle. O status mostra o nome informado pelo navegador e seu tipo de mapeamento. O navegador pode só expor o dispositivo após essa interação.
4. Escolha a partida para iniciar pelo controle e aperte **Start / Menu**. Se iniciar pelos botões da página, o controle acompanha a seção que ficou ativa.

| Controle padrão | Ação |
|---|---|
| Direcional / analógico esquerdo | Mover, olhar, abaixar e rolar |
| Botão inferior A / × (B0 na API) | Pular; novos toques com ↓ carregam Spin Dash no experimento |
| Start / Menu (B9) | Iniciar, pausar, retomar; reiniciar após game over / apresentação do próximo ato |
| Botão superior Y / △ (B3) | Alternar azul/dourado na seção experimental |

O layout real depende do modelo, modo de conexão e mapeamento exposto pelo navegador. Não foi presumida uma identificação específica de GameSir. Se os botões não corresponderem, use **Configurar botões**: sete etapas para esquerda/direita/cima/baixo/pulo/pausa/transformação. Para direções aceita botões ou os eixos do analógico esquerdo; para ações aceita botões. Se o direcional não for exposto como botões, use o analógico. Abrir a configuração pausa a partida ativa. Solte os comandos entre as etapas. A configuração só é aplicada ao concluir as sete; cancelar preserva a anterior.

A zona morta ajustável vai de 15% a 75%, com padrão 30%, para evitar movimentos por drift. Mapeamento e zona morta ficam neste navegador quando o armazenamento local está disponível. **Restaurar padrão** restaura ambos. A preferência não é salva na ROM nem no progresso da partida.

## Foco, pausa e desconexão

Somente uma partida recebe comandos. Teclado/toque continuam como fontes independentes: liberar o controle não apaga uma tecla ainda pressionada. Direções opostas simultâneas se neutralizam. Start e transformação disparam uma vez por novo aperto, sem repetição ao segurar.

Desconectar pausa a partida ativa e limpa comandos/carga de Spin Dash. Reconectar não retoma sozinho. Após ativar, trocar a seção, pausar/retomar ou voltar à página, solte os comandos antes de continuar. Perda de foco limpa entradas e cancela carga, evitando disparo involuntário quando ↓ deixa de ser lido. Um controle já conectado é encontrado pelo polling; o evento de conexão não é a única fonte de detecção.

Se o navegador não expuser o controle, confira o status, conecte-o ao aparelho e aperte um botão com a página aberta. Prefira abrir a página diretamente no navegador se a visualização embutida de outro aplicativo não disponibilizar a API. Teclado/toque continuam disponíveis. Não há suporte específico a hat axes de controles não padronizados, vibração ou remapeamento de eixos fora do analógico esquerdo nesta entrega.

## Implementação e evidências

A implementação consultou [InputManager do Neve Brava](https://github.com/lochesystem/neve-brava/blob/main/src/input/InputManager.ts), blob `1eb512f9f13acfc1fbed5f65e65302356fdc3b48`: polling, zona morta, edges e limpeza de entradas. O port usa leitura genérica, sem preferência/restrição a DualSense. Referência da API: [Using the Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API).

```sh
node tools/verify-gamepad.mjs /caminho/sonic1.bin
node tools/verify-super.mjs /caminho/sonic1.bin
node tools/verify-practice.mjs /caminho/sonic1.bin
npm run check
npm run progress:check
```

[Evidência](../evidence/gamepad-verification.json): amostras simuladas com os controladores reais PlayLab/SuperLab em adaptador DOM/Canvas. Verifica direções, zona morta, movimento, Spin Dash, Start, transformação, exclusividade, foco, desconexão/reconexão, mapeamento/persistência, API bloqueada e limpeza de eventos. Não houve GameSir físico, pareamento Bluetooth/USB, medição de latência ou validação de navegador móvel.

Confirmação do usuário em 2026-12-06: o GameSir funcionou no celular ("deu certo"). Isso confirma o uso básico relatado; modelo/modo e métricas não foram informados. Aceite ampliado pendente: pulo variável, novos toques de Spin Dash, transformação, pausa, desconexão/reconexão e retomada com entradas neutras. WEB-02 permanece em andamento; fullscreen, demais opções e matriz de dispositivos continuam no plano.
