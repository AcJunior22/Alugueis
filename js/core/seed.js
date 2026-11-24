/**
 * RentFlow - Dados de Demonstração (Seed Data) com Datas Dinâmicas
 * Usados na primeira abertura ou ao clicar em "Restaurar Demo".
 */
(function (RF) {
  'use strict';

  function getRelativeDateIso(daysDelta) {
    const today = RF.utils.getTodayLocal();
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysDelta);
    return RF.utils.toIsoDateLocal(dt);
  }

  function getRelativeMonthIso(monthsDelta, preferredDay) {
    const today = RF.utils.getTodayLocal();
    const target = new Date(today.getFullYear(), today.getMonth() + monthsDelta, 1);
    return RF.utils.clampDueDate(target.getFullYear(), target.getMonth(), preferredDay || 10);
  }

  function getDefaultSettings() {
    return {
      landlordName: 'Antonio',
      landlordRole: 'Proprietário',
      landlordDoc: '',
      city: 'São Paulo',
      pixKey: ''
    };
  }

  function getDefaultBuildings() {
    return [
      {
        id: 'bld-1',
        name: 'Edifício Residencial Central',
        address: 'Rua das Flores, 100 - Centro, São Paulo - SP',
        totalFloors: 2,
        description: 'Prédio residencial de 2 andares contendo quartos individuais mobiliados para locação.',
        maintenances: [
          {
            id: 'bmaint-1',
            date: getRelativeMonthIso(-1, 10),
            description: 'Limpeza e cloração semestral das caixas d\'água superiores e cisterna',
            cost: 550,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          },
          {
            id: 'bmaint-2',
            date: getRelativeMonthIso(0, 5),
            description: 'Revisão do motor do portão e substituição de molas das portas sociais',
            cost: 320,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          }
        ]
      }
    ];
  }

  function getDefaultProperties() {
    const today = RF.utils.getTodayLocal();
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const futureDay = today.getDate() < lastDayOfMonth ? Math.min(lastDayOfMonth, today.getDate() + 4) : lastDayOfMonth;
    const pastDay = today.getDate() > 1 ? Math.max(1, today.getDate() - 4) : 1;

    return [
      // 1º ANDAR: QUARTOS 1, 2, 3, 4 (Edifício Residencial Central)
      {
        id: 'prop-bld-1-1',
        buildingId: 'bld-1',
        floor: '1º Andar',
        unitNumber: 'Quarto 1',
        title: 'Quarto 1 - 1º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-1',
        rentValue: 750,
        condoValue: 100,
        iptuValue: 35,
        status: 'alugado',
        dueDay: 10,
        tenantName: 'Lucas Ferreira',
        tenantRg: '31.456.789-2 SSP/SP',
        tenantCpf: '312.456.789-01',
        tenantPhone: '11981112233',
        moveInDate: getRelativeMonthIso(-8, 10),
        moveOutDate: getRelativeMonthIso(4, 10),
        contractNumber: 'CTR-Q1-2026',
        contractDoc: '',
        incomeProof: 'Holerite CLT (R$ 2.800)',
        incomeProofDoc: '',
        guarantorName: 'Depósito Caução (2 meses)',
        guarantorCpf: 'R$ 1.500,00',
        guarantorPhone: '—',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-bld-1-2',
        buildingId: 'bld-1',
        floor: '1º Andar',
        unitNumber: 'Quarto 2',
        title: 'Quarto 2 - 1º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-2',
        rentValue: 750,
        condoValue: 100,
        iptuValue: 35,
        status: 'alugado',
        dueDay: 10,
        tenantName: 'Mariana Costa',
        tenantRg: '42.567.890-3 SSP/SP',
        tenantCpf: '423.567.890-12',
        tenantPhone: '11982223344',
        moveInDate: getRelativeMonthIso(-7, 1),
        moveOutDate: getRelativeMonthIso(5, 1),
        contractNumber: 'CTR-Q2-2026',
        contractDoc: '',
        incomeProof: 'Estágio + Garantia dos Pais',
        incomeProofDoc: '',
        guarantorName: 'Antônio Costa',
        guarantorCpf: '234.567.890-00',
        guarantorPhone: '11977778899',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-bld-1-3',
        buildingId: 'bld-1',
        floor: '1º Andar',
        unitNumber: 'Quarto 3',
        title: 'Quarto 3 - 1º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-3',
        rentValue: 750,
        condoValue: 100,
        iptuValue: 35,
        status: 'disponivel',
        dueDay: 10,
        tenantName: '',
        tenantRg: '',
        tenantCpf: '',
        tenantPhone: '',
        moveInDate: '',
        moveOutDate: '',
        contractNumber: '',
        contractDoc: '',
        incomeProof: '',
        incomeProofDoc: '',
        guarantorName: '',
        guarantorCpf: '',
        guarantorPhone: '',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-bld-1-4',
        buildingId: 'bld-1',
        floor: '1º Andar',
        unitNumber: 'Quarto 4',
        title: 'Quarto 4 - 1º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-4',
        rentValue: 750,
        condoValue: 100,
        iptuValue: 35,
        status: 'manutencao',
        dueDay: 10,
        tenantName: '',
        tenantRg: '',
        tenantCpf: '',
        tenantPhone: '',
        moveInDate: '',
        moveOutDate: '',
        contractNumber: '',
        contractDoc: '',
        incomeProof: '',
        incomeProofDoc: '',
        guarantorName: '',
        guarantorCpf: '',
        guarantorPhone: '',
        maintenances: [
          {
            id: 'maint-q4',
            date: getRelativeMonthIso(0, 3),
            description: 'Pintura interna e reparo no chuveiro elétrico',
            cost: 160,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          }
        ],
        tenantHistory: []
      },
      // 2º ANDAR: QUARTOS 1, 2, 3, 4 (Edifício Residencial Central)
      {
        id: 'prop-bld-1-5',
        buildingId: 'bld-1',
        floor: '2º Andar',
        unitNumber: 'Quarto 1',
        title: 'Quarto 1 - 2º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-5',
        rentValue: 800,
        condoValue: 100,
        iptuValue: 35,
        status: 'alugado',
        dueDay: 10,
        tenantName: 'Rafael Gomes',
        tenantRg: '53.678.901-4 SSP/SP',
        tenantCpf: '534.678.901-23',
        tenantPhone: '11983334455',
        moveInDate: getRelativeMonthIso(-9, 15),
        moveOutDate: getRelativeMonthIso(3, 15),
        contractNumber: 'CTR-Q5-2026',
        contractDoc: '',
        incomeProof: 'Extrato MEI',
        incomeProofDoc: '',
        guarantorName: 'Caução (2 meses)',
        guarantorCpf: 'R$ 1.600,00',
        guarantorPhone: '—',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-bld-1-6',
        buildingId: 'bld-1',
        floor: '2º Andar',
        unitNumber: 'Quarto 2',
        title: 'Quarto 2 - 2º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-6',
        rentValue: 800,
        condoValue: 100,
        iptuValue: 35,
        status: 'disponivel',
        dueDay: 10,
        tenantName: '',
        tenantRg: '',
        tenantCpf: '',
        tenantPhone: '',
        moveInDate: '',
        moveOutDate: '',
        contractNumber: '',
        contractDoc: '',
        incomeProof: '',
        incomeProofDoc: '',
        guarantorName: '',
        guarantorCpf: '',
        guarantorPhone: '',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-bld-1-7',
        buildingId: 'bld-1',
        floor: '2º Andar',
        unitNumber: 'Quarto 3',
        title: 'Quarto 3 - 2º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-7',
        rentValue: 800,
        condoValue: 100,
        iptuValue: 35,
        status: 'alugado',
        dueDay: 10,
        tenantName: 'Camila Rocha',
        tenantRg: '64.789.012-5 SSP/SP',
        tenantCpf: '645.789.012-34',
        tenantPhone: '11984445566',
        moveInDate: getRelativeMonthIso(-6, 1),
        moveOutDate: getRelativeMonthIso(6, 1),
        contractNumber: 'CTR-Q7-2026',
        contractDoc: '',
        incomeProof: 'Holerite CLT',
        incomeProofDoc: '',
        guarantorName: 'Rogério Rocha',
        guarantorCpf: '555.444.333-22',
        guarantorPhone: '11966667788',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-bld-1-8',
        buildingId: 'bld-1',
        floor: '2º Andar',
        unitNumber: 'Quarto 4',
        title: 'Quarto 4 - 2º Andar',
        type: 'Kitnet / Studio',
        address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
        ucNumber: '91028301-8',
        rentValue: 800,
        condoValue: 100,
        iptuValue: 35,
        status: 'disponivel',
        dueDay: 10,
        tenantName: '',
        tenantRg: '',
        tenantCpf: '',
        tenantPhone: '',
        moveInDate: '',
        moveOutDate: '',
        contractNumber: '',
        contractDoc: '',
        incomeProof: '',
        incomeProofDoc: '',
        guarantorName: '',
        guarantorCpf: '',
        guarantorPhone: '',
        maintenances: [],
        tenantHistory: []
      },

      // Imóveis Individuais / Avulsos
      {
        id: 'prop-1',
        buildingId: null,
        floor: null,
        unitNumber: 'Apto 402',
        title: 'Apartamento 402 - Ed. Jardins',
        type: 'Apartamento',
        address: 'Rua Oscar Freire, 1420 - Jardins, São Paulo - SP',
        ucNumber: '10928374-2',
        rentValue: 3200,
        condoValue: 650,
        iptuValue: 180,
        status: 'alugado',
        dueDay: futureDay,
        tenantName: 'Marcos Silva',
        tenantRg: '12.345.678-9 SSP/SP',
        tenantCpf: '123.456.789-00',
        tenantPhone: '11987654321',
        moveInDate: getRelativeDateIso(-345), // Próximo de completar 12 meses (alerta de reajuste)
        moveOutDate: getRelativeDateIso(385),
        contractNumber: 'CTR-2026/04',
        contractDoc: '',
        incomeProof: 'Holerite 3x aluguel (Aprovado)',
        incomeProofDoc: '',
        guarantorName: 'Roberto Silva',
        guarantorCpf: '987.654.321-11',
        guarantorPhone: '11999887766',
        maintenances: [
          {
            id: 'maint-1',
            date: getRelativeMonthIso(-2, 12),
            description: 'Troca da válvula hidra e reparo no registro do banheiro',
            cost: 220,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          }
        ],
        tenantHistory: []
      },
      {
        id: 'prop-2',
        buildingId: null,
        floor: null,
        unitNumber: 'Casa 12',
        title: 'Casa 12 - Condomínio Solar',
        type: 'Casa',
        address: 'Av. Brasil, 450 - Jardim América, São Paulo - SP',
        ucNumber: '20495811-0',
        rentValue: 4800,
        condoValue: 800,
        iptuValue: 320,
        status: 'alugado',
        dueDay: 5,
        tenantName: 'Beatriz Nogueira',
        tenantRg: '23.456.789-0 SSP/SP',
        tenantCpf: '234.567.890-11',
        tenantPhone: '11976543210',
        moveInDate: getRelativeMonthIso(-15, 5),
        moveOutDate: getRelativeMonthIso(9, 5),
        contractNumber: 'CTR-2025/12',
        contractDoc: '',
        incomeProof: 'Declaração de IR + Extratos PJ',
        incomeProofDoc: '',
        guarantorName: 'Antônio Nogueira',
        guarantorCpf: '321.654.987-00',
        guarantorPhone: '11988882233',
        maintenances: [
          {
            id: 'maint-2',
            date: getRelativeMonthIso(-2, 18),
            description: 'Revisão do motor do portão elétrico da garagem',
            cost: 350,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          },
          {
            id: 'maint-3',
            date: getRelativeMonthIso(-1, 22),
            description: 'Limpeza de calhas e impermeabilização da laje',
            cost: 600,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          }
        ],
        tenantHistory: []
      },
      {
        id: 'prop-3',
        buildingId: null,
        floor: null,
        unitNumber: 'Sala 801',
        title: 'Sala Comercial 801 - Financial Tower',
        type: 'Sala Comercial',
        address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
        ucNumber: '88201944-5',
        rentValue: 2900,
        condoValue: 750,
        iptuValue: 210,
        status: 'alugado',
        dueDay: 15,
        tenantName: 'Dr. Carlos Eduardo Mendes',
        tenantRg: '34.567.890-1 SSP/SP',
        tenantCpf: '345.678.901-22',
        tenantPhone: '11991234567',
        moveInDate: getRelativeDateIso(-340),
        moveOutDate: getRelativeDateIso(25), // Vence em 25 dias (alerta de término de contrato)
        contractNumber: 'CTR-2025/801',
        contractDoc: '',
        incomeProof: 'DECORE Contábil',
        incomeProofDoc: '',
        guarantorName: 'Seguro Fiança Porto Seguro',
        guarantorCpf: 'Apólice Nº 909182',
        guarantorPhone: '0800-727-2772',
        maintenances: [],
        tenantHistory: []
      },
      {
        id: 'prop-4',
        buildingId: null,
        floor: null,
        unitNumber: 'Studio 312',
        title: 'Studio 312 - Moema Live',
        type: 'Kitnet / Studio',
        address: 'Alameda dos Maracatins, 880 - Moema, São Paulo - SP',
        ucNumber: '33109281-7',
        rentValue: 2100,
        condoValue: 420,
        iptuValue: 110,
        status: 'alugado',
        dueDay: pastDay,
        tenantName: 'Larissa Menezes',
        tenantRg: '45.678.901-2 SSP/SP',
        tenantCpf: '456.789.012-33',
        tenantPhone: '11988887777',
        moveInDate: getRelativeMonthIso(-5, 1),
        moveOutDate: getRelativeMonthIso(7, 1),
        contractNumber: 'CTR-2026/312',
        contractDoc: '',
        incomeProof: 'Contrato de Trabalho CLT + Holerite',
        incomeProofDoc: '',
        guarantorName: 'Caução em Poupança (3 aluguéis)',
        guarantorCpf: 'R$ 6.300,00 custodiados',
        guarantorPhone: '—',
        maintenances: [
          {
            id: 'maint-4',
            date: getRelativeMonthIso(-1, 10),
            description: 'Desentupimento e sifão da pia da cozinha',
            cost: 140,
            responsible: 'Inquilino',
            status: 'Concluído',
            doc: ''
          }
        ],
        tenantHistory: []
      },
      {
        id: 'prop-5',
        buildingId: null,
        floor: null,
        unitNumber: 'Apto 105',
        title: 'Apartamento 105 - Vila Mariana',
        type: 'Apartamento',
        address: 'Rua Domingos de Morais, 2100 - Vila Mariana, São Paulo - SP',
        ucNumber: '55401928-9',
        rentValue: 2600,
        condoValue: 550,
        iptuValue: 140,
        status: 'disponivel',
        dueDay: 20,
        tenantName: '',
        tenantRg: '',
        tenantCpf: '',
        tenantPhone: '',
        moveInDate: '',
        moveOutDate: '',
        contractNumber: '',
        contractDoc: '',
        incomeProof: '',
        incomeProofDoc: '',
        guarantorName: '',
        guarantorCpf: '',
        guarantorPhone: '',
        maintenances: [
          {
            id: 'maint-5',
            date: getRelativeMonthIso(-1, 15),
            description: 'Pintura geral e reparo no gesso após desocupação',
            cost: 1200,
            responsible: 'Proprietário',
            status: 'Concluído',
            doc: ''
          }
        ],
        tenantHistory: [
          {
            id: 'hist-1',
            tenantName: 'Fernanda Albuquerque',
            tenantCpf: '789.123.456-00',
            tenantPhone: '11974445511',
            contractNumber: 'CTR-2024/105',
            moveInDate: getRelativeMonthIso(-14, 1),
            moveOutDate: getRelativeMonthIso(-2, 28),
            archivedAt: getRelativeMonthIso(-2, 28),
            reason: 'Desocupado / Encerramento de contrato'
          }
        ]
      }
    ];
  }

  function createDemoPayments(properties) {
    const props = properties || getDefaultProperties();
    const rented = props.filter(p => p.status === 'alugado');
    const today = RF.utils.getTodayLocal();
    const payments = {};

    // Meses anteriores (-5 a -1): histórico quitado com snapshot completo
    for (let offset = -5; offset <= -1; offset++) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() + offset, 1);
      const periodKey = RF.utils.getPeriodKey(monthDate);
      payments[periodKey] = rented.map(prop => {
        const rent = prop.rentValue || 0;
        const condo = prop.condoValue || 0;
        const iptu = prop.iptuValue || 0;
        const total = rent + condo + iptu;
        const dueDate = RF.utils.clampDueDate(monthDate.getFullYear(), monthDate.getMonth(), prop.dueDay);

        return {
          id: `pay-${prop.id}-${periodKey}`,
          propertyId: prop.id,
          dueDate,
          rent,
          condo,
          iptu,
          extraAmount: 0,
          extraNote: '',
          total,
          status: 'pago',
          paidAt: dueDate,
          paidAmount: total
        };
      });
    }

    // Mês atual: mix realista de pago, pendente e atrasado
    const currentKey = RF.utils.getPeriodKey(today);
    payments[currentKey] = rented.map(prop => {
      const rent = prop.rentValue || 0;
      const condo = prop.condoValue || 0;
      const iptu = prop.iptuValue || 0;
      const total = rent + condo + iptu;
      const dueDate = RF.utils.clampDueDate(today.getFullYear(), today.getMonth(), prop.dueDay);

      let status = RF.utils.isIsoDatePastDue(dueDate) ? 'atrasado' : 'pendente';
      let paidAt = null;
      let paidAmount = 0;

      if (prop.id === 'prop-2' || prop.id === 'prop-3' || prop.id === 'prop-bld-1-1' || prop.id === 'prop-bld-1-2') {
        status = 'pago';
        paidAt = RF.utils.getTodayIso();
        paidAmount = total;
      } else if (prop.id === 'prop-4') {
        status = 'atrasado';
      } else if (prop.id === 'prop-1') {
        status = RF.utils.isIsoDatePastDue(dueDate) ? 'atrasado' : 'pendente';
      }

      return {
        id: `pay-${prop.id}-${currentKey}`,
        propertyId: prop.id,
        dueDate,
        rent,
        condo,
        iptu,
        extraAmount: 0,
        extraNote: '',
        total,
        status,
        paidAt,
        paidAmount
      };
    });

    return payments;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  RF.seed = {
    getDefaultSettings: function () { return clone(getDefaultSettings()); },
    getDefaultBuildings: function () { return clone(getDefaultBuildings()); },
    getDefaultProperties: function () { return clone(getDefaultProperties()); },
    getDefaultPayments: function (props) { return createDemoPayments(props); }
  };
})(window.RentFlow = window.RentFlow || {});
