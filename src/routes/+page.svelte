<script>
  import App from '../App.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>Talent workspace · ATS</title>
  <meta name="description" content="Review applicant profiles and manage recruiting workflows." />
</svelte:head>

<App {...data} />
