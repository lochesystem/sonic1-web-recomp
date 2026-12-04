# Sonic 1 Web Recomp Lab

Laboratório de port do **Sonic the Hedgehog de Mega Drive (1991)** para navegador.

## Estado real — marco 0.1

Há uma página web que valida a ROM e executa uma tradução manual de **CalcSine** em JavaScript. Ainda **não há jogo jogável**, CPU recompilada completa, renderização de fases ou áudio. O frontend não usa um emulador. Unicorn é usado apenas no teste de referência offline.

A ROM enviada corresponde à revisão USA/Europe de 512 KiB, SHA-256 `46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6`. Outras revisões são recusadas neste marco para não aplicar endereços errados.

## Executar

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Abra http://localhost:8080 e selecione a ROM **descompactada** (.md/.bin/.gen). O arquivo permanece no navegador; não há upload, CDN ou backend. O .zip é aceito apenas pelas ferramentas Python. A animação demonstra a rotina matemática; não é uma cena de gameplay.

## Verificar contra o 68000 original

Requer Python 3.10+, Node 22+ e as dependências de `tools/requirements.txt`.

```sh
python3 -m pip install -r tools/requirements.txt
python3 tools/verify.py /caminho/Sonic.md
# Também aceita o ZIP original.
```

O teste executa as seis instruções anteriores ao RTS em Unicorn/M68000 e compara D0 e D1 completos com a implementação JavaScript. Cobre todos os 65.536 valores de entrada de palavra e casos adicionais com as metades superiores dos registradores preenchidas. Não verifica CCR, RTS, timing, física ou o jogo inteiro.

## REA

```sh
npm ci
npm run rea:doctor
npm run rea -- providers
```

O REA 7.0.0 foi instalado e seu transporte MCP foi testado neste ambiente. **Ghidra/Hopper/IDA/Kuna não estão instalados/configurados**, portanto a decompilação nativa pelo REA ainda não está disponível. CalcSine foi localizada por assinatura, inspecionada com Capstone e validada com Unicorn; não atribuímos essa tradução ao REA.

Para registrar no seu agente, execute `npx rea-agents@7.0.0 setup` de um diretório confiável fora da pasta que será analisada. Reinicie o agente após configurar. Veja [o plano](docs/PLAN.md) e [a evidência da rotina](docs/CALCSINE.md).

## Publicação

O workflow incluído publica somente `web/` no GitHub Pages, por execução manual. Primeiro selecione **GitHub Actions** em Settings → Pages. Nenhuma ROM ou asset extraído é incluído. Quem abrir o site deve selecionar sua própria ROM.

## Fontes e escopo

- REA oficial: https://github.com/morluto/rea
- Disassembly de referência: https://github.com/sonicretro/s1disasm
- Port C a estudar: https://github.com/foreverWIP/s1-port (requer REV01, diferente da ROM deste laboratório).
- Recompilador a avaliar: https://github.com/mstan/segagenesisrecomp

O disassembly é referência de pesquisa e não foi incorporado ao projeto. Não presumimos licença permissiva sobre código, arte ou áudio do jogo. Sonic pertence à SEGA. A redistribuição de dependências ou de código derivado exigirá revisão dos termos correspondentes.
