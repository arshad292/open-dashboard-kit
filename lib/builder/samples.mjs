import { DEFAULT_APPEARANCE, makeWidget, VERSION } from './model.mjs';

function sample(title, industry, dataset, specs) {
  return {
    version: VERSION, title, industry, appearance: { ...DEFAULT_APPEARANCE }, dataset,
    widgets: specs.map(([type, name, labelColumn, valueColumn, format = 'number', extra = {}], i) => ({
      ...makeWidget(type, 'sample-' + (i + 1), dataset), title: name, labelColumn, valueColumn, format, ...extra,
    })),
  };
}

export const samples = {
  commerce: sample('Commerce operations', 'Retail', {
    name: 'Demo orders', columns: ['Day','Channel','Revenue','Orders','Status'],
    rows: [
      ['2026-11-22','Direct',4820,44,'Paid'], ['2026-11-23','Organic',3580,32,'Paid'],
      ['2026-11-24','Referral',5310,51,'Paid'], ['2026-11-25','Direct',4180,40,'Pending'],
      ['2026-11-26','Social',6490,59,'Paid'], ['2026-11-27','Organic',6020,54,'Paid'],
      ['2026-11-28','Direct',7240,68,'Paid'], ['2026-11-29','Referral',5680,48,'Refunded'],
      ['2026-11-30','Social',8350,76,'Paid'],
    ],
  }, [
    ['kpi','Reported revenue','Channel','Revenue','currency'],
    ['kpi','Orders recorded','Channel','Orders'],
    ['status','Row status','Status','', 'number', { h: 2 }],
    ['trend','Daily revenue','Day','Revenue','currency'],
    ['bars','Revenue by channel','Channel','Revenue','currency',{ w: 4 }],
    ['table','Order summary','Day','Revenue'],
  ]),
  freight: sample('Freight control tower', 'Logistics', {
    name: 'Demo shipments', columns: ['Shipment','Carrier','Cost','Status','Milestone'],
    rows: [
      ['SHP-101','Atlas Freight',840,'In transit','Departed'],
      ['SHP-102','Blue Ocean',2100,'Exception','Customs review'],
      ['SHP-103','Northstar Air',3200,'Delivered','Proof received'],
      ['SHP-104','Blue Ocean',1820,'Delivered','Proof received'],
      ['SHP-105','Atlas Freight',610,'Pending','Awaiting dispatch'],
    ],
  }, [
    ['kpi','Freight charges','Carrier','Cost','currency'],
    ['status','Shipment states','Status',''],
    ['activity','Recent milestones','Shipment','Milestone'],
    ['bars','Charges by carrier','Carrier','Cost','currency'],
    ['table','Shipment register','Shipment','Cost'],
  ]),
  support: sample('Support workload', 'Customer support', {
    name: 'Demo tickets', columns: ['Ticket','Queue','Minutes','Status'],
    rows: [
      ['SUP-108','Billing',18,'Open'], ['SUP-112','Product',75,'In progress'],
      ['SUP-115','Shipping',27,'Closed'], ['SUP-120','Billing',44,'Closed'],
      ['SUP-123','Product',32,'Open'], ['SUP-125','Shipping',65,'Open'],
    ],
  }, [
    ['statistics','Resolution minutes','Queue','Minutes'],
    ['progress','Triage time allowance','Queue','Minutes','number',{ target: 300 }],
    ['status','Ticket states','Status',''],
    ['bars','Minutes by queue','Queue','Minutes'],
    ['activity','Recent tickets','Ticket','Status'],
    ['table','Ticket register','Ticket','Minutes'],
  ]),
};
export const blankDashboard = () => ({
  version: VERSION, title: 'Untitled dashboard', industry: 'General',
  appearance: { ...DEFAULT_APPEARANCE }, dataset: null, widgets: [],
});
