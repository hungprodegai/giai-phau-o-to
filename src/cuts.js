/**
 * Nhát cắt đầu tiên khi bấm "Cắt đôi".
 * Cắt đúng giữa cụm thường là vừa đẹp. Những cụm dưới đây thì không: giữa cụm là khe trống, chỉ có ống dẫn,
 * hoặc chi tiết chính nằm lệch / nằm nghiêng nên cắt giữa sẽ hụt.
 * Mỗi dòng:  mã cụm (* = L hoặc R, # = số thứ tự): [hướng cắt, chi tiết mà mặt cắt phải đi qua tâm (bỏ trống = giữa cụm)]
 */
const CUTS = {
  // cả hệ thống
  'sys-engine': ['z', 'engine/crank'], 'sys-steering': ['z', 'column'], 'sys-brakes': ['z', 'booster'], 'sys-suspension': ['z', 'rsL/m1'], 'sys-wheels': ['x', 'wFL'],
  'sys-electric': ['z', 'bat'], 'sys-fuel': ['z', 'ftank/pump'], 'sys-hvac': ['z', 'engine/accomp'], 'sys-interior': ['z', 'seatL'],
  // động cơ
  'engine/turbo': ['z', 'nut'], 'engine/oilpump': ['z', 'inner'], 'engine/oilpump/relief': ['x'], 'engine/oilfilter': ['x', 'tube'], 'engine/tens': ['z', 'pulley'], 'engine/timing/tens': ['x', 'plunger'],
  'engine/coils': ['z'], 'engine/coils/coil#': ['z'], 'engine/plugs': ['z'],
  'engine/head/valvesEx': ['x', 'v1'], 'engine/head/valvesIn': ['x', 'v1'],
  'engine/rail': ['z', 'feed'], 'engine/rail/inj#': ['x', 'body'],
  // truyền động
  clutch: ['z', 'disc'], gearbox: ['z', 'main'], 'gearbox/shift': ['z', 'lever/cap'], 'gearbox/shift/lever': ['z', 'cap'], transfer: ['z', 'main'], fdiff: ['z', 'inner'],
  propF: ['z'], propR: ['z'], 'cv*': ['x', 'shaft'], 'cv*/out': ['x', 'inner'], 'raxle/ax*': ['x', 'shaft'],
  // phanh, moay-ơ, treo, lái
  'br*': ['x', 'cal/pis'], 'br*/cal': ['x', 'pis'], 'brR*': ['z', 'shoe1'], 'hub*': ['x', 'hub'],
  'fs*': ['x', 'coil/damp'], 'fs*/coil': ['x', 'damp'], 'fs*/coil/damp': ['x'], 'rs*': ['z', 'm1'], 'sh*/g/damp': ['z'],
  rack: ['x', 'bar'], 'rack/tie*': ['x', 'sock'], stab: ['x', 'bu'],
  // làm mát, xả, thân xe
  fans: ['z', 'fanR'], exh: ['z', 'cat'], 'exh/o#': ['z', 'tip'], 'step*': ['z', 'board'], bmount: ['z', 'm1R'], tools: ['z', 'ext'], wash: ['z', 'tank'],
};
export const cutOf = (id) => CUTS[id] ?? CUTS[id.replace(/[LR](?=\/|$)/, '*').replace(/\d+$/, '#')] ?? [];
