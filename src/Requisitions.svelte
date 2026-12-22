<script>
  import { db, nextId, log, today, canApprove, used } from './store.svelte.js';
  const fields = [['title','Job title'],['department','Department'],['client','Client / campaign'],['manager','Hiring manager'],['type','Employment type',['Full-time','Part-time','Contract']],['positions','Number of positions','number'],['arrangement','Work arrangement',['On-site','Hybrid','Remote']],['location','Location'],['salary','Salary range'],['skills','Required skills'],['experience','Experience requirements'],['priority','Hiring priority',['Low','Medium','High','Urgent']],['target','Target hiring date','date'],['description','Job description','area'],['reason','Business justification','area']];
  let form = $state(null), q = $state('');
  const blank = () => ({ type: 'Full-time', arrangement: 'On-site', priority: 'Medium', positions: 1 });
  function submit(e) {
    e.preventDefault();
    const i = db.reqs.findIndex((r) => r.id === form.id);
    if (i < 0) db.reqs.push({ ...form, id: nextId('REQ'), status: 'Draft', created: today(), history: [] });
    else db.reqs[i] = form;
    log(`Saved requisition ${form.title}`); form = null;
  }
  function move(r, status) {
    r.status = status;
    r.history.push({ status, by: db.role, date: today() });
    log(`${r.id}: ${status}`);
  }
  function convert(r) {
    db.jobs.push({ id: nextId('JOB'), reqId: r.id, title: r.title, department: r.department, positions: r.positions - used(r.id), recruiters: '', deadline: r.target, status: 'Draft', created: today() });
    log(`Created opening from ${r.id}`);
  }
</script>
{#if form}
  <form class="grid gap-3 rounded-xl bg-white p-4 sm:grid-cols-2" onsubmit={submit}>
    {#each fields as [key, label, kind]}
      <label class="text-sm">{label}
        {#if Array.isArray(kind)}<select bind:value={form[key]}>{#each kind as o}<option>{o}</option>{/each}</select>
        {:else if kind === 'area'}<textarea rows="3" bind:value={form[key]}></textarea>
        {:else if kind === 'number'}<input type="number" min="1" required bind:value={form[key]} />
        {:else}<input type={kind ?? 'text'} required={key === 'title' || key === 'department'} bind:value={form[key]} />{/if}
      </label>
    {/each}
    <div class="flex gap-2 sm:col-span-2"><button class="primary">Save requisition</button><button type="button" onclick={() => (form = null)}>Cancel</button></div>
  </form>
{:else}
  <div class="mb-3 flex gap-2"><input placeholder="Search job title" bind:value={q} /><button class="primary shrink-0" onclick={() => (form = blank())}>New requisition</button></div>
  <div class="overflow-x-auto rounded-xl bg-white"><table class="w-full">
    <thead><tr><th>ID</th><th>Role</th><th>Headcount</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>
      {#each db.reqs.filter((r) => r.title.toLowerCase().includes(q.toLowerCase())) as r (r.id)}
        <tr><td>{r.id}</td><td>{r.title}<br><span class="text-slate-500">{r.department}, {r.priority}</span></td>
          <td>{used(r.id)} of {r.positions}</td>
          <td>{r.status}{#each r.history as h}<div class="text-xs text-slate-500">{h.date}: {h.status} ({h.by})</div>{/each}</td>
          <td><div class="flex flex-wrap gap-1">
            {#if r.status === 'Draft' || r.status === 'Returned'}
              <button onclick={() => (form = $state.snapshot(r))}>Edit</button><button onclick={() => move(r, 'Pending Approval')}>Submit for approval</button>
            {:else if r.status === 'Pending Approval' && canApprove()}
              <button class="primary" onclick={() => move(r, 'Approved')}>Approve</button><button onclick={() => move(r, 'Returned')}>Return</button><button onclick={() => move(r, 'Rejected')}>Reject</button>
            {:else if r.status === 'Approved' && used(r.id) < r.positions}
              <button onclick={() => convert(r)}>Create job opening</button>
            {/if}
          </div></td></tr>
      {:else}<tr><td colspan="5">No requisitions found. Use New requisition to add one.</td></tr>{/each}
    </tbody>
  </table></div>
{/if}
