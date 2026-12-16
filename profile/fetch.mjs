import { readFile, mkdir, writeFile } from "node:fs/promises";
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log(
    "No GITHUB_TOKEN. Keeping cached data or using labeled sample data.",
  );
  process.exit(0);
}
const { username } = JSON.parse(await readFile("profile/config.json"));
const data = { stars: 0, repos: 0, languages: {} };
let after = null;
do {
  const query = `query($login:String!, $after:String) {
    user(login:$login) {
      followers { totalCount }
      contributionsCollection {
        totalCommitContributions totalPullRequestContributions totalIssueContributions
        contributionCalendar { weeks { contributionDays { date contributionCount } } }
      }
      repositories(first:50, after:$after, privacy:PUBLIC, ownerAffiliations:OWNER, isFork:false) {
        pageInfo {hasNextPage endCursor}
        nodes { stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}) {
          edges { size node { name } }
        } }
      }
    }
  }`;
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login: username, after } }),
  });
  if (!response.ok) throw Error("GitHub status " + response.status);
  const result = await response.json();
  if (result.errors) throw Error(JSON.stringify(result.errors));
  const {
    followers,
    contributionsCollection: c,
    repositories: r,
  } = result.data.user;
  Object.assign(data, {
    username,
    followers: followers.totalCount,
    commits: c.totalCommitContributions,
    prs: c.totalPullRequestContributions,
    issues: c.totalIssueContributions,
    days: c.contributionCalendar.weeks.flatMap((w) =>
      w.contributionDays.map((d) => [d.date, d.contributionCount]),
    ),
  });
  for (const repo of r.nodes) {
    data.repos++;
    data.stars += repo.stargazerCount;
    for (const { node, size } of repo.languages.edges)
      data.languages[node.name] = (data.languages[node.name] || 0) + size;
  }
  after = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null;
} while (after);
await mkdir("profile/data", { recursive: true });
await writeFile("profile/data/github.json", JSON.stringify(data, null, 2));
