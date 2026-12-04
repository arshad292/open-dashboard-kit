// Deterministic fictional fixtures. Monetary fields use integer USD cents.
const sampleDay = Date.UTC(2026, 10, 30);
const day = offset => new Date(sampleDay + offset * 86400000).toISOString().slice(0, 10);
const pick = (items, index) => items[index % items.length];

const lanes = [
  ['Jebel Ali → Nhava Sheva', 'Ocean', 'Blue Ocean', 238000],
  ['Dubai → Riyadh', 'Road', 'Atlas Freight', 81000],
  ['Frankfurt → Dubai', 'Air', 'Northstar Air', 395000],
  ['Singapore → Jebel Ali', 'Ocean', 'Blue Ocean', 312000],
  ['Muscat → Dubai', 'Road', 'Atlas Freight', 67000],
  ['Mumbai → Dubai', 'Air', 'Northstar Air', 185000],
];

export function shipment(index) {
  const [route, mode, carrier, charge] = pick(lanes, index * 5 + Math.floor(index / 7));
  const status = pick(['Delivered', 'In transit', 'Delivered', 'Exception', 'In transit', 'Delivered', 'In transit'], index);
  const offset = status === 'Delivered' ? -2 - (index * 3 % 21) : index * 11 % 20 - 8;
  const delivered = status === 'Delivered' ? day(offset + (index % 4 === 0 ? 2 : -(index % 3))) : '';
  const exception = status === 'Exception'
    ? pick(['Customs review', 'Carrier rollover', 'Connection missed', 'Inspection hold'], Math.floor(index / 7))
    : status === 'In transit' && offset < 0 ? 'Past promised delivery' : '';
  return { route, carrier, mode, cost: charge + (index * 17323 % 94000), due: day(offset), delivered, status, exception };
}

const accounts = ['Juniper Labs', 'Ember Studio', 'Summit Works', 'Cedar Systems', 'Harbor Digital', 'Vale Robotics', 'Saltline Hotels', 'Beacon Medical', 'Aster Foods'];

export function opportunity(index) {
  const stage = pick(['Qualification', 'Proposal', 'Negotiation', 'Won', 'Lost'], index);
  return { account: pick(accounts, index), owner: pick(['Alex', 'Riley', 'Morgan'], index), stage,
    probability: pick([20, 50, 75, 100, 0], index), value: (3000 + (index * 7919 % 42000)) * 100,
    followup: stage === 'Won' || stage === 'Lost' ? '' : day((index * 5 % 16) - 3) };
}

const products = [
  ['Fold Task Light', 'Home', 7400], ['Grid Notebook', 'Stationery', 1400], ['Transit Sling', 'Travel', 5200], ['Ridge Flask', 'Lifestyle', 3400],
  ['Field Desk Tray', 'Home', 2800], ['Index Planner', 'Stationery', 2100], ['Overnight Holdall', 'Travel', 9800], ['Tide Tumbler', 'Lifestyle', 2400],
];

export function product(index) {
  const [name, category, unitPrice] = pick(products, index);
  const variant = ['Graphite', 'Oat', 'Fern', 'Ink'][Math.floor(index / products.length)];
  const sold = 8 + (index * 31 % 147);
  const returned = Math.floor(sold * (index % 12) / 100);
  const stock = index % 11 === 0 ? 0 : index * 19 % 148;
  return { product: name + ' · ' + variant, category, sold, returned, stock, reorder: Math.max(0, 24 - stock) + ' units below threshold',
    status: stock === 0 ? 'Out of stock' : stock < 24 ? 'Low stock' : 'In stock', revenue: (sold - returned) * unitPrice };
}

export function invoice(index) {
  const status = pick(['Paid', 'Open', 'Overdue', 'Part paid', 'Overdue'], index * 3 + Math.floor(index / 8));
  const offset = status === 'Overdue' ? -(1 + index * 13 % 87) : status === 'Paid' ? -7 - index % 20 : 2 + index * 7 % 31;
  const age = -offset;
  const aging = age <= 0 ? 'Current' : age <= 30 ? '1–30 days' : age <= 60 ? '31–60 days' : '61+ days';
  const amount = (480 + index * 1373 % 22000) * 100 + index * 29 % 100;
  return { customer: pick(accounts, index * 5), department: pick(['Operations', 'Sales', 'Services'], index * 7 + Math.floor(index / 5)),
    due: day(offset), aging, status, amount, balance: status === 'Paid' ? 0 : status === 'Part paid' ? Math.round(amount * (0.2 + (index % 5) * 0.1)) : amount };
}

const tasks = ['Validate onboarding flow', 'Review permissions', 'Add shipment status mapping', 'Check keyboard access', 'Draft migration guide', 'Confirm analytics totals', 'Verify export encoding', 'Review finance ledger'];

export function task(index) {
  const status = pick(['Done', 'In progress', 'Blocked', 'To do'], index * 3 + Math.floor(index / 5));
  return { task: pick(tasks, index) + ' · ' + pick(['Release', 'Portal', 'Reporting', 'Data', 'Operations'], Math.floor(index / tasks.length)),
    team: pick(['Engineering', 'Design', 'Operations'], Math.floor(index / 4)), owner: pick(['Avery', 'Casey', 'Finley', 'Jordan', 'Taylor'], index * 3),
    priority: pick(['High', 'Medium', 'Low'], Math.floor(index / 2)), status, hours: 2 + index * 7 % 23,
    blocker: status === 'Blocked' ? pick(['Awaiting data contract', 'Design approval needed', 'Waiting on dependency', 'Review required'], Math.floor(index / 3)) : '' };
}

export function account(index) {
  const first = pick(['Avery', 'Casey', 'Finley', 'Jordan', 'Taylor', 'Quinn', 'Sage', 'Reese'], index);
  const last = pick(['Quill', 'Hawke', 'Morrow', 'Vale', 'Wren'], Math.floor(index / 8));
  return { name: first + ' ' + last, role: pick(['Viewer', 'Editor', 'Admin', 'Analyst'], index * 3 + Math.floor(index / 5)),
    department: pick(['Finance', 'Operations', 'Engineering', 'Support'], Math.floor(index / 3)),
    status: pick(['Active', 'Active', 'Invited', 'Suspended', 'Active'], index * 3), mfa: index % 4 === 0 ? 'Not enabled' : 'Enabled', seats: 1 };
}
