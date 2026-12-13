# Verificação realizada

Antes da entrega foram feitos os seguintes testes estáticos/smoke tests no código-fonte:

- JSON de `package.json`, `app.json`, `eas.json` e `tsconfig.json` validado.
- Camada local de backend (`database`, `repositories`, `services`, `types`, `utils`) verificada pelo TypeScript com stubs das bibliotecas nativas.
- Todas as telas/TSX passaram em verificação sintática TypeScript.
- Funções de data testadas: `21/08/2026 + 21 dias = 11/09/2026`.
- Geração de horários testada: 12 slots no dia previsto, de 00:00 a 22:00, de 2 em 2 horas.
- Schema SQLite testado: impede duas chocagens ACTIVE para a mesma galinha.
- Cascade SQLite testado: excluir galinha remove chocagens e registros de notificações vinculados.
- Busca por referências de rede confirmou que o código de runtime não usa HTTP, Axios, Firebase, Spring ou PostgreSQL.
- Nenhum seed/dado falso é inserido no banco.

## Limitação do ambiente de entrega

As dependências npm não foram instaladas neste ambiente, portanto não foi possível executar `expo-doctor`, compilar o APK ou abrir um emulador Android aqui. O projeto foi preparado para Expo SDK 54 (conforme package.json: expo ~54.0.0) e contém `eas.json` para geração de APK. A partir do lockfile versionado, execute `npm ci`, `npx expo-doctor` e `npx tsc --noEmit` antes do build final.

## Roteiro de homologação Android

| Cenário | Resultado esperado |
| --- | --- |
| Primeira abertura em modo avião | Banco vazio, cadastro disponível |
| Reiniciar o aplicativo após cadastrar galinha | Dados e foto permanecem disponíveis |
| Iniciar duas chocagens para a mesma galinha | Segunda operação recusada |
| Data inválida, ano bissexto e virada de mês | Validação coerente e previsão de 21 dias |
| Finalizar com zero, sem informar ou acima do número de ovos | Zero e ausência distintos; excesso recusado |
| Negar permissão de notificações | Fluxo de cadastro preservado, aviso coerente |
| Encerrar ou cancelar chocagem | Alertas futuros cancelados |
| Atualizar APK sobre instalação de teste | Registros e histórico preservados |

Executar em aparelho de teste, nunca com a única cópia de dados reais. O PR #5 contém melhorias e testes de calendário/SQLite isolado; ainda não está integrado. Esta tabela define resultados esperados, não testes executados.
