# Análise nativa: estado e reprodução

Instalados neste host: Ghidra **12.2**, JDK Temurin **25.0.5.1+2**, REA **7.0.0**. O ZIP do Ghidra foi obtido do repositório oficial NationalSecurityAgency/ghidra, release Ghidra_12.2_build, e conferido contra SHA-256 `2c2cd776db3c1f6a097ba418922378ac3649cadd5e844a6f5f088ae628a7be67`.

A importação como binário cru `68000:BE:32:default` no endereço 0 e a análise do Ghidra tiveram sucesso. A chamada pelo REA chegou à ponte, mas o host recusou a criação de seu socket Unix com `java.net.SocketException: Operation not permitted`. Não se considera a conexão nativa concluída. O MCP genérico do REA passou no doctor; são verificações diferentes.

## Em um host compatível com a ponte REA

Instale Ghidra a partir de https://github.com/NationalSecurityAgency/ghidra/releases e um JDK 25 completo. Defina `GHIDRA_INSTALL_DIR` e `JAVA_HOME` com os caminhos absolutos das instalações; instale as dependências do projeto com npm ci. Exemplo de inspeção da ROM qualificada, mapeada a partir de zero:

```sh
npx rea-agents@7.0.0 decompile /caminho/sonic1.bin 0x29da --target-format raw-binary --architecture m68k --entry-point 0x0 --provider ghidra --json
```

O entry-point 0 nessa chamada é uma declaração para carregar o binário cru em zero, não uma afirmação de que o vetor inicial contém código executável. Para análise do boot real, ler o vetor de reset da ROM e configurar o projeto/símbolos adequadamente. Não inferir nomes de funções a partir de resumos da IA.

## Alternativa direta, sem ponte

Extraia a ROM localmente. Com Ghidra e JDK instalados, de dentro do repositório:

```sh
"$GHIDRA_INSTALL_DIR/support/analyzeHeadless" /caminho/projetos sonic-study -import /caminho/sonic1.bin -loader BinaryLoader -processor 68000:BE:32:default -loader-baseAddr 0 -noanalysis -scriptPath "$PWD/tools/ghidra" -postScript ExportSonic.java /caminho/saida.json
```

O diretório de projetos deve existir. Use uma saída nova para não sobrescrever evidências sem intenção. O script declara entradas conhecidas de CalcSine, NemDecToRAM e EniDec, desassembla e produz pseudocódigo. Não injeta a lógica traduzida no jogo. O ABI genérico pode omitir efeitos sobre registradores que não reconhece como retorno (por exemplo, D1 da CalcSine); pseudocódigo não substitui a execução de referência. As traduções web foram validadas separadamente em Unicorn.

Não distribuir a ROM ou projetos Ghidra que contenham seus bytes no repositório. Os caminhos de instalação deste host não são portáveis, portanto não foram gravados em configuração MCP ativa.
