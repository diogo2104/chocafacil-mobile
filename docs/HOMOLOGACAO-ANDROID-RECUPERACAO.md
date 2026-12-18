# Homologação complementar Android — 16/12/2026

Revisão estática do commit fa81082b8b9c2627b96a3baeef7c91f9193c1e30, PR #5. Complementa VERIFICACAO.md; não representa testes executados.

## Cenários de recuperação e permissões

| Cenário | Critério de aprovação |
| --- | --- |
| Falha ao agendar o terceiro aviso após dois agendamentos bem-sucedidos | Estado persistido da chocagem preservado; avisos parciais identificados e reconciliados; interface não confunde falha técnica com permissão negada |
| Android remove alarmes, mas SQLite mantém registros | Reabertura identifica divergência e restaura apenas avisos futuros necessários, sem duplicatas |
| Revogação de alarmes exatos ou notificações nas configurações Android | Aplicativo abre offline; informa limitação e permite recuperação após autorização |
| Falha de leitura SQLite durante reconciliação | Abertura não fica bloqueada indefinidamente; erro recuperável e dados preservados |
| Foto substituída, seguida de reinício | Nova foto disponível e registro consistente; falha de gravação não apaga foto ainda referenciada |
| Atualização de APK com dados sintéticos de versão anterior | Identidade do pacote e assinatura preservadas; histórico, fotos e chocagens continuam acessíveis |
| Permissão de microfone | Confirmar necessidade real de RECORD_AUDIO no manifesto final; caso desnecessária, remover em PR próprio após testar câmera e galeria |

## Evidências e riscos

- notificationService.ts compensa falha ao salvar registro de aviso, mas a chamada scheduleNotificationAsync está fora desse bloco de compensação. Falha em um agendamento posterior pode deixar avisos anteriores ativos.
- chickenService.ts usa quantidade de registros SQLite para decidir se reagenda; quantidade positiva não comprova correspondência com alarmes reais do Android.
- A leitura de chocagens ativas e a contagem de registros na reconciliação estão fora do tratamento individual de falhas de agendamento. Validar recuperação de inicialização.
- app.json declara RECORD_AUDIO; a revisão do imageService.ts encontrou seleção e captura de imagens, não uso explícito de microfone. Não alterar permissões sem revisar manifesto gerado e dependências nativas.
- O job TypeScript CI 49407546308 continua com failure, runner vazio e zero etapas. A compilação não foi executada nesse job.

## Procedimento

Em ambiente de teste, com Node compatível com Expo SDK 54, executar npm ci, npx expo-doctor e npx tsc --noEmit. Executar testes de calendário conforme workflow CI. Gerar APK de teste com assinatura adequada e executar os cenários acima em aparelho Android, sem dados reais. Registrar versão Android, SHA do commit, resultado e evidência de cada cenário. Não limpar armazenamento nem desinstalar a única instalação que contenha dados.

Nenhuma alteração funcional ou de permissões nesta revisão documental. Não aprovar merge ou release até validar os critérios aplicáveis.
