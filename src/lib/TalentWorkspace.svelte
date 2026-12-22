<script>
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import Icon from './Icon.svelte';

  let { candidates = [], sourceError = '', sheetUrl, mode = 'applications', subtab = 'Applications' } = $props();
  let selectedId = $state('');
  let activeDetailTab = $state('Detail');
  let searchOpen = $state(false);
  let query = $state('');
  let ratings = $state({});
  let archivedIds = $state([]);
  let loadedLocalState = $state(false);
  let localStateError = $state('');

  onMount(() => {
    try {
      const savedRatings = JSON.parse(localStorage.getItem('ats-review-ratings') || '{}');
      const savedArchives = JSON.parse(localStorage.getItem('ats-review-archive') || '[]');
      ratings = savedRatings && typeof savedRatings === 'object' && !Array.isArray(savedRatings) ? savedRatings : {};
      archivedIds = Array.isArray(savedArchives) ? savedArchives.filter((id) => typeof id === 'string') : [];
    } catch (error) {
      localStateError = 'Browser review preferences could not be loaded.';
      console.error('Unable to load applicant review preferences:', error);
    }
    loadedLocalState = true;
  });

  $effect(() => {
    if (!browser || !loadedLocalState) return;
    try {
      localStorage.setItem('ats-review-ratings', JSON.stringify(ratings));
      localStorage.setItem('ats-review-archive', JSON.stringify(archivedIds));
      localStateError = '';
    } catch (error) {
      localStateError = 'Browser review preferences could not be saved.';
      console.error('Unable to save applicant review preferences:', error);
    }
  });

  const visibleCandidates = $derived.by(() => {
    const needle = query.trim().toLowerCase();
    return candidates.filter((candidate) => {
      const isArchived = archivedIds.includes(candidate.id);
      const inCurrentView = mode === 'archive' ? isArchived : !isArchived;
      const matches = !needle || `${candidate.name} ${candidate.email}`.toLowerCase().includes(needle);
      return inCurrentView && matches;
    });
  });

  const candidate = $derived(
    visibleCandidates.find((item) => item.id === selectedId) ?? visibleCandidates[0] ?? null
  );
  const ratedCandidates = $derived(candidates.filter((item) => item.qualificationRate !== null));
  const averageRate = $derived(
    ratedCandidates.length
      ? ratedCandidates.reduce((total, item) => total + item.qualificationRate, 0) / ratedCandidates.length
      : null
  );

  $effect(() => {
    if (!visibleCandidates.some((item) => item.id === selectedId)) {
      selectedId = visibleCandidates[0]?.id ?? '';
    }
  });

  function initials(name) {
    return name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
  }

  function formattedDate(value) {
    if (!value) return 'Not provided';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
  }

  function score(value) {
    return value === null ? 'Not provided' : `${Math.round(value * 100)}%`;
  }

  function assessmentPreview(value) {
    const firstSentence = value.split(/[.!?]\s/)[0];
    return firstSentence === value ? value : `${firstSentence}.`;
  }

  function setRating(grade) {
    if (!candidate) return;
    ratings = { ...ratings, [candidate.id]: grade };
  }

  function toggleArchive() {
    if (!candidate) return;
    archivedIds = archivedIds.includes(candidate.id)
      ? archivedIds.filter((id) => id !== candidate.id)
      : [...archivedIds, candidate.id];
  }

  function safeLinkedIn(value) {
    return /^https?:\/\//i.test(value) ? value : '';
  }

  function phoneHref(value) {
    const number = value.replace(/[^\d+*#]/g, '');
    return number.replace(/\D/g, '').length >= 3 ? `tel:${number}` : '';
  }
</script>

<div class="candidate-toolbar">
  <div class="list-tools">
    <button
      class={`icon-button list-filter${searchOpen ? ' toolbar-active' : ''}`}
      aria-label={searchOpen ? 'Hide applicant search' : 'Search applicants'}
      onclick={() => (searchOpen = !searchOpen)}
    ><Icon name="sliders" /></button>
    {#if searchOpen}
      <label class="sr-only" for="candidate-search">Search applicants</label>
      <input id="candidate-search" class="candidate-search" placeholder="Search applicants" bind:value={query} />
    {/if}
  </div>
  <div class="detail-tabs" role="tablist" aria-label="Applicant details">
    {#each ['Detail', 'Evaluation', 'Communication', 'History'] as tab}
      <button
        role="tab"
        aria-selected={activeDetailTab === tab}
        class={activeDetailTab === tab ? 'chosen' : ''}
        onclick={() => (activeDetailTab = tab)}
      >
        <Icon name={tab === 'Detail' ? 'talent' : tab === 'Evaluation' ? 'thumb' : tab === 'Communication' ? 'mail' : 'clock'} />
        {tab}
      </button>
    {/each}
  </div>
  <details class="actions-menu">
    <summary>Actions<Icon name="chevron" /></summary>
    <div class="actions-popover">
      {#if candidate}
        <button onclick={toggleArchive}>{archivedIds.includes(candidate.id) ? 'Restore application' : 'Archive application'}</button>
      {/if}
      {#if sheetUrl}<a href={sheetUrl} target="_blank" rel="noreferrer">Open source spreadsheet<Icon name="external" size={14} /></a>{/if}
    </div>
  </details>
</div>

<div class="workspace-columns">
  <aside class="candidate-list" aria-label={mode === 'archive' ? 'Archived applicants' : 'Applicants'}>
    {#if sourceError}
      <div class="source-error" role="alert">
        <strong>Applicant data unavailable</strong>
        <p>{sourceError}</p>
        {#if sheetUrl}<a href={sheetUrl} target="_blank" rel="noreferrer">Check the spreadsheet <Icon name="external" size={14} /></a>{/if}
      </div>
    {:else if visibleCandidates.length}
      {#each visibleCandidates as item (item.id)}
        <button
          class={`candidate-row${candidate?.id === item.id ? ' selected' : ''}`}
          aria-current={candidate?.id === item.id ? 'true' : undefined}
          onclick={() => {
            selectedId = item.id;
            activeDetailTab = 'Detail';
          }}
        >
          <span class="row-status-icon"><Icon name="target" size={14} /></span>
          <span class="row-eye"><Icon name="eye" size={14} /></span>
          <span class="candidate-row-main">
            <span class="candidate-row-name">{item.name}</span>
            <span class={`status-pill${item.status === 'New' ? ' status-new' : ''}`}>{item.status}</span>
          </span>
          <span class="row-grades" aria-label={ratings[item.id] ? `Local rating ${ratings[item.id]}` : 'No local rating'}>
            {#each ['A', 'B', 'C'] as grade}
              <span class={`${ratings[item.id] === grade ? `grade-active${grade === 'A' ? ' grade-a' : ''}${grade === 'C' ? ' grade-c' : ''}` : ''}`}>{grade}</span>
            {/each}
          </span>
          <span class="row-rate">{score(item.qualificationRate)}</span>
          <span class="row-actions" aria-hidden="true">
            <Icon name="talent" size={14} /><Icon name="thumb" size={14} /><Icon name="mail" size={14} /><Icon name="clock" size={14} />
          </span>
        </button>
      {/each}
    {:else if mode === 'archive'}
      <div class="list-empty"><Icon name="archive" /><strong>No archived applications</strong><span>Archive an application from its Actions menu.</span></div>
    {:else if !sourceError}
      <div class="list-empty"><Icon name="search" /><strong>No applicants found</strong><span>Try another search or check the source spreadsheet.</span></div>
    {/if}
  </aside>

  <main class="candidate-detail">
    {#if subtab === 'Reports'}
      <section class="report-panel">
        <h2>Applicant overview</h2>
        <div class="report-line"><span>Applications in source</span><strong>{candidates.length}</strong></div>
        <div class="report-line"><span>Assessment scores available</span><strong>{ratedCandidates.length}</strong></div>
        <div class="report-line"><span>Average qualification rate</span><strong>{score(averageRate)}</strong></div>
        <p>These figures reflect the linked spreadsheet; local A/B/C reviews are stored only in this browser.</p>
      </section>
    {:else if subtab === 'History'}
      <section class="review-card history-card">
        <h2>Application history</h2>
        {#if candidate}
          <div class="history-entry"><span class="history-dot"></span><div><strong>Application received</strong><span>{formattedDate(candidate.submittedAt)}</span></div></div>
          {#if ratings[candidate.id]}
            <div class="history-entry"><span class="history-dot"></span><div><strong>Local review recorded: {ratings[candidate.id]}</strong><span>Stored in this browser</span></div></div>
          {/if}
        {:else}
          <p>{sourceError || 'No applicant history is available in this view.'}</p>
        {/if}
        <p>History beyond the submission date is not available in the source spreadsheet.</p>
      </section>
    {:else if !candidate}
      <section class="profile-placeholder">
        <div class="placeholder-icon"><Icon name="talent" size={22} /></div>
        <h2>{sourceError ? 'Connect applicant data' : 'Select an applicant'}</h2>
        <p>{sourceError || 'Choose a row from the list to review the application.'}</p>
        {#if sourceError && sheetUrl}<a href={sheetUrl} target="_blank" rel="noreferrer">Open spreadsheet <Icon name="external" size={14} /></a>{/if}
      </section>
    {:else if activeDetailTab === 'Detail'}
      <section class="profile-card">
        <div class="avatar" aria-hidden="true">{initials(candidate.name)}</div>
        <div class="profile-name-block">
          <h2>{candidate.name}</h2>
          <p><Icon name="pin" size={15} /> Location not provided in source</p>
          <p class="profile-subline">{candidate.experience ? `${candidate.experience} years of experience` : 'Experience not provided'}</p>
        </div>
        <div class="profile-contact">
          {#if candidate.email}
            <a href={`mailto:${candidate.email}`}><Icon name="mail" size={15} />{candidate.email}</a>
          {:else}<span><Icon name="mail" size={15} />Email not provided</span>{/if}
          {#if candidate.phone && phoneHref(candidate.phone)}
            <a href={phoneHref(candidate.phone)}><Icon name="phone" size={15} />{candidate.phone}</a>
          {:else if candidate.phone}<span><Icon name="phone" size={15} />{candidate.phone}</span>
          {:else}<span><Icon name="phone" size={15} />Phone not provided</span>{/if}
          {#if safeLinkedIn(candidate.linkedin)}
            <a href={safeLinkedIn(candidate.linkedin)} target="_blank" rel="noreferrer"><Icon name="external" size={15} />LinkedIn profile</a>
          {:else}<span><Icon name="external" size={15} />LinkedIn not provided</span>{/if}
        </div>
        <div class="profile-extra">
          <span>Submitted</span>
          <strong>{formattedDate(candidate.submittedAt)}</strong>
          <span>Application type</span>
          <strong>{candidate.formMode || 'Not provided'}</strong>
        </div>
      </section>

      <section class="comment-card">
        <h3><Icon name="publication" size={16} /> Assessment comment</h3>
        {#if candidate.assessment}
          <p>{assessmentPreview(candidate.assessment)}</p>
        {:else}
          <p class="muted-copy">No assessment comment is available in the source spreadsheet.</p>
        {/if}
      </section>

      <div class="profile-grid">
        <section class="data-card">
          <h3><Icon name="briefcase" size={16} /> Short resume</h3>
          <dl>
            <div><dt>Occupation</dt><dd>Not provided</dd></div>
            <div><dt>Career stage</dt><dd>Not provided</dd></div>
            <div><dt>Management position</dt><dd>Not provided</dd></div>
            <div><dt>Work experience</dt><dd>{candidate.experience ? `${candidate.experience} years` : 'Not provided'}</dd></div>
            <div><dt>Qualification rate</dt><dd>{score(candidate.qualificationRate)}</dd></div>
            <div><dt>Skills</dt><dd>Not provided</dd></div>
          </dl>
        </section>

        <section class="data-card">
          <h3><Icon name="talent" size={16} /> Personal data</h3>
          <dl>
            <div><dt>Mother tongue</dt><dd>Not provided</dd></div>
            <div><dt>Nationalities</dt><dd>Not provided</dd></div>
            <div><dt>Home town</dt><dd>Not provided</dd></div>
            <div><dt>Driving licenses</dt><dd>Not provided</dd></div>
            <div><dt>Work permit</dt><dd>Not provided</dd></div>
            <div><dt>Expected salary</dt><dd>Not provided</dd></div>
            <div><dt>Notice period</dt><dd>Not provided</dd></div>
            <div><dt>Possible start date</dt><dd>Not provided</dd></div>
          </dl>
        </section>

        <section class="data-card lower-card">
          <h3><Icon name="language" size={16} /> Languages</h3>
          <p class="empty-card-copy">Language proficiency isn't included in the linked spreadsheet.</p>
          <div class="language-empty" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
        </section>

        <section class="data-card lower-card">
          <h3><Icon name="attachment" size={16} /> Documents</h3>
          <p class="empty-card-copy">No documents are linked in the source sheet.</p>
          {#if sheetUrl}<a class="source-link" href={sheetUrl} target="_blank" rel="noreferrer">View source record <Icon name="external" size={14} /></a>{/if}
        </section>
      </div>
    {:else if activeDetailTab === 'Evaluation'}
      <section class="review-card">
        <h2>Qualification evaluation</h2>
        <div class="score-summary">
          <div><span>Source qualification rate</span><strong>{score(candidate.qualificationRate)}</strong></div>
          <div><span>Years of experience</span><strong>{candidate.experience || 'Not provided'}</strong></div>
        </div>
        <div class="assessment-copy">
          <h3>Assessment</h3>
          <p>{candidate.assessment || 'No assessment comment is available in the source spreadsheet.'}</p>
        </div>
        <fieldset class="local-rating">
          <legend>Your local review <span>Saved in this browser only</span></legend>
          <div>
            {#each ['A', 'B', 'C'] as grade}
              <button class={ratings[candidate.id] === grade ? 'rating-selected' : ''} aria-pressed={ratings[candidate.id] === grade} onclick={() => setRating(grade)}>{grade}</button>
            {/each}
          </div>
        </fieldset>
      </section>
    {:else if activeDetailTab === 'Communication'}
      <section class="review-card communication-card">
        <h2>Communication</h2>
        <p>Use the contact details provided in the source spreadsheet.</p>
        {#if candidate.email}<a href={`mailto:${candidate.email}`}><Icon name="mail" />{candidate.email}</a>{/if}
        {#if candidate.phone && phoneHref(candidate.phone)}
          <a href={phoneHref(candidate.phone)}><Icon name="phone" />{candidate.phone}</a>
        {:else if candidate.phone}
          <p><Icon name="phone" />{candidate.phone}</p>
        {/if}
        {#if safeLinkedIn(candidate.linkedin)}<a href={safeLinkedIn(candidate.linkedin)} target="_blank" rel="noreferrer"><Icon name="external" />LinkedIn profile</a>{/if}
        {#if !candidate.email && !candidate.phone && !candidate.linkedin}<p class="muted-copy">No contact details are available for this applicant.</p>{/if}
      </section>
    {:else}
      <section class="review-card history-card">
        <h2>Application history</h2>
        <div class="history-entry"><span class="history-dot"></span><div><strong>Application received</strong><span>{formattedDate(candidate.submittedAt)}</span></div></div>
        {#if ratings[candidate.id]}
          <div class="history-entry"><span class="history-dot"></span><div><strong>Local review recorded: {ratings[candidate.id]}</strong><span>Stored in this browser</span></div></div>
        {/if}
        <p>History beyond the submission date is not available in the source spreadsheet.</p>
      </section>
    {/if}
    {#if localStateError}<p class="local-state-error" role="status">{localStateError}</p>{/if}
  </main>
</div>
