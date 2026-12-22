<script>
  let { name, size = 16, strokeWidth = 1.8 } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={strokeWidth}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#if name === 'talent' || name === 'employees'}
    {#if name === 'employees'}<path d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H7.4A3.4 3.4 0 0 0 4 18.4V20" /><circle cx="10" cy="7.5" r="3.5" /><path d="M17 11a3.2 3.2 0 0 0 0-6.2M20 20v-1.6a3.4 3.4 0 0 0-2.6-3.3" />
    {:else}<circle cx="12" cy="8" r="3.2" /><path d="M5 20a7 7 0 0 1 14 0" />{/if}
  {:else if name === 'archive'}
    <path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6" />
  {:else if name === 'publication'}
    <path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6" />
  {:else if name === 'report'}
    <path d="M4 19V5M4 19h17M8 16v-5M13 16V8M18 16V4" />
  {:else if name === 'briefcase'}
    <rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
  {:else if name === 'mail'}
    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" />
  {:else if name === 'calendar'}
    <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" />
  {:else if name === 'clock'}
    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
  {:else if name === 'info'}
    <circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" />
  {:else if name === 'settings'}
    <circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.3 1-1.3 2.2-1.6-.6a8 8 0 0 1-1.8 1l-.3 1.7h-2.6l-.3-1.7a8 8 0 0 1-1.8-1l-1.6.6-1.3-2.2 1.3-1a8 8 0 0 1 0-2l-1.3-1L9.5 9.8l1.6.6a8 8 0 0 1 1.8-1l.3-1.7h2.6l.3 1.7a8 8 0 0 1 1.8 1l1.6-.6 1.3 2.2-1.3 1a8 8 0 0 1-.1 2z" />
  {:else if name === 'pin'}
    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />
  {:else if name === 'phone'}
    <path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-4-2-2 2a13 13 0 0 1-6-6l2-2-2-4Z" />
  {:else if name === 'plus'}
    <path d="M12 5v14M5 12h14" />
  {:else if name === 'chevron'}
    <path d="m7 10 5 5 5-5" />
  {:else if name === 'search'}
    <circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" />
  {:else if name === 'eye'}
    <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" />
  {:else if name === 'target'}
    <circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" />
  {:else if name === 'thumb'}
    <path d="M7 10v10H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h3ZM7 20h9.2a2 2 0 0 0 1.9-1.4l2-6A2 2 0 0 0 18.2 10H14l.7-3.5A2.2 2.2 0 0 0 12.5 4L7 10" />
  {:else if name === 'sliders'}
    <path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /><circle cx="10" cy="18" r="2" fill="currentColor" />
  {:else if name === 'attachment'}
    <path d="m21 11.5-8.8 8.8a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.4-8.4" />
  {:else if name === 'language'}
    <path d="M4 5h11M9.5 3v2c0 5-2.5 8.5-6 10M5 9c1.2 2.8 3.5 5 6.5 6M13 21l4-10 4 10M14.5 17h5" />
  {:else if name === 'external'}
    <path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
  {:else if name === 'check'}
    <path d="m5 12 4 4L19 6" />
  {:else if name === 'close'}
    <path d="m6 6 12 12M18 6 6 18" />
  {/if}
</svg>
