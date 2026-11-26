"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import { api } from "@/lib/api-client";
import { AlertCircle } from "lucide-react";
import {
  CategoryTab,
  PublicBlogListResponse,
  BlogHeader,
  CategoryFilterTabs,
  FeaturedArticleCard,
  ArticleGrid,
  BlogEmptyState,
  BlogPagination,
} from "@/components/customer/blog";
import { GymLoader } from "@/components/ui/gym-loader";

export default function BlogCatalogPage() {
  const [activeCategory, setActiveCategory] = useState<CategoryTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Debounce search input to avoid spamming the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setCurrentPage(1); // Reset to first page on search change
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle category change
  const handleCategoryChange = (cat: CategoryTab) => {
    setActiveCategory(cat);
    setCurrentPage(1); // Reset to first page on category change
  };

  // Reset all filters
  const handleResetFilters = () => {
    setActiveCategory("ALL");
    setSearchQuery("");
    setDebouncedSearch("");
    setCurrentPage(1);
  };

  // Fetch real articles from public API via SWR
  const { data: res, isLoading, error, mutate } = useSWR<PublicBlogListResponse>(
    ["/api/blogs/public", activeCategory, debouncedSearch, currentPage],
    ([url, cat, q, p]: [string, CategoryTab, string, number]) =>
      api.get<PublicBlogListResponse>(url, {
        params: {
          category: cat,
          search: q || undefined,
          page: p,
          limit: 9,
        },
      }),
    {
      revalidateOnFocus: false,
    }
  );

  const articles = res?.data || [];
  const total = res?.total || 0;
  const totalPages = res?.totalPages || 0;

  // Featured article: display first article prominently on page 1 when not searching
  const isDefaultView = currentPage === 1 && !debouncedSearch && activeCategory === "ALL";
  const featuredArticle = isDefaultView && articles.length > 0 ? articles[0] : null;
  const gridArticles = featuredArticle ? articles.slice(1) : articles;

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-16">
      {/* Header and Live Search */}
      <BlogHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Category Tabs */}
      <CategoryFilterTabs
        activeCategory={activeCategory}
        onSelectCategory={handleCategoryChange}
      />

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl border border-red-500/20 bg-red-950/20 text-red-400 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Failed to load articles. Please check your connection and try again.</span>
          </div>
          <button
            type="button"
            onClick={() => mutate()}
            className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-white rounded-md transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="min-h-[360px] flex items-center justify-center rounded-2xl border border-[#1f232b] bg-[#12151b]">
          <GymLoader size="lg" label="Loading fitness articles..." />
        </div>
      ) : articles.length === 0 ? (
        /* Empty State */
        <BlogEmptyState
          hasFilters={activeCategory !== "ALL" || debouncedSearch !== ""}
          onResetFilters={handleResetFilters}
        />
      ) : (
        /* Content Presentation */
        <div className="space-y-10">
          {/* Featured Article Card */}
          {featuredArticle && <FeaturedArticleCard article={featuredArticle} />}

          {/* Standard 3-Column Grid */}
          <ArticleGrid articles={gridArticles} />

          {/* Pagination */}
          <BlogPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
