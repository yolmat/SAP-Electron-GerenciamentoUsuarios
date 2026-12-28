# Registro de alterações

## 1.1.0 — 28/12/2026

- Removida a inversão de seleção na interface e nas ações aceitas pelo Main.
- Fechamento automático do pop-up após atualização bem-sucedida; falhas e cancelamentos mantêm a mensagem visível.
- Pop-up acessível ao clicar no código/nome, com campos de consulta somente leitura, bloqueio Sim/Não e nova senha opcional.
- PATCH Users por InternalKey com apenas os campos alterados, confirmação, conferência de concorrência e atualização da lista/histórico.
- Senha descartada após envio/fechamento e omitida de estados, exportações, logs e histórico.
- Testes de perfil e regressão Electron ampliados. Mantidos appId e produto para atualização pelo Setup.


## 1.0.0 — 28/12/2026

- Login pessoal com sessão independente e encerramento antes do acesso operacional.
- Listagem completa, filtros locais e ações por InternalKey, até dez requisições simultâneas e confirmação.
- Histórico Excel sem sobrescrita, exportação de oito colunas e retorno por usuário.
- Interface Lopes, empacotamento protegido reaproveitado e testes de regras, rotas e Excel com dados fictícios.
- Dependências de base: Electron, Electron Builder, ExcelJS e dotenv; ferramentas de UI para validação.
- Homologação com SAP real e teste em outro computador ainda necessários.

- Validação: cinco testes automatizados aprovados e fluxo Electron com SAP simulado aprovado (autenticação, seleção, inversão, pesquisa e exportação). Correção de mensagem residual e bloqueio de duplo envio durante a animação de login.
