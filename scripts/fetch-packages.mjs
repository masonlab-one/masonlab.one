// Lists the organization's released packages for the Open source page, so nobody keeps the list by hand.
//
// A repository is listed when it is public, not a fork, not archived, has a GitHub release, and has no topic
// `site-exclude`. Its card shows the repository description. The platform comes from the repository language,
// unless `overrides` below or a topic `platform-<name>` (for example `platform-tools`) says otherwise.
// Writes src/data/packages.json. One repository can publish several packages, so the number of packages in the public
// registries is counted separately and written to src/data/package-counts.json.
// On any error the committed files stay as they are, so a build never breaks.

import { writeFileSync } from 'node:fs';

const org = 'masonlab-one';
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'masonlab-site' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const byLanguage = {
  'C#': { platform: 'net', registry: 'NuGet' },
  TypeScript: { platform: 'angular', registry: 'npm' },
  Dart: { platform: 'flutter', registry: 'pub.dev' },
};
const registryByTopic = { 'registry-nuget-cli': 'NuGet · CLI', 'registry-nuget-action': 'NuGet · Action' };
const first = ['subscriptions', 'vault', 'fbr-invoicing', 'postgres-search', 'design-tokens', 'golden-grid', 'problem-details'];
// Repositories whose language says little about what they ship. Topics win over these.
const overrides = {
  'design-tokens': { platform: 'tools', registry: 'NuGet · CLI' },
  'test-shards': { platform: 'tools', registry: 'NuGet · Action' },
};

// Card text for repositories that have no description on GitHub.
const fallbackText = {
  'fbr-invoicing': 'FBR digital invoicing for Pakistan, with invoice QR codes. Preview release.',
};

async function github(path) {
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

async function released(name) {
  const res = await fetch(`https://api.github.com/repos/${org}/${name}/releases/latest`, { headers });
  return res.ok;
}

try {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await github(`orgs/${org}/repos?type=public&per_page=100&page=${page}`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const candidates = repos.filter((r) => !r.fork && !r.archived && !(r.topics ?? []).includes('site-exclude'));
  const packages = [];
  for (const r of candidates) {
    if (!(await released(r.name))) continue;
    const topics = r.topics ?? [];
    const base = overrides[r.name] ?? byLanguage[r.language] ?? { platform: 'tools', registry: 'GitHub' };
    const platformTopic = topics.find((t) => t.startsWith('platform-'));
    const registryTopic = topics.find((t) => registryByTopic[t]);
    packages.push({
      id: r.name,
      text: r.description || (fallbackText[r.name] ?? ''),
      platform: platformTopic ? platformTopic.slice('platform-'.length) : base.platform,
      registry: registryTopic ? registryByTopic[registryTopic] : base.registry,
      created: r.created_at,
    });
  }
  // Flagship packages first, then the newest repositories. Only stable fields, so the hourly run sees a change only
  // when a package is added, removed or renamed, or its description, platform or registry changes.
  const rank = (p) => (first.includes(p.id) ? first.indexOf(p.id) : first.length);
  packages.sort((a, b) => rank(a) - rank(b) || b.created.localeCompare(a.created));
  for (const p of packages) delete p.created;
  if (packages.length === 0) throw new Error('no released packages found');
  writeFileSync('src/data/packages.json', JSON.stringify(packages, null, 2) + '\n');
  console.log(`packages: ${packages.length}`);
} catch (error) {
  console.warn(`packages: kept the committed list (${error.message})`);
}

async function json(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'masonlab-site' } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

try {
  const nuget = await json('https://azuresearch-usnc.nuget.org/query?q=owner:MasonLab&prerelease=true&semVerLevel=2.0.0&take=1');
  const npm = await json('https://registry.npmjs.org/-/v1/search?text=masonlab&size=250');
  const pub = await json('https://pub.dev/api/search?q=publisher:masonlab.one');
  const counts = {
    nuget: nuget.totalHits,
    npm: npm.objects.filter((o) => o.package.name.startsWith('@masonlab/')).length,
    pub: pub.packages.length,
  };
  if (!Object.values(counts).every((n) => Number.isInteger(n) && n > 0)) throw new Error(`unexpected counts ${JSON.stringify(counts)}`);
  writeFileSync('src/data/package-counts.json', JSON.stringify(counts, null, 2) + '\n');
  console.log(`published packages: ${JSON.stringify(counts)}`);
} catch (error) {
  console.warn(`published packages: kept the committed counts (${error.message})`);
}
