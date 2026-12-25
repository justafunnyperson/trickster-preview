TK.c.AgentBar={t:[["section",{"aria-label":"What the agent does here","style":"font-family:Inter,sans-serif; background:#1B0E2E; color:#FFFFFF; padding:1.625rem clamp(1.5rem,4.5vw,9.375rem)"},[" ",["div",{"style":"max-width:180rem; width:100%; margin:0 auto; display:flex; flex-wrap:wrap; gap:1.125rem 2.5rem; align-items:center"},[" ",["div",{"style":"flex:0 1 14.375rem; min-width:0"},[["p",{"style":"margin:0; font-size:0.875rem; line-height:1.5; color:#B3A6C4"},["The agent on this page"]],["p",{"style":"margin:2px 0 0; font:600 1.3125rem/1.3 Rubik,sans-serif"},["{{ a.who }}"]]]]," ",["ol",{"style":"flex:3 1 35rem; min-width:0; margin:0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(9.375rem,100%),1fr)); gap:0.625rem"},[["sc-for",{"list":"{{ steps }}","as":"s"},[["li",{"style":"background:#2F1C47; border-radius:0.625rem; padding:0.6875rem 0.875rem; font-size:0.9375rem; line-height:1.4; display:flex; gap:0.625rem"},[["span",{"aria-hidden":"true","style":"font:500 0.8125rem/1.6 JetBrains Mono,monospace; color:#C9A7FF"},["{{ s.n }}"]],["span",{},["{{ s.t }}"]]]]]]]]," ",["div",{"style":"flex:1 1 12.5rem; min-width:0; border-left:3px solid #E8720C; padding-left:0.875rem"},[["p",{"style":"margin:0; font-size:0.875rem; line-height:1.5; color:#B3A6C4"},["Your part"]],["p",{"style":"margin:2px 0 0; font-size:1rem; font-weight:600; line-height:1.4"},["{{ a.you }}"]]]]," "]]," "]]],C:(function(){class Component extends DCLogic {
  renderVals() {
    const D = {
      experiments: ['Experimenter', ['Splits players at random', 'Keeps a group with no offer', 'Says how many players it needs', 'Reports yes, no or not yet'], 'Sign the launch'],
      predictions: ['Analyst', ['Reads the play history', 'Estimates what comes next', 'Compares it with what happened', 'Suggests whom to test'], 'Switch a model on'],
      promotions: ['Designer', ['Takes the chosen mechanic', 'Designs it in your brand', 'Writes the rules and odds', 'Prepares versions to test'], 'Edit anything before you sign'],
      campaigns: ['Builder', ['Builds the audience', 'Prepares emails and banners', 'Sets the rules and terms', 'Puts it all in one campaign'], 'Sign the launch'],
      mechanics: ['Strategist', ['Starts from your goal', 'Shortlists the mechanics', 'Works out the break-even', 'Proposes one to test'], 'Say yes, no or change it'],
      mechanic: ['Designer', ['Sets the steps and the reward', 'Applies your brand', 'Writes the player rules', 'Prepares versions to test'], 'Edit anything before you sign'],
      playbook: ['Strategist', ['Takes the problem from the Analyst', 'Writes the hypothesis', 'Picks the mechanic', 'Works out the break-even'], 'Say yes, no or change it'],
      proof: ['Controller', ['Compares with the control group', 'Takes off the reward costs', 'Shows the margin of error', 'Advises a stop when it loses'], 'Keep, change or stop'],
      assistants: ['Your assistant and ours', ['Your assistant passes on a goal', 'The Trickster agents do the work', 'A draft comes back to the chat', 'The report follows'], 'Sign the launch'],
      trust: ['Guardian', ['Checks each reward', 'Leaves out players on a break', 'Holds the budget cap', 'Stops the campaign at a limit'], 'Set the rules and the cap'],
      pricing: ['Controller', ['Works out the break-even', 'Counts the rewards', 'Counts the platform fee', 'Reports what is left'], 'Set the budget']
    };
    const [who, st, you] = D[this.props.k] || D.experiments;
    return { a: { who, you }, steps: st.map((t, i) => ({ t, n: i + 1 })) };
  }
}
return Component})()};
