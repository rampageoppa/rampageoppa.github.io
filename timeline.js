(() => {
  const list = document.querySelector('#experience .timeline');
  if (!list || !('ResizeObserver' in window)) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('branches');
  list.before(svg);
  list.parentElement.classList.add('charted');

  const roles = Array.from(list.querySelectorAll('li'), item => {
    const [from, to] = item.querySelectorAll('time');
    return {
      kind: item.className,
      label: item.querySelector('.dates'),
      from: from.dateTime,
      to: to?.dateTime
    };
  });
  // Nest shorter, overlapping roles one lane further out on the same side.
  const laneFor = role => {
    if (role.kind === 'education') return 0;
    const side = role.kind === 'industry' ? -1 : 1;
    const depth = roles.filter(other => other.kind === role.kind &&
      other.from < role.from && (!other.to || other.to > role.from)).length;
    return side * (1 + depth);
  };
  for (const role of roles) role.lane = laneFor(role);
  const left = Math.min(0, ...roles.map(role => role.lane));
  const right = Math.max(0, ...roles.map(role => role.lane));
  const dates = [...new Set(roles.flatMap(r => [r.from, r.to]).filter(Boolean))].sort().reverse();

  function draw() {
    const { top, width, height } = svg.getBoundingClientRect();
    const compact = window.matchMedia('(max-width: 760px)').matches;
    const inset = compact ? 8 : 30;
    const gap = (width - 2 * inset) / Math.max(1, right - left);
    const spine = inset - left * gap;
    const tracks = [];
    const pins = [];
    const levels = new Map();
    let present = height;

    // Each label marks the end of a role. On phones the two current labels stack.
    for (const role of roles) {
      const { label, kind, to, lane } = role;
      const rect = label.getBoundingClientRect();
      const y = rect.top + rect.height / 2 - top;
      const x = spine + lane * gap;
      role.x = x;
      role.y = y;
      if (to) levels.set(to, y);
      else present = Math.min(present, y);
      const edge = kind === 'research' ? width - 7 : 7;
      const size = compact ? 5 : 6.5;
      const pin = kind === 'industry'
        ? `<rect class="pin" x="-${size}" y="-${size}" width="${2*size}" height="${2*size}" rx="2"/>`
        : kind === 'education'
        ? `<path class="pin" d="M0 -8 8 0 0 8 -8 0Z"/>`
        : `<circle class="pin" r="${size}"/>`;
      pins.push(`<g class="${kind}">
        <path class="guide" d="M${edge} ${y}H${x}"/>
        <g transform="translate(${x} ${y})">
          ${to ? '' : `<circle class="halo" r="${size + (compact ? 2 : 5)}"/>`}
          ${pin}
        </g></g>`);
    }

    // Space intervening starts in date order between the visible end labels.
    levels.set(dates[dates.length - 1], height - 6);
    let prev = 0;
    dates.forEach((date, i) => {
      if (!levels.has(date)) return;
      const start = levels.get(dates[prev]);
      for (let j = prev + 1; j < i; j++) {
        levels.set(dates[j], start + (levels.get(date) - start) * (j - prev) / (i - prev));
      }
      prev = i;
    });

    tracks.push(`<path class="stem" d="M${spine} ${levels.get(dates[0])}V${height - 6}"/>`);
    for (const { x, y, from, to, kind, lane } of roles) {
      const join = levels.get(from);
      if (kind === 'education') {
        tracks.push(`<path class="track education" d="M${x} ${y}V${join}"/>
          <circle class="cap" cx="${x}" cy="${join}" r="4"/>`);
        continue;
      }

      const parent = x - Math.sign(lane) * gap;
      const bend = Math.min(36, gap * 1.25, (join - y) * .75);
      const start = to ? y : present;
      tracks.push(`<path class="track ${kind}" d="M${x} ${start}V${join - bend}
        C${x} ${join - bend * .3} ${parent} ${join - bend * .7} ${parent} ${join}"/>`);
    }
    svg.innerHTML = tracks.join('') + pins.join('');
  }

  const observer = new ResizeObserver(draw);
  observer.observe(list);
  observer.observe(svg);
  for (const { label } of roles) observer.observe(label.parentElement);
})();
