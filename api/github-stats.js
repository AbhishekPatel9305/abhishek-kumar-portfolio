const USERNAME = "AbhishekPatel9305";

const DEFAULT_LANG_COLORS = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  PHP: "#4F5D95",
  "Jupyter Notebook": "#DA5B0B",
  Shell: "#89e051",
};

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    allPublicRepos: repositories(privacy: PUBLIC, ownerAffiliations: OWNER) {
      totalCount
    }
    repositories(first: 100, privacy: PUBLIC, isFork: false, ownerAffiliations: OWNER) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 8, orderBy: {field: SIZE, direction: DESC}) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
          }
        }
      }
    }
  }
}
`;

const TILE_FILE_MAP = {
  contribs: "stat-contribs.svg",
  repos: "stat-repos.svg",
  stars: "stat-stars.svg",
  followers: "stat-followers.svg",
  lower: "stats-lower.svg",
};

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatIstNow() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dd = String(ist.getUTCDate()).padStart(2, "0");
  const mmm = months[ist.getUTCMonth()];
  const yyyy = ist.getUTCFullYear();
  const hh = String(ist.getUTCHours()).padStart(2, "0");
  const mm = String(ist.getUTCMinutes()).padStart(2, "0");
  return `${dd} ${mmm} ${yyyy} · ${hh}:${mm} IST`;
}

async function fetchViaGraphQL(token) {
  const resp = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": `${USERNAME}-live-stats-api`,
    },
    body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: USERNAME } }),
  });
  if (!resp.ok) throw new Error(`GraphQL HTTP ${resp.status}`);
  const payload = await resp.json();
  if (payload.errors || !payload.data?.user) {
    throw new Error(`GraphQL error: ${JSON.stringify(payload.errors || "missing user")}`);
  }

  const user = payload.data.user;
  const repos = user.repositories.nodes || [];
  const originalRepos = Number(user.repositories.totalCount || 0);
  const totalRepos = Number(user.allPublicRepos.totalCount || originalRepos);
  const forkRepos = Math.max(0, totalRepos - originalRepos);
  const totalStars = repos.reduce((sum, r) => sum + Number(r.stargazerCount || 0), 0);
  const followers = Number(user.followers.totalCount || 0);

  const calendar = user.contributionsCollection.contributionCalendar;
  const totalContribs = Number(calendar.totalContributions || 0);
  const weeklyTotals = (calendar.weeks || []).slice(-16).map((w) =>
    (w.contributionDays || []).reduce((sum, d) => sum + Number(d.contributionCount || 0), 0)
  );

  const langBytes = new Map();
  const langColors = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node.name;
      const color = edge.node.color || DEFAULT_LANG_COLORS[name] || "#94A3B8";
      langBytes.set(name, (langBytes.get(name) || 0) + Number(edge.size || 0));
      langColors.set(name, color);
    }
  }
  const sorted = [...langBytes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topSum = sorted.reduce((s, [, sz]) => s + sz, 0) || 1;
  const topLangs = sorted.map(([name, sz]) => ({
    name,
    pct: (sz / topSum) * 100,
    color: langColors.get(name) || "#60A5FA",
  }));

  return {
    totalRepos,
    originalRepos,
    forkRepos,
    totalStars,
    followers,
    totalContribs,
    weeklyTotals,
    topLangs,
    updatedIst: formatIstNow(),
  };
}

async function fetchViaPublicApis() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${USERNAME}-live-stats-api`,
  };

  const [userResp, reposResp, contribResp] = await Promise.all([
    fetch(`https://api.github.com/users/${USERNAME}`, { headers }),
    fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner`, { headers }),
    fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`, {
      headers: { "User-Agent": `${USERNAME}-live-stats-api` },
    }),
  ]);

  if (!userResp.ok || !reposResp.ok) {
    throw new Error(`GitHub REST HTTP ${userResp.status}/${reposResp.status}`);
  }

  const user = await userResp.json();
  const allRepos = await reposResp.json();
  const ownedNonFork = Array.isArray(allRepos) ? allRepos.filter((r) => !r.fork && !r.private) : [];
  const totalRepos = Number(user.public_repos ?? allRepos.length ?? 0);
  const originalRepos = ownedNonFork.length;
  const forkRepos = Math.max(0, totalRepos - originalRepos);
  const totalStars = ownedNonFork.reduce((sum, r) => sum + Number(r.stargazers_count || 0), 0);
  const followers = Number(user.followers || 0);

  let totalContribs = 0;
  let weeklyTotals = new Array(16).fill(0);
  if (contribResp.ok) {
    const contribData = await contribResp.json();
    totalContribs = Number(contribData?.total?.lastYear || 0);
    const days = Array.isArray(contribData?.contributions) ? contribData.contributions : [];
    const last112 = days.slice(-112);
    weeklyTotals = [];
    for (let i = 0; i < 16; i += 1) {
      const slice = last112.slice(i * 7, i * 7 + 7);
      weeklyTotals.push(slice.reduce((s, d) => s + Number(d.count || 0), 0));
    }
  }

  const langCounts = new Map();
  for (const repo of ownedNonFork) {
    if (repo.language) {
      langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
    }
  }
  const sorted = [...langCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topSum = sorted.reduce((s, [, c]) => s + c, 0) || 1;
  const topLangs = sorted.map(([name, c]) => ({
    name,
    pct: (c / topSum) * 100,
    color: DEFAULT_LANG_COLORS[name] || "#60A5FA",
  }));

  return {
    totalRepos,
    originalRepos,
    forkRepos,
    totalStars,
    followers,
    totalContribs,
    weeklyTotals,
    topLangs,
    updatedIst: formatIstNow(),
  };
}

function kpiIcon(kind, accent) {
  if (kind === "contribs") {
    return `<g transform="translate(156, 16)">
      <path d="M 0 18 L 8 18 L 13 6 L 20 26 L 26 11 L 31 18 L 40 18"
            fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
            stroke-opacity="0.28"/>
      <path d="M 0 18 L 8 18 L 13 6 L 20 26 L 26 11 L 31 18 L 40 18"
            fill="none" stroke="#4ADE80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
            stroke-dasharray="76" stroke-dashoffset="76">
        <animate attributeName="stroke-dashoffset" values="76;0;0" keyTimes="0;0.55;1" dur="2.6s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="1;1;0.15" keyTimes="0;0.75;1" dur="2.6s" repeatCount="indefinite"/>
      </path>
      <circle r="2.6" fill="#4ADE80" filter="url(#glow)">
        <animateMotion path="M 0 18 L 8 18 L 13 6 L 20 26 L 26 11 L 31 18 L 40 18" dur="2.6s" repeatCount="indefinite"/>
      </circle>
    </g>`;
  }

  if (kind === "repos") {
    return `<g transform="translate(158, 16)">
      <line x1="8" y1="7" x2="8" y2="25" stroke="${accent}" stroke-width="1.4" stroke-opacity="0.65"/>
      <path d="M 8 25 C 16 25, 22 14, 30 14" fill="none" stroke="${accent}" stroke-width="1.4" stroke-opacity="0.65"/>
      <circle r="2.2" fill="#FFFFFF" filter="url(#glow)">
        <animateMotion path="M 8 7 L 8 25 C 16 25, 22 14, 30 14" dur="2.8s" repeatCount="indefinite"/>
      </circle>
      <circle cx="8" cy="7" r="3.2" fill="#090F1D" stroke="${accent}" stroke-width="1.7"/>
      <circle cx="8" cy="25" r="3.2" fill="#090F1D" stroke="${accent}" stroke-width="1.7"/>
      <circle cx="30" cy="14" r="3.4" fill="${accent}" filter="url(#glow)">
        <animate attributeName="r" values="3.0;4.1;3.0" dur="2.2s" repeatCount="indefinite"/>
      </circle>
    </g>`;
  }

  if (kind === "stars") {
    return `<g transform="translate(178, 30)">
      <g>
        <animateTransform attributeName="transform" type="scale" values="0.9;1.12;0.9" dur="2.8s" repeatCount="indefinite"/>
        <path d="M 0 -13 L 3.4 -4.2 L 12.8 -3.5 L 5.6 2.6 L 7.9 11.8 L 0 6.8 L -7.9 11.8 L -5.6 2.6 L -12.8 -3.5 L -3.4 -4.2 Z"
              fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="1.5" stroke-linejoin="round"/>
      </g>
      <circle cx="-13" cy="-9" r="1.5" fill="#FFFFFF">
        <animate attributeName="opacity" values="0;1;0" dur="1.9s" begin="0.2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="14" cy="-6" r="1.3" fill="${accent}">
        <animate attributeName="opacity" values="0;1;0" dur="2.1s" begin="1.0s" repeatCount="indefinite"/>
      </circle>
      <circle cx="11" cy="10" r="1.4" fill="#FFFFFF">
        <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="0.6s" repeatCount="indefinite"/>
      </circle>
    </g>`;
  }

  return `<g transform="translate(178, 30)">
    <circle r="4" fill="none" stroke="${accent}" stroke-width="1.3">
      <animate attributeName="r" values="4;16" dur="2.4s" repeatCount="indefinite"/>
      <animate attributeName="stroke-opacity" values="0.85;0" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <circle r="4" fill="none" stroke="${accent}" stroke-width="1.2">
      <animate attributeName="r" values="4;16" dur="2.4s" begin="1.2s" repeatCount="indefinite"/>
      <animate attributeName="stroke-opacity" values="0.75;0" dur="2.4s" begin="1.2s" repeatCount="indefinite"/>
    </circle>
    <circle r="4.2" fill="${accent}" filter="url(#glow)">
      <animate attributeName="opacity" values="1;0.65;1" dur="1.8s" repeatCount="indefinite"/>
    </circle>
  </g>`;
}

function renderKpiTile({ value, label, accent, hint, delay, kind }) {
  const v = escapeXml(value);
  const lbl = escapeXml(label);
  const h = escapeXml(hint);
  const sheenBegin = (delay * 0.9).toFixed(2);
  const enterBegin = (delay * 0.25).toFixed(2);
  const iconSvg = kpiIcon(kind, accent);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="212" height="82" viewBox="0 0 212 82" role="img" aria-label="${v} ${lbl}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070C18"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="orb" cx="85%" cy="35%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.20">
        <animate attributeName="stop-opacity" values="0.10;0.28;0.10" dur="3.6s" begin="${delay}s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="cardClip">
      <rect x="0.75" y="0.75" width="210.5" height="80.5" rx="11"/>
    </clipPath>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="2.0" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <g clip-path="url(#cardClip)" opacity="0">
    <animate attributeName="opacity" from="0" to="1" begin="${enterBegin}s" dur="0.45s" fill="freeze"/>
    <animateTransform attributeName="transform" type="translate" from="0 10" to="0 0" begin="${enterBegin}s" dur="0.5s" calcMode="spline" keySplines="0.16 1 0.3 1" fill="freeze"/>

    <rect x="0.75" y="0.75" width="210.5" height="80.5" rx="11" fill="url(#bg)" stroke="#1E293B" stroke-width="1.5"/>
    <rect x="0.75" y="0.75" width="210.5" height="80.5" rx="11" fill="url(#orb)"/>

    <rect x="-120" y="0" width="92" height="82" fill="url(#sheen)" transform="skewX(-18)">
      <animate attributeName="x" values="-120;280;280" keyTimes="0;0.42;1" dur="5.2s" begin="${sheenBegin}s" repeatCount="indefinite"/>
    </rect>

    <path d="M 196 9 L 203 9 L 203 16" fill="none" stroke="${accent}" stroke-width="1.1" stroke-opacity="0.45"/>
    <path d="M 9 66 L 9 73 L 16 73" fill="none" stroke="${accent}" stroke-width="1.1" stroke-opacity="0.45"/>

    <rect x="16" y="0.75" width="54" height="2.8" rx="1.4" fill="${accent}">
      <animate attributeName="opacity" values="0.45;1;0.45" dur="2.6s" begin="${delay}s" repeatCount="indefinite"/>
      <animate attributeName="width" values="42;64;42" dur="3.4s" begin="${delay}s" repeatCount="indefinite"/>
    </rect>

    <rect x="-70" y="79.4" width="70" height="1.8" rx="0.9" fill="${accent}" opacity="0.8">
      <animate attributeName="x" values="-70;220;220" keyTimes="0;0.5;1" dur="4.2s" begin="${sheenBegin}s" repeatCount="indefinite"/>
    </rect>

    ${iconSvg}

    <text x="16" y="37" fill="${accent}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Arial, sans-serif" font-size="25" font-weight="800">${v}</text>
    <text x="16" y="55" fill="#94A3B8" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="10" font-weight="600" letter-spacing="0.4">${lbl}</text>
    <text x="16" y="70" fill="#64748B" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="9.2">${h} ↗</text>
  </g>
</svg>`;
}

function renderLowerSvg(stats) {
  const weeks = stats.weeklyTotals?.length ? stats.weeklyTotals : [0];
  const maxW = Math.max(...weeks, 1);
  const peakIdx = weeks.indexOf(Math.max(...weeks));
  const barAreaX = 466;
  const barBaseY = 84;
  const maxBarH = 46;
  const barW = 18;
  const barGap = 7;

  let peakCx = barAreaX + 9;
  let peakTopY = barBaseY - maxBarH;

  const weekBarsSvg = weeks
    .map((val, i) => {
      const h = val > 0 ? Math.max(4, Math.round((val / maxW) * maxBarH)) : 4;
      const x = barAreaX + i * (barW + barGap);
      const y = barBaseY - h;
      const opacity = val === 0 ? 0.28 : Math.min(1.0, 0.5 + (val / maxW) * 0.5);
      const fill = val === 0 ? "#1E293B" : val >= maxW * 0.65 ? "#2DD4BF" : "#3B82F6";
      const delay = (i * 0.045).toFixed(3);
      if (i === peakIdx && val > 0) {
        peakCx = x + barW / 2;
        peakTopY = y;
      }
      const extra =
        i === weeks.length - 1 && val > 0
          ? `<animate attributeName="fill-opacity" values="0.65;1;0.65" dur="2.1s" begin="1.1s" repeatCount="indefinite"/>`
          : "";
      return `<rect x="${x}" y="${barBaseY}" width="${barW}" height="0" rx="3.5" fill="${fill}" fill-opacity="${opacity.toFixed(2)}"><animate attributeName="y" to="${y}" begin="${delay}s" dur="0.55s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1"/><animate attributeName="height" to="${h}" begin="${delay}s" dur="0.55s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1"/>${extra}</rect>`;
    })
    .join("");

  const peakBeaconSvg =
    Math.max(...weeks) > 0
      ? `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="0.9s" dur="0.4s" fill="freeze"/><circle cx="${peakCx.toFixed(1)}" cy="${Math.max(32, peakTopY - 6)}" r="2.6" fill="#2DD4BF" filter="url(#lglow)"/><circle cx="${peakCx.toFixed(1)}" cy="${Math.max(32, peakTopY - 6)}" r="2.6" fill="none" stroke="#2DD4BF" stroke-width="1"><animate attributeName="r" values="2.6;9.5" dur="2.0s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="0.85;0" dur="2.0s" repeatCount="indefinite"/></circle></g>`
      : "";

  const langBarX = 24;
  const langBarW = 400;
  const langBarY = 38;
  let curX = langBarX;
  const langSegs = [];
  const langLegend = [];

  (stats.topLangs || []).forEach((lang, i, arr) => {
    let segW = Math.max(8, (lang.pct / 100) * langBarW);
    if (i === arr.length - 1) segW = Math.max(4, langBarX + langBarW - curX);
    const color = escapeXml(lang.color);
    const name = escapeXml(lang.name);
    langSegs.push(
      `<rect x="${curX.toFixed(1)}" y="${langBarY}" width="0" height="8" fill="${color}"><animate attributeName="width" to="${segW.toFixed(1)}" begin="${(i * 0.08).toFixed(2)}s" dur="0.65s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1"/></rect>`
    );
    curX += segW;

    const row = Math.floor(i / 3);
    const col = i % 3;
    const lx = 24 + col * 136;
    const ly = 68 + row * 19;
    langLegend.push(
      `<circle cx="${lx + 4}" cy="${ly - 4}" r="3.5" fill="${color}"><animate attributeName="opacity" values="1;0.45;1" dur="2.8s" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite"/></circle><text x="${lx + 13}" y="${ly}" fill="#CBD5E1" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Arial, sans-serif" font-size="11" font-weight="600">${name}</text><text x="${lx + 124}" y="${ly}" text-anchor="end" fill="#64748B" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10">${lang.pct.toFixed(1)}%</text>`
    );
  });

  const updatedLabel = escapeXml(stats.updatedIst);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="114" viewBox="0 0 900 114" role="img" aria-label="Top programming languages and 16-week activity">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#05080F"/>
      <stop offset="50%" stop-color="#0B1222"/>
      <stop offset="100%" stop-color="#05080F"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="50%" stop-color="#3B82F6" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="barShine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="radarSweep" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0"/>
      <stop offset="85%" stop-color="#2DD4BF" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0.55"/>
    </linearGradient>
    <clipPath id="clip"><rect width="900" height="114" rx="12"/></clipPath>
    <clipPath id="langClip"><rect x="${langBarX}" y="${langBarY}" width="${langBarW}" height="8" rx="4"/></clipPath>
    <clipPath id="sparkClip"><rect x="462" y="30" width="404" height="58"/></clipPath>
    <filter id="lglow" x="-120%" y="-120%" width="340%" height="340%">
      <feGaussianBlur stdDeviation="2.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <g clip-path="url(#clip)">
    <rect x="0.75" y="0.75" width="898.5" height="112.5" rx="11.25" fill="url(#bg)" stroke="#1E293B" stroke-width="1.5"/>
    <rect x="-260" y="0" width="240" height="114" fill="url(#sheen)">
      <animate attributeName="x" values="-260;940" dur="6.2s" repeatCount="indefinite"/>
    </rect>
    <rect x="-180" y="111.5" width="180" height="2" fill="url(#barShine)">
      <animate attributeName="x" values="-180;920" dur="5.0s" repeatCount="indefinite"/>
    </rect>

    <circle cx="28" cy="21" r="3.2" fill="none" stroke="#4ADE80" stroke-width="1.1">
      <animate attributeName="r" values="3.2;9.5" dur="2.0s" repeatCount="indefinite"/>
      <animate attributeName="stroke-opacity" values="0.8;0" dur="2.0s" repeatCount="indefinite"/>
    </circle>
    <circle cx="28" cy="21" r="3.2" fill="#4ADE80" filter="url(#lglow)">
      <animate attributeName="opacity" values="1;0.45;1" dur="1.8s" repeatCount="indefinite"/>
    </circle>
    <text x="40" y="25" fill="#94A3B8" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="10" font-weight="600" letter-spacing="0.6">TOP LANGUAGES &amp; 16-WEEK ACTIVITY</text>
    <text x="876" y="25" text-anchor="end" fill="#64748B" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="9.6">live · synced ${updatedLabel}</text>

    <rect x="${langBarX}" y="${langBarY}" width="${langBarW}" height="8" rx="4" fill="#1E293B"/>
    <g clip-path="url(#langClip)">
      ${langSegs.join("")}
      <rect x="${langBarX - 80}" y="${langBarY}" width="80" height="8" fill="url(#barShine)">
        <animate attributeName="x" values="${langBarX - 80};${langBarX + langBarW + 40}" dur="3.6s" begin="1.0s" repeatCount="indefinite"/>
      </rect>
    </g>
    ${langLegend.join("")}

    <line x1="444" y1="34" x2="444" y2="96" stroke="#1E293B" stroke-width="1"/>
    <circle cx="444" r="2.2" fill="#2DD4BF" filter="url(#lglow)">
      <animate attributeName="cy" values="34;96;34" dur="3.8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;0" dur="3.8s" repeatCount="indefinite"/>
    </circle>

    <g clip-path="url(#sparkClip)">
      <rect x="424" y="34" width="38" height="52" fill="url(#radarSweep)">
        <animate attributeName="x" values="424;870" dur="4.4s" begin="1.1s" repeatCount="indefinite"/>
      </rect>
      ${weekBarsSvg}
    </g>
    ${peakBeaconSvg}
    <text x="876" y="100" text-anchor="end" fill="#64748B" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="9.2">LAST 16 WEEKS</text>
  </g>
</svg>`;
}

export default async function handler(req, res) {
  const url = new URL(req.url || "/", "https://localhost");
  const tile = url.searchParams.get("tile") || "contribs";
  const fallbackFile = TILE_FILE_MAP[tile] || TILE_FILE_MAP.contribs;

  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=300");
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const token = process.env.GITHUB_TOKEN || "";
    const stats = token ? await fetchViaGraphQL(token) : await fetchViaPublicApis();

    const reposHint =
      stats.forkRepos === 1
        ? `${stats.originalRepos} own · 1 fork`
        : stats.forkRepos > 1
        ? `${stats.originalRepos} own · ${stats.forkRepos} forks`
        : "Browse repos";

    let svg;
    switch (tile) {
      case "repos":
        svg = renderKpiTile({
          value: String(stats.totalRepos),
          label: "PUBLIC REPOS",
          accent: "#2DD4BF",
          hint: reposHint,
          delay: 0.5,
          kind: "repos",
        });
        break;
      case "stars":
        svg = renderKpiTile({
          value: String(stats.totalStars),
          label: "TOTAL STARS",
          accent: "#FACC15",
          hint: "View starred",
          delay: 1.0,
          kind: "stars",
        });
        break;
      case "followers":
        svg = renderKpiTile({
          value: String(stats.followers),
          label: stats.followers === 1 ? "FOLLOWER" : "FOLLOWERS",
          accent: "#60A5FA",
          hint: "See followers",
          delay: 1.5,
          kind: "followers",
        });
        break;
      case "lower":
        if (!stats.totalContribs && stats.weeklyTotals.every((w) => w === 0)) {
          throw new Error("Contributions unavailable");
        }
        svg = renderLowerSvg(stats);
        break;
      case "contribs":
      default:
        if (!stats.totalContribs) {
          throw new Error("Contributions unavailable");
        }
        svg = renderKpiTile({
          value: stats.totalContribs.toLocaleString("en-US"),
          label: "CONTRIBUTIONS (1Y)",
          accent: "#F8FAFC",
          hint: "View activity",
          delay: 0.0,
          kind: "contribs",
        });
        break;
    }

    res.status(200).send(svg);
  } catch {
    // Zero-downtime fallback to the latest GitHub Actions SVG snapshot
    const fallbackResp = await fetch(
      `https://raw.githubusercontent.com/${USERNAME}/${USERNAME}/main/assets/${fallbackFile}`
    );
    const fallbackSvg = await fallbackResp.text();
    res.setHeader("Cache-Control", "public, max-age=30, s-maxage=30");
    res.status(200).send(fallbackSvg);
  }
}
