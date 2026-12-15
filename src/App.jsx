import {useEffect, useMemo, useState} from "react";
import {Alert, Spinner} from "@heroui/react";

import Changes from "./components/Changes.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Highlights from "./components/Highlights.jsx";
import PricingSection from "./components/PricingSection.jsx";
import ProductBar from "./components/ProductBar.jsx";
import {FALLBACK_RATE, fmtDay} from "./lib/format.js";

const EMPTY_PRODUCTS = [];

const slugFromHash = () => location.hash.replace(/^#\/?/, "");

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [slug, setSlug] = useState(slugFromHash);
  const [tab, setTab] = useState("appstore");
  const [currency, setCurrency] = useState("cny");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [sortDescriptor, setSortDescriptor] = useState(null);
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );

  useEffect(() => {
    let cancelled = false;
    fetch("assets/prices.json", {cache: "no-store"})
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        if (!Array.isArray(json.products) || !json.products.length) {
          throw new Error("empty data");
        }
        setData(json);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const products = data?.products ?? EMPTY_PRODUCTS;
  const product = useMemo(
    () => products.find((p) => p.slug === slug) || products[0],
    [products, slug],
  );

  useEffect(() => {
    if (!product) return;
    if (product.slug !== slug) {
      setSlug(product.slug);
      return;
    }
    setTab((product.appstore || []).length ? "appstore" : "play");
    setShowAll(false);
    setQuery("");
    setSortDescriptor({
      column: product.plans[0]?.key || "name",
      direction: "ascending",
    });
    document.title = `${product.name} 全球订阅定价 · CozyAi`;
  }, [product, slug]);

  useEffect(() => {
    const onHash = () => {
      const next = slugFromHash();
      if (next && next !== slug) setSlug(next);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [slug]);

  const handleProduct = (next) => {
    if (next === slug || !products.some((p) => p.slug === next)) return;
    setSlug(next);
    history.replaceState(null, "", `#/${next}`);
  };

  const handleTab = (next) => {
    setTab(next);
    setShowAll(false);
    setQuery("");
    setSortDescriptor({
      column: next === "appstore" ? product.plans[0]?.key || "name" : "min",
      direction: "ascending",
    });
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("cozyai-theme", next);
    } catch (err) {
      /* ignore */
    }
  };

  if (error) {
    return (
      <div className="mx-auto flex min-h-svh w-full max-w-xl items-center px-6">
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>价格数据加载失败</Alert.Title>
            <Alert.Description>无法读取价格数据，请稍后刷新页面。</Alert.Description>
          </Alert.Content>
        </Alert>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-svh items-center justify-center gap-3 text-sm text-muted">
        <Spinner size="sm" />
        正在加载价格数据…
      </div>
    );
  }

  const rate = data.rate || FALLBACK_RATE;
  const appDay = fmtDay(data.sources?.apple?.updatedAt || data.generatedAt);
  const playDay = fmtDay(data.sources?.play?.updatedAt || data.generatedAt);

  return (
    <div className="min-h-svh">
      <Header day={appDay} theme={theme} onToggleTheme={toggleTheme} />
      <ProductBar products={products} slug={product.slug} onChange={handleProduct} />

      <main>
        <Hero
          appCount={(product.appstore || []).length}
          playCount={(product.play || []).length}
          product={product}
          rate={rate}
        />
        <Highlights currency={currency} product={product} rate={rate} tab={tab} />
        <PricingSection
          appDay={appDay}
          currency={currency}
          onCurrencyChange={setCurrency}
          onQueryChange={setQuery}
          onShowAll={setShowAll}
          onSortChange={setSortDescriptor}
          onTabChange={handleTab}
          playDay={playDay}
          product={product}
          query={query}
          rate={rate}
          showAll={showAll}
          sortDescriptor={sortDescriptor}
          tab={tab}
        />
        <Changes product={product} />
      </main>

      <Footer count={products.length} day={appDay} rate={rate} />
    </div>
  );
}
