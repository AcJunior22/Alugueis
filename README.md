# RentFlow — Gestão Inteligente de Aluguéis

Sistema para controle financeiro e operacional de imóveis, prédios/andares, inquilinos, cobranças mensais, recibos e manutenções.

## Como abrir o projeto

Basta dar **2 cliques no arquivo `index.html`** na pasta do computador para abrir direto no navegador (Chrome, Edge, Firefox, etc.) — **não é necessário instalar programas nem rodar comandos no terminal**.

> **Modo Local ou Google Drive (Multi-dispositivo):**
> * **Sem configurar servidor:** seus cadastros ficam salvos localmente no navegador (`localStorage`) e os anexos de PDF/imagens no `IndexedDB`. Use **Configurações & Backup** para exportar/importar `.json`.
> * **Com Google Drive:** conecte sua conta Google seguindo o guia [GOOGLE_DRIVE_SETUP.md](GOOGLE_DRIVE_SETUP.md) para salvar seus dados (`RentFlow/rentflow-data.json`) e anexos (`RentFlow/anexos/`) direto no seu Google Drive com detecção de conflitos entre PCs e celular.

---

## Principais Recursos

* **Painel Financeiro Completo:** KPIs de Receita Prevista, Recebida, Pendente/Atrasada, Resultado Líquido (descontando manutenções do locador), Taxa de Ocupação, alertas de contratos próximos do vencimento/reajuste e gráfico de evolução dos últimos 6 meses.
* **Cobranças Flexíveis & Snapshot Histórico:** ajuste multas, taxas extras, descontos e pagamentos parciais mês a mês sem alterar o valor base do imóvel nem sobrescrever meses anteriores já quitados.
* **Recibo com Valor por Extenso & Pix:** preenchimento automático dos dados do locador, cidade e envio de lembretes pelo WhatsApp já incluindo a sua chave Pix.
* **Anexos Locais e Histórico de Inquilinos:** anexe PDFs e imagens diretamente no navegador com visualização em tela e mantenha o histórico de moradores anteriores de cada unidade.
* **Backup & Restauração JSON:** exporte e importe toda a base de imóveis, prédios, cobranças e configurações com segurança.

---

## Mapa de Pastas e Arquivos (Onde mexer em cada coisa)

```text
Alugueis/
├── index.html                  # Estrutura das telas, modal Drive, menu lateral e modais (HTML)
├── README.md                   # Este guia rápido do projeto
├── GOOGLE_DRIVE_SETUP.md       # Passo a passo para ativar sincronização com Google Drive
│
├── css/                        # Estilos visuais (cores, fontes e layout)
│   ├── base.css                # Paleta de cores, fontes, menu lateral e topo
│   ├── components.css          # Botões, tabelas, busca, formulários e avisos (toasts)
│   ├── views.css               # Visual das abas (Visão Geral, Imóveis e Prédios)
│   ├── modals.css              # Visual das janelas, manutenções, recibo e configurações
│   └── drive.css               # Visual do status e modal de sincronização Google Drive
│
└── js/                         # Lógica do sistema (organizada no objeto window.RentFlow)
    ├── main.js                 # Liga o sistema, troca de abas, modais globais e cliques
    │
    ├── core/                   # Base e regras centrais
    │   ├── drive-config.js     # Client ID e nomes de pasta/arquivo no Google Drive
    │   ├── utils.js            # Datas locais, extenso PT-BR, máscaras, formatadores e listas
    │   ├── drive.js            # Autenticação OAuth Google, API Drive v3 e detecção de conflitos
    │   ├── files.js            # Anexos no Google Drive (gdrive://) e locais (IndexedDB)
    │   ├── seed.js             # Dados de exemplo do botão "Restaurar Demo"
    │   └── state.js            # Estado global, regras de negócio e persistência local/Drive
    │
    ├── views/                  # Uma para cada aba do menu lateral
    │   ├── dashboard.js        # Aba "Visão Geral" (KPIs, alertas, composição e 6 meses)
    │   ├── properties.js       # Aba "Meus Imóveis" (grade geral, agrupamento e filtros)
    │   ├── buildings.js        # Aba "Prédios & Andares" (quartos por andar e manutenção)
    │   └── payments.js         # Aba "Cobranças & Pagamentos" (baixa, filtro e WhatsApp)
    │
    └── modals/                 # Janelas que abrem por cima da tela
        ├── property-form.js    # Janela "Novo / Editar Imóvel" + arquivo de histórico
        ├── property-details.js # Janela "Ficha, Manutenções, Histórico & Visualizador"
        ├── building-modals.js  # Janela "Novo Prédio" + "Gerador de Quartos em Lote"
        ├── receipt.js          # Janela de "Recibo de Aluguel" (impressão e copiar texto)
        ├── payment-edit.js     # Janela de ajuste de cobrança (multa, desconto e parcial)
        ├── settings.js         # Janela "Configurações, Pix & Backup JSON"
        └── drive-modal.js      # Conexão Google Drive, resolução de conflitos e migração
```

---

## Dicas rápidas para futuras alterações

* **Mudar o cálculo mensal (ex: somar taxa de água ou desconto fixo):** edite `getPropertyCharges` e `getPaymentCharges` em `js/core/state.js`.
* **Mudar a mensagem automática do WhatsApp:** edite a função `openWhatsAppReminder` em `js/views/payments.js`.
* **Mudar o texto ou layout do Recibo impresso:** edite o HTML do `#receiptModal` no `index.html`, a lógica em `js/modals/receipt.js` e as regras `@media print` em `css/modals.css`.
* **Mudar as cores do sistema:** altere os códigos de cor no topo de `css/base.css` (`:root`).
