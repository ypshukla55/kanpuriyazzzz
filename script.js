// Load the latest statistics committed by the Instagram refresh workflow.
const numberFormat = new Intl.NumberFormat('en-US');

function setStat(name, value) {
  const formatted = numberFormat.format(value);
  document.querySelectorAll(`[data-stat="${name}"]`).forEach((element) => {
    element.textContent = formatted;
  });
}

async function loadInstagramStats() {
  try {
    const response = await fetch(`./stats.json?cacheBust=${Date.now()}`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`stats.json returned HTTP ${response.status}`);
    }

    const payload = await response.json();
    const stats = payload?.data;

    if (!stats || !Number.isFinite(Number(stats.followers)) ||
        !Number.isFinite(Number(stats.posts))) {
      throw new Error('stats.json is missing valid follower or post counts');
    }

    setStat('followers', Number(stats.followers));
    setStat('followers-value', Number(stats.followers));
    setStat('followers-compact', Number(stats.followers));
    if (Number.isFinite(Number(stats.following))) {
      setStat('following', Number(stats.following));
      setStat('following-value', Number(stats.following));
      setStat('following-compact', Number(stats.following));
    }
    setStat('posts', Number(stats.posts));
    setStat('posts-value', Number(stats.posts));
    setStat('posts-compact', Number(stats.posts));

    // Reach is available in stats.json for future display components.
    document.documentElement.dataset.statsUpdated = 'true';
    console.info('Instagram stats loaded from stats.json', {
      followers: Number(stats.followers),
      posts: Number(stats.posts),
      reach: Number(stats.reach ?? 0)
    });
  } catch (error) {
    // Keep the last-known HTML values visible if the JSON request fails.
    console.error('Could not refresh Instagram stats:', error);
  }
}

loadInstagramStats();
