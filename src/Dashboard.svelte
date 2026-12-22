<script>
  import { db, today } from './store.svelte.js';
  import CountUp from './lib/CountUp.svelte';
  import SpotlightCard from './lib/SpotlightCard.svelte';
  let { go } = $props();
  let dept = $state(''), from = $state(''), to = $state('');
  const match = (x) => (!dept || x.department === dept) && (!from || x.created >= from) && (!to || x.created <= to);
  const reqs = $derived(db.reqs.filter(match)), jobs = $derived(db.jobs.filter(match));
  const open = $derived(jobs.filter((j) => j.status === 'Open'));
  const cards = $derived([
    ['Active vacancies', open.length, 'Job openings'],
    ['Open positions', open.reduce((n, j) => n + j.positions, 0), 'Job openings'],
    ['Open requisitions', reqs.filter((r) => r.status !== 'Rejected' && r.status !== 'Approved').length, 'Job requisitions'],
    ['Overdue openings', open.filter((j) => j.deadline && j.deadline < today()).length, 'Job openings']
  ]);
  const countForStatus = (status) => jobs.filter((job) => job.status === status).length;
</script>
<div class="mb-4 grid gap-2 sm:grid-cols-3">
  <label class="text-sm">Department<select bind:value={dept}><option value="">All</option>{#each [...new Set(db.reqs.map((r) => r.department))] as d}<option>{d}</option>{/each}</select></label>
  <label class="text-sm">From<input type="date" bind:value={from} /></label>
  <label class="text-sm">To<input type="date" bind:value={to} /></label>
</div>
<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
  {#each cards as [label, value, target] (label)}
    <SpotlightCard theme="light" spotlightColor="#1d4ed8" class="!rounded-xl !p-5">
      <button class="!border-0 !bg-transparent !p-0 text-left" onclick={() => go(target)}>
        <span class="block text-4xl font-bold"><CountUp to={value} duration={1} /></span>{label}
      </button>
    </SpotlightCard>
  {/each}
</div>
<h2 class="mt-6 mb-2 font-bold">Vacancy status</h2>
{#each ['Draft', 'Open', 'On Hold', 'Filled', 'Closed', 'Cancelled'] as s}
  <div class="flex items-center gap-2 text-sm"><span class="w-20">{s}</span><span class="h-3 rounded bg-blue-700" style="width:{(countForStatus(s) / (jobs.length || 1)) * 60}%"></span>{countForStatus(s)}</div>
{/each}
