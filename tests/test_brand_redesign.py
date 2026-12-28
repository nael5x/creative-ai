"""Redesign phase 1: brand layer, home and tools pages."""
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
HOME = (ROOT / "index.html").read_text(encoding="utf-8")
TOOLS = (ROOT / "tools.html").read_text(encoding="utf-8")
CSS = (ROOT / "styles" / "brand.css").read_text(encoding="utf-8")
JS = (ROOT / "scripts" / "brand.js").read_text(encoding="utf-8")


class BrandLayerTests(unittest.TestCase):
    def test_identity_tokens(self):
        for token in ("--blue:#1D3ED7", "--navy:#060C26", "--paper:#F2EFE8"):
            self.assertIn(token, CSS)

    def test_fonts_by_role(self):
        self.assertIn("Racing+Sans+One", CSS)
        self.assertIn("Unbounded", CSS)
        self.assertIn("Alexandria", CSS)
        self.assertIn("JetBrains+Mono", CSS)
        self.assertIn('font-family:"DG Rafah"', CSS)
        self.assertIn("unicode-range:U+0600-06FF", CSS)
        self.assertTrue((ROOT / "fonts" / "dg-rafah.woff2").is_file())

    def test_motion_respects_reduced_motion(self):
        self.assertIn("prefers-reduced-motion:reduce", CSS)
        self.assertIn("prefers-reduced-motion: reduce", JS)

    def test_rtl_aware_rules(self):
        self.assertIn("html[dir=rtl]", CSS)
        self.assertIn("inset-inline", CSS)
        self.assertNotRegex(CSS, r"(?<![-\w])(margin|padding)-(left|right):")

    def test_palette_searches_real_catalog(self):
        self.assertIn('fetch("data/tools.json"', JS)
        self.assertIn("tool.html?tool=", JS)
        self.assertIn('aria-modal', JS)


class PhaseOnePagesTests(unittest.TestCase):
    def test_pages_load_brand_layer_only(self):
        for page in (HOME, TOOLS):
            self.assertIn('href="styles/brand.css"', page)
            self.assertIn('src="scripts/brand.js"', page)
            for old in ("design-system.css", "creative-ai-theme.css", "home-hub.css", "catalog.css", "creative-ai-effects.js"):
                self.assertNotIn(old, page)

    def test_search_palette_entry_points(self):
        for page in (HOME, TOOLS):
            self.assertIn("data-open-search", page)
            self.assertIn('class="menu-toggle"', page)

    def test_home_hero_uses_light_rays(self):
        self.assertIn("data-rays", HOME)
        self.assertIn("data-blur-words", HOME)
        self.assertIn('class="giant"', HOME)

    def test_tools_page_shows_skeleton_until_data_loads(self):
        self.assertIn('class="skeleton"', TOOLS)
        self.assertIn("loaded=true", TOOLS)
        self.assertEqual(len(re.findall(r'class="skeleton"', TOOLS)), 6)


if __name__ == "__main__":
    unittest.main()


PHASE_TWO = ["tool.html", "categories.html", "category.html", "compare.html", "recommend.html",
             "alternatives.html", "stack.html", "new.html", "updates.html", "quality.html", "submit.html"]


class PhaseTwoPagesTests(unittest.TestCase):
    def read(self, name):
        return (ROOT / name).read_text(encoding="utf-8")

    def test_pages_load_brand_layer_and_drop_old_themes(self):
        for name in PHASE_TWO + ["about.html", "404.html"]:
            html = self.read(name)
            self.assertIn('href="styles/brand.css"', html, name)
            self.assertIn('src="scripts/brand.js"', html, name)
            for old in ("design-system.css", "creative-ai-theme.css", "creative-ai-effects.js"):
                self.assertNotIn(old, html, name)

    def test_shared_chrome(self):
        for name in PHASE_TWO + ["about.html", "404.html"]:
            html = self.read(name)
            self.assertIn("data-open-search", html, name)
            self.assertIn('class="menu-toggle"', html, name)
            self.assertIn('id="lang"', html, name)
            self.assertIn('class="footer bleed"', html, name)
            self.assertIn('href="about.html"', html, name)

    def test_page_heroes_are_full_bleed(self):
        for name in PHASE_TWO:
            self.assertRegex(self.read(name), r'<section class="[^"]*page-hero bleed', name)

    def test_about_reads_live_data(self):
        html = self.read("about.html")
        self.assertIn("data-dither", html)
        for source in ("data/tools.json", "data/updates.json", "data/catalog-quality.json"):
            self.assertIn(source, html)
        self.assertIn("[data-dither]", JS)

    def test_not_found_page_works_at_nested_paths(self):
        html = self.read("404.html")
        self.assertLess(html.index('createElement("base")'), html.index('styles/brand.css'))
        self.assertIn('/creative-ai/', html)
        self.assertIn('class="glitch"', html)
        self.assertIn('name="robots" content="noindex"', html)


class FinishingPassTests(unittest.TestCase):
    def read(self, name):
        return (ROOT / name).read_text(encoding="utf-8")

    def test_old_theme_files_are_removed(self):
        for name in ("styles/design-system.css", "styles/creative-ai-theme.css", "styles/home-hub.css", "scripts/creative-ai-effects.js"):
            self.assertFalse((ROOT / name).exists(), name)

    def test_home_and_tools_share_the_six_link_nav(self):
        for name in ("index.html", "tools.html"):
            nav = re.search(r'<nav class="nav".*?</nav>', self.read(name), re.S).group(0)
            visible = re.findall(r'<a(?![^>]*\bhidden\b)[^>]*href="([a-z]+)\.html', nav)
            self.assertEqual(visible, ["tools", "categories", "recommend", "compare", "stack", "updates"], name)

    def test_toasts_follow_real_actions(self):
        self.assertIn("window.CreativeAIToast", JS)
        self.assertIn('setAttribute("aria-live", "polite")', JS)
        for name in ("compare.html", "recommend.html", "alternatives.html", "stack.html", "tool.html"):
            self.assertIn("CreativeAIToast(", self.read(name), name)

    def test_compare_table_has_no_winner(self):
        html = self.read("compare.html")
        self.assertIn("function matrix(", html)
        self.assertIn('class="compare-matrix"', html)
        self.assertIn('scope="row"', html)
        self.assertIn("No winner and no score.", html)


class CleanupPassTests(unittest.TestCase):
    """The site-wide cleanup: one stylesheet owns colour, no old theme left anywhere."""

    OLD_THEME = ("#8b5cf6", "#a78bfa", "#ec4899", "#a3e635", "#67e8bd", "#7cefc7", "#0e151b", "#07100d")

    def test_no_old_theme_colours_in_any_page_or_stylesheet(self):
        files = list(ROOT.glob("*.html")) + list((ROOT / "styles").glob("*.css"))
        for path in files:
            text = path.read_text(encoding="utf-8").lower()
            for colour in self.OLD_THEME:
                self.assertNotIn(colour, text, f"{path.name} still has {colour}")

    def test_page_stylesheets_carry_layout_only(self):
        for name in ("catalog.css", "discovery-hub.css", "product-pages.css"):
            css = (ROOT / "styles" / name).read_text(encoding="utf-8")
            self.assertNotIn("!important", css, name)
            self.assertNotRegex(css, r"#[0-9a-fA-F]{3,6}\b", name)

    def test_every_category_has_an_arabic_name(self):
        import json, re
        icons = (ROOT / "scripts" / "tool-icons.js").read_text(encoding="utf-8")
        names = json.loads(re.search(r"window\.CreativeAICategoryAr = (\{.*?\});", icons).group(1))
        categories = {row[1] for row in json.loads((ROOT / "data" / "tools.json").read_text(encoding="utf-8"))}
        self.assertEqual(sorted(categories - set(names)), [])

    def test_pages_have_favicon_and_bilingual_titles(self):
        dynamic = {"tool.html", "category.html", "compare.html", "recommend.html", "alternatives.html", "stack.html", "tools.html"}
        for path in ROOT.glob("*.html"):
            html = path.read_text(encoding="utf-8")
            self.assertIn('rel="icon" href="favicon.svg"', html, path.name)
            if path.name not in dynamic:
                self.assertIn("data-title-ar=", html, path.name)
            if path.name != "404.html":
                self.assertIn('property="og:title"', html, path.name)
        self.assertTrue((ROOT / "favicon.svg").exists())

    def test_long_lists_are_paged_and_filters_fold_on_mobile(self):
        tools = (ROOT / "tools.html").read_text(encoding="utf-8")
        self.assertIn('id="filtersToggle"', tools)
        self.assertIn("showAllAvailability", tools)
        for name in ("new.html", "quality.html"):
            self.assertIn('id="pager"', (ROOT / name).read_text(encoding="utf-8"), name)
            self.assertIn("shown+=48", (ROOT / name).read_text(encoding="utf-8"), name)
