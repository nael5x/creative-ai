import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]


class DeveloperStudioDesignTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.css = (ROOT / "styles" / "brand.css").read_text(encoding="utf-8")  # design-system.css retired in the redesign

    def test_homepage_loads_shared_design_system(self):
        # Redesign phase 1: the homepage loads the brand layer instead of the old theme files.
        self.assertIn('href="styles/brand.css"', self.html)
        self.assertNotIn('href="styles/design-system.css"', self.html)

    def test_brand_layer_keeps_developer_details(self):
        self.assertIn("background-image", self.css)
        self.assertIn("--mono:", self.css)

    def test_primary_accent_is_brand_blue_not_old_ai_purple(self):
        self.assertIn("--accent:var(--blue)", self.css)
        self.assertIn("--blue:#1D3ED7", self.css)
        self.assertNotIn("#8b5cf6", self.css.lower())
        self.assertNotIn("#a78bfa", self.css.lower())

    def test_homepage_exposes_real_product_paths(self):
        for path in ("recommend.html", "compare.html", "alternatives.html", "stack.html"):
            self.assertIn(path, self.html)
        self.assertIn("https://github.com/nael5x/creative-ai", self.html)

    def test_homepage_avoids_unverified_popularity_claims(self):
        lowered = self.html.lower()
        self.assertNotIn("popular ai tools", lowered)
        self.assertNotIn("loved by", lowered)
        self.assertNotIn("10,000", lowered)


if __name__ == "__main__":
    unittest.main()
