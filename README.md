<div align="center">

# Creative AI

**Find, compare and track useful AI tools, in English and Arabic.**

**اعثر على أدوات الذكاء الاصطناعي المفيدة، وقارن بينها، وتابع تحديثاتها، بالعربية والإنجليزية.**

[**Open the live site**](https://nael5x.github.io/creative-ai/) ·
[Browse tools](https://nael5x.github.io/creative-ai/tools.html) ·
[Get a recommendation](https://nael5x.github.io/creative-ai/recommend.html) ·
[Compare](https://nael5x.github.io/creative-ai/compare.html) ·
[Suggest a tool](https://nael5x.github.io/creative-ai/submit.html)

[![Validate tools](https://github.com/nael5x/creative-ai/actions/workflows/validate-tools.yml/badge.svg)](https://github.com/nael5x/creative-ai/actions/workflows/validate-tools.yml)
[![Test project suite](https://github.com/nael5x/creative-ai/actions/workflows/test-feed-parsers.yml/badge.svg)](https://github.com/nael5x/creative-ai/actions/workflows/test-feed-parsers.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1D3ED7.svg)](LICENSE)

</div>

Creative AI is a free, open-source AI tools directory that needs no account. It explains what each tool is for, links to its official site, and marks which entries were reviewed against first-party sources. A submission never means automatic inclusion. An automated monitor also refreshes official release updates every six hours.

If the project helps you, a star on GitHub helps other people find it.

## What you can do on the site

| Page | What it does |
| --- | --- |
| [Home](https://nael5x.github.io/creative-ai/) | Search by task, browse categories and see what changed recently |
| [Tools](https://nael5x.github.io/creative-ai/tools.html) | Filter the full catalog by category, availability, review status and capabilities |
| [Recommend](https://nael5x.github.io/creative-ai/recommend.html) | Pick a task, budget and priority and get an explainable shortlist |
| [Compare](https://nael5x.github.io/creative-ai/compare.html) | Put two or three tools side by side, with no invented benchmark scores |
| [Alternatives](https://nael5x.github.io/creative-ai/alternatives.html) | Find free, open-source or privacy-friendly alternatives to a tool |
| [My stack](https://nael5x.github.io/creative-ai/stack.html) | Build, save and share your own AI tool stack, without an account |
| [New](https://nael5x.github.io/creative-ai/new.html) | See tools by the date they first entered the catalog |
| [Updates](https://nael5x.github.io/creative-ai/updates.html) | Read recent updates from official release feeds |
| [Quality](https://nael5x.github.io/creative-ai/quality.html) | See which entries were reviewed against official sources |

## بالعربية

Creative AI دليل مجاني ومفتوح المصدر لأدوات الذكاء الاصطناعي لا يحتاج إلى حساب. يشرح فائدة كل أداة ويقود إلى موقعها الرسمي، ويوضّح أي الأدوات رُوجعت مقابل مصادرها الرسمية. اقتراح أداة لا يعني إضافتها تلقائيًا.

- **ابحث حسب المهمة:** اكتب ما تريد إنجازه بدل اسم الأداة.
- **احصل على ترشيح:** اختر المهمة والميزانية والأولوية لتحصل على قائمة قصيرة مع سبب كل اختيار.
- **قارن وابحث عن بدائل:** قارن بين أداتين أو ثلاث، أو اعثر على بدائل مجانية ومفتوحة المصدر.
- **ساهم:** صحّح وصفًا أو أضف أداة أو حسّن الترجمة العربية. ابدأ من [دليل المساهمة](CONTRIBUTING.md).

## What the project does

- Explains practical AI tools in English and Arabic.
- Groups tools by purpose so users can search by task instead of brand name alone.
- Monitors selected upstream release feeds and discovery sources.
- Publishes fresh update data automatically through GitHub Actions.
- Records a health result for every monitored source on each collection run.
- Links users back to original tools and sources rather than republishing full external content.

## Live architecture

```text
index.html
  ├─ loads data/tools.json
  └─ loads data/updates.json

data/tools.json
  └─ curated tool catalog used by the directory UI

scripts/collect_updates.py
  └─ reads upstream Atom/RSS feeds
      └─ writes items + sourceHealth to data/updates.json

.github/workflows/source-monitor.yml
  └─ runs the collector every six hours

scripts/validate_tools.py
  └─ validates catalog structure, lifecycle metadata, quality provenance and status-watch records

quality.html
  └─ displays accepted reviews, active entries pending audit, and unresolved, sunsetting and maintenance-unclear candidates

.github/workflows/validate-tools.yml
  └─ validates catalog, lifecycle and quality changes on pull requests

.github/workflows/catalog-link-audit.yml
  └─ audits canonical catalog links weekly and on relevant pull requests

tests/test_collect_updates.py
  └─ regression tests for parsing, partial success and source health

.github/workflows/test-feed-parsers.yml
  └─ runs the complete pytest regression suite on catalog, quality and collector changes
```

## Monitored sources

The current monitor includes official or project release feeds for tools such as Ollama, LangChain, Hugging Face Transformers, ComfyUI, Open WebUI, Langflow, n8n, and LlamaIndex. Product Hunt is included as a discovery-only source and should not be treated as an official release feed.

## Source health reporting

Every collection run records an explicit result for each configured source in `data/updates.json` under `sourceHealth`.

```json
{
  "sourceHealth": {
    "total": 9,
    "ok": 9,
    "failed": 0,
    "sources": [
      {
        "source": "Example Source",
        "url": "https://example.com/feed",
        "status": "ok",
        "items": 4
      }
    ]
  }
}
```

If a source fails, its status becomes `error` with a concise single-line error summary. The collector continues processing the remaining sources, keeps successful items, writes the health summary, and prints the unhealthy source names in the workflow log. One upstream failure therefore does not discard a successful partial update.

## Run locally

No build step is required for the public site. Serve the repository with any local static server so the browser can load the JSON files.

For example:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

To refresh the monitored data manually:

```bash
python scripts/collect_updates.py
```

To validate the curated tool catalog:

```bash
python scripts/validate_tools.py
```

To run the complete regression suite (including function-based tests):

```bash
python -m pip install pytest
python -m pytest -q
```

The suite includes catalog, quality-provenance, status-watch, UI and collector checks. CI runs the complete pytest suite so both unittest classes and function-based tests are exercised. Collector tests use local XML fixtures and injected fetch behavior.

## Project structure

```text
.github/
  ISSUE_TEMPLATE/
  workflows/
    source-monitor.yml
    test-feed-parsers.yml
    validate-tools.yml
  PULL_REQUEST_TEMPLATE.md

data/
  tools.json
  catalog-quality.json
  tool-lifecycle.json
  catalog-audit-round10.json
  catalog-audit-round11.json
  catalog-audit-round12.json
  TOOLS_FORMAT.md
  updates.json

scripts/
  collect_updates.py
  validate_tools.py

tests/
  test_collect_updates.py
  test_catalog_review_batch_9.py
  test_catalog_review_batch_12.py
  test_catalog_status_watch.py

index.html
CONTRIBUTING.md
LICENSE
README.md
```

## Contributing

Contributions are welcome. Good contribution areas include:

- correcting inaccurate tool descriptions;
- adding or improving curated AI tools in `data/tools.json`;
- adding reliable upstream release sources;
- improving Arabic or English copy;
- parser fixes and regression tests;
- accessibility and UI improvements;
- source-health and monitoring improvements.

Before opening a pull request, read [`CONTRIBUTING.md`](CONTRIBUTING.md). For tool catalog changes, also read [`data/TOOLS_FORMAT.md`](data/TOOLS_FORMAT.md) and run `python scripts/validate_tools.py`. For collector changes, run `python -m pytest -q`.

## Maintenance approach

Creative AI favors small, reviewable changes. Source additions should be verifiable, tool links should point to official destinations, and automated collection changes should preserve partial success when one upstream feed fails.

## Project status

The project is actively maintained. The current focus is making the repository easier for outside contributors to understand, test, and extend while keeping the public experience lightweight.

## Maintainer

Primary maintainer: [@nael5x](https://github.com/nael5x)

## License

Creative AI is available under the MIT License. See [`LICENSE`](LICENSE).
