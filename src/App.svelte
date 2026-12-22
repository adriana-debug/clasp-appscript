<script>
  import { db, save } from './store.svelte.js';
  import Dashboard from './Dashboard.svelte';
  import Openings from './Openings.svelte';
  import Requisitions from './Requisitions.svelte';
  import Icon from './lib/Icon.svelte';
  import TalentWorkspace from './lib/TalentWorkspace.svelte';

  let { candidates = [], sourceError = '', sheetUrl } = $props();
  let page = $state('Talents');
  let applicationTab = $state('Applications');
  let role = $state(db.role);

  $effect(() => {
    db.role = role;
    save();
  });

  function go(target) {
    page = target === 'Job openings' ? 'Publications' : target === 'Job requisitions' ? 'Requisitions' : 'Dashboard';
  }
</script>

<div class="app-backdrop">
  <div class="app-frame">
    <header class="topbar">
      <nav class="global-nav" aria-label="Main navigation">
        <button class={page === 'Talents' ? 'active' : ''} onclick={() => (page = 'Talents')}><Icon name="talent" />Talents</button>
        <button class={page === 'Archive' ? 'active' : ''} onclick={() => (page = 'Archive')}><Icon name="archive" />Archive</button>
        <button class={page === 'Employees' ? 'active' : ''} onclick={() => (page = 'Employees')}><Icon name="employees" />Employees</button>
        <button class={page === 'Publications' ? 'active' : ''} onclick={() => (page = 'Publications')}><Icon name="publication" />Publications</button>
        <button class={page === 'Reports' || page === 'Dashboard' ? 'active' : ''} onclick={() => (page = 'Dashboard')}><Icon name="report" />Reports</button>
        <details class="tools-menu">
          <summary><Icon name="briefcase" /><span>Recruiting tools</span><Icon name="chevron" /></summary>
          <div class="tools-popover">
            <button onclick={() => (page = 'Dashboard')}>Dashboard</button>
            <button onclick={() => (page = 'Requisitions')}>Job requisitions</button>
            <button onclick={() => (page = 'Publications')}>Job openings</button>
          </div>
        </details>
      </nav>
      <div class="topbar-actions">
        {#if sheetUrl}
          <a class="icon-button top-icon" href={sheetUrl} target="_blank" rel="noreferrer" aria-label="Open candidate spreadsheet"><Icon name="mail" /></a>
        {/if}
        <button class="icon-button top-icon history-action" aria-label="Application history" onclick={() => { page = 'Talents'; applicationTab = 'History'; }}><Icon name="calendar" /></button>
        <details class="header-menu info-action">
          <summary class="icon-button top-icon" aria-label="Data source information"><Icon name="info" /></summary>
          <div class="header-popover">
            <strong>Applicant data</strong>
            <p>Records load from the link-shared spreadsheet. Restrict access and add authentication before any public deployment.</p>
            <a href={sheetUrl} target="_blank" rel="noreferrer">Open source <Icon name="external" size={14} /></a>
          </div>
        </details>
        <div class="profile-chip">
          <span class="profile-initials" aria-hidden="true">RC</span>
          <label class="sr-only" for="role-select">Acting as</label>
          <select id="role-select" bind:value={role} aria-label="Acting as">
            {#each ['Recruiter', 'Hiring Manager', 'Recruitment Manager'] as option}
              <option value={option}>{option}</option>
            {/each}
          </select>
        </div>
        <details class="header-menu settings-action">
          <summary class="icon-button top-icon" aria-label="Workspace settings"><Icon name="settings" /></summary>
          <div class="header-popover">
            <strong>Workspace behavior</strong>
            <p>Role switching is a demo. A/B/C reviews and archived applications are saved in this browser only.</p>
          </div>
        </details>
      </div>
    </header>

    {#if page === 'Talents' || page === 'Archive'}
      <section class="page-titlebar">
        <h1>Senior Frontend Developer</h1>
        <span class="title-context">Applicant review</span>
      </section>
      <nav class="section-nav" aria-label="Applicant sections">
        {#each ['Applications', 'History', 'Reports'] as tab}
          <button class={applicationTab === tab ? 'current' : ''} onclick={() => (applicationTab = tab)}>
            <Icon name={tab === 'Applications' ? 'employees' : tab === 'History' ? 'clock' : 'report'} />
            {tab}
          </button>
        {/each}
        {#if sheetUrl}
          <a class="add-application" href={sheetUrl} target="_blank" rel="noreferrer">
            <Icon name="plus" />Add application
          </a>
        {/if}
      </nav>
      <TalentWorkspace
        {candidates}
        {sourceError}
        {sheetUrl}
        mode={page === 'Archive' ? 'archive' : 'applications'}
        subtab={applicationTab}
      />
    {:else if page === 'Employees'}
      <section class="page-titlebar"><h1>Employees</h1></section>
      <main class="empty-module">
        <Icon name="employees" size={28} />
        <h2>Employee records aren't in this source</h2>
        <p>The linked spreadsheet contains applicant assessments, not employee records.</p>
        <button class="primary-button" onclick={() => (page = 'Talents')}>Return to talents</button>
      </main>
    {:else}
      <section class="page-titlebar"><h1>{page === 'Publications' ? 'Job openings' : page === 'Requisitions' ? 'Job requisitions' : 'Dashboard'}</h1></section>
      <div class="legacy-layout">
        <nav class="legacy-nav" aria-label="Recruiting workspace">
          <button onclick={() => (page = 'Talents')}>Applicant review</button>
          <button class={page === 'Dashboard' ? 'active' : ''} onclick={() => (page = 'Dashboard')}>Dashboard</button>
          <button class={page === 'Requisitions' ? 'active' : ''} onclick={() => (page = 'Requisitions')}>Job requisitions</button>
          <button class={page === 'Publications' ? 'active' : ''} onclick={() => (page = 'Publications')}>Job openings</button>
        </nav>
        <main class="legacy-content">
          {#if page === 'Dashboard'}
            <Dashboard {go} />
          {:else if page === 'Publications'}
            <Openings />
          {:else}
            <Requisitions />
          {/if}
        </main>
      </div>
    {/if}
  </div>
</div>
