<script>
  import { db, log, nextId, today, used } from './store.svelte.js';
  const statuses = ['Draft', 'Pending Approval', 'Open', 'On Hold', 'Filled', 'Closed', 'Cancelled'];
  let error = $state('');
  function setStatus(j, e) {
    const next = e.target.value, req = db.reqs.find((r) => r.id === j.reqId);
    error = '';
    if (j.status === 'Cancelled' && used(j.reqId) + j.positions > req.positions) {
      error = `${j.id} would exceed the approved headcount of ${req.id}.`; e.target.value = j.status; return;
    }
    j.status = next; log(`${j.id}: ${next}`);
  }
  function duplicate(j) {
    const req = db.reqs.find((r) => r.id === j.reqId), left = req.positions - used(j.reqId);
    error = left > 0 ? '' : `No approved headcount left on ${req.id}. Raise a new requisition.`;
    if (left > 0) db.jobs.push({ ...$state.snapshot(j), id: nextId('JOB'), positions: Math.min(left, j.positions), status: 'Draft', created: today() });
  }
</script>
{#if error}<p role="alert" class="mb-3 text-red-700">{error}</p>{/if}
<div class="overflow-x-auto rounded-xl bg-white"><table class="w-full min-w-[50rem]">
  <thead><tr><th>Opening</th><th>Positions</th><th>Recruiters</th><th>Deadline</th><th>Status</th><th></th></tr></thead>
  <tbody>
    {#each db.jobs as j (j.id)}
      <tr><td>{j.title}<br><span class="text-slate-500">{j.id} from {j.reqId}</span></td><td>{j.positions}</td>
        <td><input aria-label="Recruiters" placeholder="Names, comma separated" bind:value={j.recruiters} /></td>
        <td><input aria-label="Deadline" type="date" bind:value={j.deadline} /></td>
        <td><select aria-label="Status" value={j.status} onchange={(e) => setStatus(j, e)}>{#each statuses as s}<option>{s}</option>{/each}</select></td>
        <td><button onclick={() => duplicate(j)}>Duplicate</button></td></tr>
    {:else}<tr><td colspan="6">No openings yet. Approve a requisition, then create an opening from it.</td></tr>{/each}
  </tbody>
</table></div>
