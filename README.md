<div align="center">
  <img src="assets/logo-lopes.png" alt="Lopes" width="180">

  <h1>SAP Electron — Gerenciamento de Usuários</h1>
  <p>Consulta, bloqueio, desbloqueio e gerenciamento de senhas de usuários do SAP Business One por meio do Service Layer.</p>

  <img src="https://img.shields.io/badge/Versão-1.1.0-EB194B" alt="Versão 1.1.0">
  <img src="https://img.shields.io/badge/Electron-45.5-47848F?logo=electron&logoColor=white" alt="Electron 45.5">
  <img src="https://img.shields.io/badge/Node.js-JavaScript-339933?logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/SAP-Business%20One-0FAAFF?logo=sap&logoColor=white" alt="SAP Business One">
  <img src="https://img.shields.io/badge/Windows-x64-0078D4" alt="Windows x64">
  <img src="https://img.shields.io/badge/Configuração-AES--256--GCM-555555" alt="Configuração cifrada">
</div>

## Visão geral

O **Lopes Gerenciador de Usuários SAP** é uma aplicação desktop voltada à administração de acessos no SAP Business One. A partir de uma listagem centralizada, a equipe responsável pode consultar usuários, modificar seu estado de bloqueio, redefinir senhas individualmente e gerar relatórios Excel para acompanhamento das operações.

O aplicativo utiliza autenticação pessoal no SAP para liberar a interface. As consultas e alterações posteriores são executadas por uma conta de serviço configurada para a base de destino.

| Área | Recurso |
| --- | --- |
| Gestão de acessos | Bloqueio e desbloqueio em lote ou individual |
| Gestão de senhas | Redefinição individual de senha |
| Consulta | Código, nome, e-mail, chave interna, superusuário e bloqueio |
| Acompanhamento | Indicadores, pesquisa, seleção e retorno por usuário |
| Relatórios | Exportação Excel e snapshots locais antes/depois de operações |

> **Uso administrativo:** o aplicativo altera cadastros reais no SAP, inclusive superusuários. Restrinja seu uso à equipe autorizada e confirme sempre a base e os registros selecionados antes de executar alterações.

## Funcionalidades

- Login com usuário e senha do SAP Business One.
- Consulta completa da entidade `Users`, com tratamento da paginação OData.
- Indicadores de usuários cadastrados, desbloqueados, bloqueados e selecionados.
- Pesquisa local por código, nome ou chave interna, sem distinção de maiúsculas ou acentos.
- Seleção múltipla, inclusive entre diferentes resultados de pesquisa.
- Bloqueio e desbloqueio em lote, com até dez requisições simultâneas.
- Painel individual de detalhes, com bloqueio editável e nova senha opcional.
- Confirmação das alterações e reconsulta dos registros antes da gravação.
- Atualização da lista e verificação de conexão com o Service Layer.
- Resultado individual de processamento e tratamento de falhas parciais.
- Exportação Excel e histórico automático de consultas.
- Distribuições ZIP, Portable e NSIS com configuração AES-256-GCM.

## Stack tecnológica

| Tecnologia | Versão / finalidade |
| --- | --- |
| JavaScript | CommonJS no Main/Preload e JavaScript puro no Renderer |
| Node.js | Runtime e ferramentas de desenvolvimento |
| Electron | ^45.5.0 — aplicação desktop e comunicação IPC |
| HTML5 / CSS3 | Interface gráfica sem framework adicional |
| SAP Business One Service Layer | HTTPS / REST / OData |
| ExcelJS | ^4.4.0 — geração de relatórios XLSX |
| dotenv | ^17.2.3 — carregamento de configuração |
| node:crypto | AES-256-GCM e verificação de integridade |
| electron-builder | ^26.0.12 — empacotamento Windows |
| Playwright | ^1.56.1 — testes automatizados de interface |
| Node.js Test Runner | Testes de regras de domínio e integração simulada |

As faixas de versão correspondem ao [package.json](package.json); as versões resolvidas estão registradas no [package-lock.json](package-lock.json).

## Arquitetura

```mermaid
flowchart TD
    A["Tela de login"] --> B["Validação pessoal no SAP"]
    B --> C["Encerramento da sessão pessoal"]
    C --> D["Painel de gerenciamento"]
    D <-->|IPC| E["Preload / Electron Main"]
    F["Configuração privada"] --> G["Sessão da conta de serviço"]
    E --> G
    E --> H["Regras de domínio e edição de perfil"]
    H --> G
    G <-->|HTTPS / OData| I["SAP Business One Service Layer"]
    E --> J["ExcelJS"]
    J --> K["Histórico local"]
    J --> L["Exportação XLSX"]
```

O processo principal centraliza o acesso à configuração, às sessões HTTP, às regras de negócio e ao sistema de arquivos. O Renderer utiliza apenas os métodos expostos pelo Preload, sem acesso direto ao Node.js ou ao Service Layer.

### Estrutura do projeto

```text
SAP-Electron-GerenciamentoUsuarios/
├── assets/
│   ├── Icon-Lopes.png
│   ├── logo-lopes.png
│   └── fonts/                      # Lopes Sans
├── electron/
│   ├── main.cjs                    # Janela, estado, IPC e operações
│   ├── preload.cjs                 # Ponte controlada com o Renderer
│   ├── config.cjs                  # Configuração privada
│   ├── service-layer.cjs           # Sessões, consulta e PATCH no SAP
│   ├── domain.cjs                  # Normalização, seleção e fila em lote
│   ├── profile.cjs                 # Validação das alterações individuais
│   ├── spreadsheet.cjs             # Exportação e snapshots Excel
│   └── redact.cjs                  # Mascaramento de informações sensíveis
├── scripts/
│   ├── security/
│   │   ├── envelope.cjs            # Envelope criptográfico
│   │   ├── runtime-generator.cjs   # Runtime de configuração protegida
│   │   ├── verify.cjs              # Verificação de artefatos
│   │   └── windows-builder.cjs     # Compatibilidade do build Windows
│   ├── build-release.cjs
│   ├── prepare-release.cjs
│   ├── require-secure-build.cjs
│   ├── start.cjs
│   ├── ui-fixture.cjs
│   ├── verify-ui.cjs
│   └── verify-packaged.cjs
├── src/
│   ├── index.html                  # Login, dashboard e painel de detalhes
│   ├── styles.css                  # Identidade visual Lopes
│   ├── app.js                      # Estado e interações da interface
│   └── user-dialog.js              # Edição individual
├── tests/
│   ├── users.test.cjs
│   └── profile.test.cjs
├── .env.example
├── .gitignore
├── CHANGELOG.md
├── package.json
├── package-lock.json
└── README.md
```

A interface segue a identidade visual Lopes, com logotipo, fontes Lopes Sans locais e vermelho principal `#EB194B`.

## Instalação e configuração

### Pré-requisitos

- Windows x64 para a distribuição desktop.
- Node.js e npm compatíveis com as dependências do projeto; Git para clonagem.
- SAP Business One com Service Layer disponível via HTTPS e certificado válido.
- Base de homologação e conta de serviço com permissões adequadas às operações previstas.

```powershell
git clone https://github.com/yolmat/SAP-Electron-GerenciamentoUsuarios.git
cd SAP-Electron-GerenciamentoUsuarios
npm ci
Copy-Item .env.example .env
```

Preencha o arquivo local com a configuração autorizada. Exemplo fictício:

```dotenv
SAP_BASE_URL=https://sap.exemplo.com:50000/b1s/v1/
SAP_COMPANY_DB=BASE_HOMOLOGACAO
SAP_USERNAME=usuario_integracao
SAP_PASSWORD=
SAP_TIMEOUT_MS=60000
```

| Variável | Finalidade |
| --- | --- |
| `SAP_BASE_URL` | URL HTTPS do Service Layer; mantenha a barra final |
| `SAP_COMPANY_DB` | Base SAP utilizada no login e nas operações |
| `SAP_USERNAME` | Conta de serviço que executa consultas e alterações |
| `SAP_PASSWORD` | Senha da conta de serviço; obrigatória |
| `SAP_TIMEOUT_MS` | Tempo limite em milissegundos; padrão 60000, mínimo 1000 |

Em desenvolvimento, o Main lê o `.env` na raiz ou, se ausente, no diretório `userData`. Variáveis de ambiente herdadas têm precedência no snapshot privado da configuração. Em produção, o pacote exige o arquivo `.env.enc` e o runtime correspondente.

As credenciais configuradas não substituem o login pessoal informado na interface.

```powershell
npm start
```

Não versione credenciais, arquivos de configuração de produção nem relatórios contendo dados reais.

## Guia de utilização

### 1. Acessar e consultar usuários

1. Confira a base SAP apresentada na tela de login.
2. Informe suas credenciais pessoais.
3. Aguarde a validação e a listagem dos usuários.
4. Consulte os indicadores e pesquise por código, nome ou chave interna.
5. Utilize **Atualizar usuários** para consultar dados recentes ou **Verificar conexão** para testar o acesso operacional.

Os indicadores mostram o estado de bloqueio de todos os registros consultados. Desbloqueado não significa necessariamente que o usuário esteja conectado, licenciado ou autorizado a executar outras operações do SAP.

### 2. Bloquear e desbloquear em lote

1. Selecione os usuários desejados na tabela.
2. Confira a quantidade total selecionada, inclusive os registros fora do filtro atual.
3. Clique em **Bloquear** ou **Desbloquear**.
4. Revise a confirmação de quantidade e base.
5. Aguarde o processamento e confira o resultado de cada usuário.

O botão de seleção geral atua somente sobre os registros visíveis na pesquisa; seleções anteriores permanecem. A fila descarta registros que já estão no estado pretendido e executa até dez alterações simultâneas.

Antes de enviar o lote, o sistema consulta novamente os usuários, grava um snapshot e verifica se os estados de bloqueio esperados continuam iguais. Em caso de divergência, solicita atualização da lista. Cada alteração é independente: uma falha não cancela automaticamente as demais nem desfaz alterações concluídas.

### 3. Editar um usuário individualmente

Clique no código ou nome do usuário para abrir o painel **Detalhes do usuário**.

| Campo | Comportamento |
| --- | --- |
| Código, nome e e-mail | Somente leitura |
| Chave interna | Somente leitura |
| Superusuário | Somente leitura |
| Bloqueado | Editável: Sim ou Não |
| Troca de senha | Nova senha opcional |

- Deixe a senha em branco para manter a senha atual.
- É possível alterar apenas o bloqueio, apenas a senha ou ambos.
- O aplicativo solicita confirmação, envia somente os campos alterados e atualiza a lista.
- A verificação de concorrência do bloqueio ocorre quando esse campo é alterado; não existe controle de versão da senha.
- O painel fecha após atualização e refresh bem-sucedidos. Em caso de falha ou cancelamento, apresenta o retorno.

A redefinição não exige informar a senha anterior do usuário-alvo: utiliza as permissões administrativas da conta de serviço. As políticas de senha e as autorizações efetivas são aplicadas pelo SAP.

## Integração com o SAP Business One

A comunicação utiliza o Service Layer em uma base configurada. O cliente HTTP mantém os cookies da sessão e encerra cada sessão operacional ao final da respectiva operação.

| Método | Recurso | Finalidade |
| --- | --- | --- |
| POST | `/Login` | Validar login pessoal ou iniciar sessão operacional |
| POST | `/Logout` | Encerrar sessão SAP |
| GET | `/Users` | Consultar usuários e acompanhar paginação |
| PATCH | `/Users(InternalKey)` | Alterar bloqueio e/ou senha |

### Mapeamento dos campos

| Campo SAP | Informação |
| --- | --- |
| `InternalKey` | Chave interna numérica usada para identificar alterações |
| `UserCode` | Código de usuário |
| `UserName` | Nome do usuário |
| `Superuser` | Indicador de superusuário |
| `eMail` | E-mail cadastrado |
| `Locked` | Indicador de bloqueio |
| `UserPassword` | Nova senha, enviada apenas quando solicitada |

A consulta utiliza `$select=InternalKey,UserCode,UserName,Superuser,eMail,Locked` e `$orderby=InternalKey`. O cliente acompanha `odata.nextLink` e `@odata.nextLink`, validando origem e evitando repetição de páginas.

Os indicadores `Locked` e `Superuser` seguem a representação do SAP: `tYES` (Sim) e `tNO` (Não). Os campos editáveis são restritos a `Locked` e `UserPassword`; não existe alteração de código, nome, e-mail, permissões ou concessão de superusuário.

### Sessões e autorização

```mermaid
sequenceDiagram
    participant O as Operador
    participant A as Electron Main
    participant S as Service Layer
    O->>A: Login pessoal
    A->>S: POST Login (operador)
    S-->>A: Sessão válida
    A->>S: POST Logout
    A->>S: POST Login (conta de serviço)
    A->>S: GET Users
    S-->>A: Lista de usuários
    A->>S: POST Logout
    A-->>O: Dashboard e histórico
```

O login pessoal valida a identidade no SAP, mas o aplicativo não verifica uma função administrativa específica nem vincula as permissões de cada escrita às credenciais desse operador. As operações utilizam a conta de serviço. Portanto, a distribuição do aplicativo e a concessão de acesso precisam ser controladas pela organização.

## Relatórios e histórico

A exportação gera um arquivo XLSX com todos os usuários da última consulta, independentemente do filtro visual, em uma aba denominada **Usuários**.

| Coluna | Cabeçalho | Conteúdo |
| --- | --- | --- |
| A | Bloqueado | Sim / Não |
| B | Super Usuário | Sim / Não |
| C | Usuário | Código SAP |
| D | Nome do Usuário | Nome cadastrado |
| E | Email | E-mail do usuário |
| F | Chave Interna | Identificador numérico |
| G | Resultado | Último resultado registrado na sessão |
| H | Data da consulta | Data e hora da consulta |

O relatório possui cabeçalho formatado com a identidade Lopes, primeira linha congelada e autofiltro.

### Histórico automático

Os snapshots são salvos na pasta `historico`, dentro do diretório de dados definido por `app.getPath('userData')`. Eles são gerados na atualização da lista e na reconsulta anterior às operações de escrita.

```text
historico/
├── 28.12.26_09.30.00.xlsx
├── 28.12.26_09.30.00_1.xlsx
└── 28.12.26_09.35.10.xlsx
```

Os nomes seguem `DD.MM.AA_HH.MM.SS.xlsx`; sufixos incrementais evitam sobrescrita. O botão **Histórico de consultas** abre o diretório no Explorador de Arquivos.

A planilha é um registro local de consultas e resultados, não uma trilha de auditoria centralizada e imutável. Não há retenção ou exclusão automática dos arquivos. Restrinja o acesso aos relatórios e defina procedimentos de retenção e descarte conforme a política de proteção de dados da organização.

## Build e distribuição

| Comando | Finalidade | Diretório |
| --- | --- | --- |
| `npm start` | Executar em desenvolvimento | — |
| `npm test` | Executar testes automatizados | — |
| `npm run test:ui` | Verificar a interface com SAP simulado | `artifacts/` |
| `npm run test:security` | Executar a mesma suíte de `npm test` | — |
| `npm run build` | Gerar pacote ZIP | `dist/secure/zip/` |
| `npm run build:portable` | Gerar executável portátil | `dist/secure/portable/` |
| `npm run build:installer` | Gerar instalador NSIS | `dist/secure/nsis/` |
| `npm run build:all` | Gerar todos os formatos | `dist/secure/all/` |

### Empacotamento protegido

O build utiliza `scripts/build-release.cjs` e exige uma configuração local válida. Os artefatos são gerados para Windows x64.

```mermaid
flowchart LR
    A[".env local"] --> B["AES-256-GCM"]
    B --> C[".env.enc + runtime"]
    C --> D["Pacote Electron / ASAR"]
    D --> E["Verificação de conteúdo"]
    E --> F["ZIP / Portable / NSIS"]
    F --> G["SECURITY-VALIDATION.json"]
```

O fluxo gera uma chave de 256 bits por build, valida a criptografia e a integridade da configuração, verifica o conteúdo empacotado e os artefatos finais quanto a dados em texto claro e remove a área temporária de construção. Se uma etapa falhar, o fluxo remove a saída não validada.

O arquivo `SECURITY-VALIDATION.json` registra as verificações realizadas pelo build e os hashes dos componentes. Ele não equivale a uma certificação externa de segurança.

**Importante:** a criptografia embarcada reduz a exposição direta do arquivo de configuração, mas não torna a chave ou as credenciais irrecuperáveis por engenharia reversa. Controle a distribuição, aplique o menor privilégio possível, monitore e rotacione a credencial operacional. Nunca publique pacotes contendo configuração de produção.

## Segurança e cuidados operacionais

- `contextIsolation` e `sandbox` habilitados; `nodeIntegration` desabilitado na janela principal.
- Política de segurança de conteúdo (CSP) e bloqueio de navegação e abertura de novas janelas.
- Validação de origem dos comandos IPC, autenticação e controle de operações simultâneas no Main.
- Comunicação HTTPS com validação TLS padrão do Node.js.
- Sessões pessoal e operacional independentes.
- Confirmação e reconsulta antes de alterações administrativas.
- Mascaramento de informações sensíveis nos retornos e descarte dos campos de senha após uso.
- Nenhum reenvio automático de escrita após timeout: confira o estado efetivo no SAP antes de tentar novamente.

### Limites e recomendações

- **Superusuários:** não são excluídos automaticamente da seleção. Proteja contas críticas e evite bloquear a conta operacional ou contas de emergência.
- **Concorrência:** a reconsulta reduz o risco de alterações sobre informações antigas, mas não equivale a bloqueio transacional nem garante exclusividade entre a conferência e o PATCH.
- **Falhas parciais:** não existe rollback automático de lotes; valide os resultados por registro.
- **Controle de acesso:** o login pessoal não substitui uma política administrativa própria. Restrinja o utilitário a operadores autorizados.
- **Produção:** homologue primeiro em uma base controlada, inclusive requisitos de senha, permissões, conectividade e compatibilidade do Service Layer.

## Testes e validação

```powershell
npm test
npm run test:ui
```

| Suíte | Cobertura |
| --- | --- |
| `tests/users.test.cjs` | Seleção, validação de registros, concorrência, falhas isoladas, login, paginação e geração de Excel |
| `tests/profile.test.cjs` | Validação da edição individual, senha opcional, campos permitidos e PATCH por chave interna |
| `scripts/verify-ui.cjs` | Fluxos de login, bloqueio, desbloqueio, perfil, senha, pesquisa, exportação e saída com SAP simulado |

A suíte de unidade/integração contém sete casos de teste. Os scripts de segurança do build verificam os pacotes gerados separadamente.

O [CHANGELOG.md](CHANGELOG.md) registra validações em ambiente simulado e indica que a homologação com SAP real e a execução em outro computador ainda devem ser realizadas. Testes simulados não substituem validação operacional.

## Histórico de versões

| Versão | Data | Principais mudanças |
| --- | --- | --- |
| **1.1.0** | 28/12/2026 | Detalhes individuais, alteração de bloqueio e/ou senha, verificação de concorrência, remoção da inversão de seleção e ampliação dos testes |
| **1.0.0** | 28/12/2026 | Login pessoal, consulta de usuários, bloqueio/desbloqueio em lote, relatórios Excel e distribuição protegida |

Consulte o [CHANGELOG.md](CHANGELOG.md) para o registro completo.

## Projetos relacionados

Outros utilitários da suíte SAP Electron:

- [Conciliação](https://github.com/yolmat/SAP-Electron-Conciliacao)
- [Cancelamento de Contas a Receber](https://github.com/yolmat/SAP-Electron-CancelamentoDeCr)
- [Cancelamento de Notas Fiscais](https://github.com/yolmat/SAP-Electron-CancelamentoNFs)
- [Criação de Pedidos](https://github.com/yolmat/SAP-Electron-CriacaoDePedidos)
- [Pedidos de Compra e Notas de Entrada](https://github.com/yolmat/SAP-Electron-Cria-oDePedidoDeCompra-NFs)

---

<div align="center">
  <strong>Lopes · Tecnologia da Informação</strong>
  <p>Desenvolvido por <a href="https://github.com/yolmat">yolmat</a> para apoiar rotinas administrativas no SAP Business One.</p>
  <sub>Utilitário independente, não constituindo produto oficial da SAP.</sub>
</div>
