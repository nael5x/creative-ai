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
