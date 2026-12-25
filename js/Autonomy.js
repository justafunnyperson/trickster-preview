TK.c.Autonomy={t:[["section",{"aria-label":"Levels of autonomy","style":"font-family:Inter,sans-serif; font-size:1.0625rem; line-height:1.6; color:#1B0E2E; padding:clamp(3.75rem,6.2vw,5.5rem) clamp(1.5rem,4.5vw,9.375rem); background:#FFFFFF; border-top:1px solid #DCD2E6; border-bottom:1px solid #DCD2E6","id":"autonomy"},[["div",{"style":"max-width:180rem; width:100%; margin:0 auto"},[" ",["h2",{"style":"font-family:Rubik,sans-serif; font-weight:600; font-size:clamp(1.8125rem,3.4vw,2.625rem); line-height:1.15; letter-spacing:-.015em; margin:0; text-wrap:balance; max-width:47.5rem"},["You choose how far the agent goes"]]," ",["p",{"style":"font-size:1.25rem; line-height:1.55; color:#5B4E6B; margin:0; max-width:46.25rem; text-wrap:pretty; margin-top:1rem"},["Start with advice, or let the agent do the work and sign the launch. Autopilot comes next."]]," ",["div",{"role":"group","aria-label":"Level","style":"display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center; margin-top:2rem"},[["sc-for",{"list":"{{ levels }}","as":"l"},[["button",{"type":"button","aria-pressed":"{{ l.pressed }}","onclick":"{{ l.pick }}","style":"{{ l.css }}"},["{{ l.label }}"]]]]]]," ",["div",{"style":"display:flex; flex-wrap:wrap; gap:1.5rem 2.5rem; margin-top:1.25rem; align-items:stretch"},[" ",["div",{"aria-live":"polite","style":"flex:1 1 21.25rem; min-width:0; box-sizing:border-box; background:#1B0E2E; color:#FFFFFF; border-radius:0.875rem; padding:1.875rem; display:flex; flex-direction:column; gap:0.875rem"},[" ",["span",{"style":"{{ cur.tagCss }}; align-self:flex-start"},["{{ cur.status }}"]],["h3",{"style":"font-family:Rubik,sans-serif; font-weight:600; font-size:1.3125rem; line-height:1.3; letter-spacing:-.01em; margin:0; font-size:1.6875rem"},["{{ cur.title }}"]],["p",{"style":"margin:0; color:#D0C4E0; text-wrap:pretty"},["{{ cur.text }}"]]," ",["div",{"style":"margin-top:auto; padding-top:0.75rem"},[["div",{"style":"display:flex; justify-content:space-between; gap:1rem; font-size:0.9375rem"},[["span",{},["Done by the agent"]],["strong",{"style":"font-weight:600"},["{{ share }}"]]]],["div",{"role":"img","aria-label":"{{ share }} steps done by the agent","style":"display:flex; gap:0.3125rem; margin-top:0.625rem"},[["sc-for",{"list":"{{ rows }}","as":"r"},[["span",{"style":"{{ r.seg }}"},[]]]]]]]]," "]]," ",["ul",{"style":"flex:2 1 32.5rem; min-width:0; margin:0; padding:0; list-style:none; border-bottom:1px solid #DCD2E6"},[" ",["sc-for",{"list":"{{ rows }}","as":"r"},[["li",{"style":"display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:0.6875rem 0; border-top:1px solid #DCD2E6"},[["span",{},["{{ r.k }}"]],["span",{"style":"{{ r.css }}"},["{{ r.v }}"]]]]]]," "]]," "]]," "]]]]],C:(function(){class Component extends DCLogic {
  choice(key, list, dark) {
    const cur = this.state[key];
    return list.map((it, i) => {
      const o = typeof it === 'string' ? { label: it, id: it } : it;
      const on = cur === (o.id ?? i);
      return { ...o, on, pressed: on ? 'true' : 'false', pick: () => this.setState({ [key]: o.id ?? i }), css: this.chip(on, dark), tab: this.tab(on, dark) };
    });
  }
  chip(on, dark) {
    const c = dark ? (on ? ['#7A2BD0', '#FFFFFF', '#C9A7FF'] : ['transparent', '#FFFFFF', '#6E5E86']) : (on ? ['#7A2BD0', '#FFFFFF', '#7A2BD0'] : ['#FFFFFF', '#1B0E2E', '#B9A6CF']);
    return 'min-height:2.75rem; padding:0 1rem; border-radius:0.5rem; cursor:pointer; font:600 0.9375rem/1.2 Rubik,sans-serif; background:' + c[0] + '; color:' + c[1] + '; border:1px solid ' + c[2];
  }
  tab(on, dark) {
    const c = dark ? (on ? ['#35205A', '#FFFFFF', '#C9A7FF'] : ['transparent', '#D0C4E0', '#3A2A52']) : (on ? ['#EDE4F6', '#1B0E2E', '#7A2BD0'] : ['#FFFFFF', '#1B0E2E', '#DCD2E6']);
    return 'display:block; width:100%; box-sizing:border-box; min-height:3.25rem; padding:0.8125rem 1rem; border-radius:0.625rem; cursor:pointer; text-align:left; font:600 1rem/1.35 Rubik,sans-serif; background:' + c[0] + '; color:' + c[1] + '; border:1px solid ' + c[2];
  }
  state = { l: 'sign' };
  renderVals() {
    const A = 'Agent', L = 'Agent, within your limits', Y = 'You';
    const D = {
      advise: { title: 'The agent advises, your team acts', status: 'Available', text: 'The agent studies your data and hands you hypotheses with a break-even point. Your team builds and launches in its own tools.', v: [A, A, Y, Y, Y, Y, Y, Y] },
      sign: { title: 'The agent does the work, you sign', status: 'How it works today', text: 'The agent goes from the hypothesis to a test that is ready to launch. It checks the test every day and stops at your limits. A named person signs each launch.', v: [A, A, A, A, 'You sign', A, A, 'You sign'] },
      auto: { title: 'You sign the limits once', status: 'In development', text: 'You sign a goal, a budget and the rules. The agent launches, stops and widens tests inside them. A higher budget still needs a person.', v: [A, A, A, A, L, A, A, L] }
    };
    const K = ['Find the problem', 'Write the hypothesis and break-even', 'Design and build the promotion', 'Set up the control group', 'Launch', 'Check the test every day', 'Stop at a limit', 'Widen or change a test'];
    const d = D[this.state.l], me = (v) => v[0] === 'A';
    const rows = K.map((k, i) => ({ k, v: d.v[i], a: me(d.v[i]) })).concat({ k: 'Raise the budget', v: Y, a: false }).map((r) => ({ ...r, seg: 'flex:1; height:0.75rem; border-radius:0.25rem; background:' + (r.a ? '#8B5CD6' : '#E8720C'), css: 'flex:none; max-width:52%; text-align:right; font:600 0.9375rem/1.35 Rubik,sans-serif; padding:0.375rem 0.6875rem; border-radius:0.5rem; ' + (r.a ? 'background:#EDE4F6; color:#4A1C86' : 'background:#FCEBDC; color:#8A4207') }));
    return {
      levels: this.choice('l', [{ id: 'advise', label: '1. Advise' }, { id: 'sign', label: '2. Agent with your signature' }, { id: 'auto', label: '3. Autopilot (in development)' }]),
      cur: { ...d, tagCss: 'display:inline-block; font:500 0.8125rem/1 JetBrains Mono,monospace; padding:0.4375rem 0.5625rem; border-radius:0.375rem; ' + (this.state.l === 'auto' ? 'background:#FCEBDC; color:#8A4207' : 'background:#35205A; color:#E3D2FF') },
      rows, share: rows.filter((r) => r.a).length + ' of ' + rows.length
    };
  }
}
return Component})()};
