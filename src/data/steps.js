// Draft process wording from plan v1.0 / KT. Pending Gate 3 claims review.
export const steps = [
  { n: 1, title: 'Authorization', doc: 'Authorization letter', text: 'We confirm the customer\'s authorization and the plant allotment before any load is booked.' },
  { n: 2, title: 'Gate pass', doc: 'Gate pass', text: 'We raise the gate pass and manage the queue at the plant so the bulker is not kept waiting without a reason.' },
  { n: 3, title: 'Silo loading', doc: 'Loading record', text: 'The customer\'s sealed pneumatic bulker is loaded at the silo under our coordination.' },
  { n: 4, title: 'Weighbridge', doc: 'Weighbridge slip', text: 'Gross and tare weights are recorded and reconciled. Differences above the agreed tolerance are flagged.' },
  { n: 5, title: 'Invoice', doc: 'GST invoice and e-way bill', text: 'The invoice and e-way bill are issued for the load, so every tonne has its paper.' },
];
