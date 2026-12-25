TK.c.Ask={t:[["section",{"aria-label":"Ask Trickster","style":"font-family:Inter,sans-serif; font-size:1.0625rem; line-height:1.6; color:#1B0E2E; background:#EDE4F6; padding:3.5rem clamp(1.5rem,4.5vw,9.375rem)"},[" ",["div",{"style":"max-width:180rem; width:100%; margin:0 auto; display:flex; flex-wrap:wrap; gap:1.75rem 3.5rem; align-items:flex-start"},[" ",["div",{"style":"flex:1 1 18.75rem; min-width:0"},[" ",["h2",{"style":"font-family:Rubik,sans-serif; font-weight:600; font-size:clamp(1.8125rem,3.4vw,2.625rem); line-height:1.15; letter-spacing:-.015em; margin:0; text-wrap:balance; font-size:1.75rem"},["Ask about Trickster"]]," ",["p",{"style":"margin:0; font-size:0.9375rem; line-height:1.55; color:#5B4E6B; text-wrap:pretty; margin-top:0.625rem; max-width:22.5rem"},["Answers come from this site. If your question is not here, ",["a",{"href":"Book.dc.html","style":"color:#4A1C86; font-weight:600"},["ask us directly"]],"."]]," "]]," ",["div",{"style":"flex:2 1 30rem; min-width:0; display:flex; flex-direction:column; gap:1rem"},[" ",["div",{"style":"display:flex; flex-wrap:wrap; gap:0.625rem"},[" ",["sc-for",{"list":"{{ qs }}","as":"q"},[["button",{"type":"button","aria-pressed":"{{ q.pressed }}","onclick":"{{ q.pick }}","style":"{{ q.css }}"},["{{ q.label }}"]]]]," "]]," ",["div",{"aria-live":"polite","style":"background:#FFFFFF; border-radius:0.75rem; padding:1.25rem 1.375rem"},[["p",{"style":"margin:0"},["{{ answer }}"]],["a",{"href":"{{ href }}","style":"display:inline-flex; align-items:center; min-height:2.75rem; color:#7A2BD0; font-weight:600; text-decoration:underline; text-underline-offset:0.25rem; text-decoration-thickness:1px; margin-top:0.25rem"},["{{ linkText }}"]]]]," "]]," "]]," "]]],C:(function(){class Component extends DCLogic {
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
  state = { q: 'what' };
  renderVals() {
    const list = [
      { id: 'what', label: 'What does “agentic” mean here?', a: 'The software does the work instead of giving your team tools to do it. Agents find the problem, write the hypothesis, design and build the promotion, run the test and report what it earned.', t: 'Meet the agents', h: 'Agents.dc.html' },
      { id: 'replace', label: 'Does it replace our CRM?', a: 'No. The agent works on top of it. Your CRM still sends the messages, and your platform still holds bonuses, wallets and wagering rules.', t: 'See how it connects', h: 'Campaigns.dc.html' },
      { id: 'auto', label: 'Does it run without people?', a: 'The agent does the work before and after the launch. The launch itself needs one signature from a named person on your team. An autopilot that works inside limits you sign once is in development.', t: 'See the levels of autonomy', h: 'Agents.dc.html#autonomy' },
      { id: 'proof', label: 'How do you prove a result?', a: 'Every promotion can run against a control group that gets nothing. We compare net revenue per player and show the margin of error, including when the answer is “not proven”.', t: 'Read the method', h: 'Proof.dc.html' },
      { id: 'cost', label: 'What does it cost?', a: 'The price depends on active players and brands. The pricing page shows what drives it and what is included.', t: 'See pricing', h: 'Pricing.dc.html' }
    ];
    const cur = list.find((x) => x.id === this.state.q);
    return { qs: this.choice('q', list), answer: cur.a, linkText: cur.t, href: cur.h };
  }
}
return Component})()};
