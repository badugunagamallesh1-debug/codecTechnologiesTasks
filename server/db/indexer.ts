import { Product } from '../models/product';
import { ProductQueryParams, QueryExecutionPlan, ScanType } from '../models/query';

export interface IndexStats {
  name: string;
  type: 'HASH' | 'BTREE_SORTED' | 'COMPOUND' | 'INVERTED_FULLTEXT';
  fields: string[];
  entriesCount: number;
  description: string;
}

export class ProductIndexer {
  // Primary & Unique hash indexes
  private idIndex = new Map<string, Product>();
  private slugIndex = new Map<string, string>(); // slug -> id
  private skuIndex = new Map<string, string>(); // sku -> id

  // Secondary single-field indexes
  private categoryIndex = new Map<string, Set<string>>(); // categoryId -> Set<id>
  private brandIndex = new Map<string, Set<string>>(); // lowercase brand -> Set<id>
  private stockStatusIndex = new Map<string, Set<string>>(); // status -> Set<id>
  private tagsIndex = new Map<string, Set<string>>(); // tag -> Set<id>

  // Compound Indexes
  // categoryId -> sorted array of { price, id }
  private compoundCategoryPrice = new Map<string, Array<{ price: number; id: string }>>();
  // categoryId -> sorted array of { rating, id }
  private compoundCategoryRating = new Map<string, Array<{ rating: number; id: string }>>();

  // Full-Text Inverted Index: token -> Map<productId, score>
  private textIndex = new Map<string, Map<string, number>>();

  // Tokenizer helper
  private tokenize(text: string): string[] {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter((t) => t.length >= 2);
  }

  // Clear all indexes
  public clear(): void {
    this.idIndex.clear();
    this.slugIndex.clear();
    this.skuIndex.clear();
    this.categoryIndex.clear();
    this.brandIndex.clear();
    this.stockStatusIndex.clear();
    this.tagsIndex.clear();
    this.compoundCategoryPrice.clear();
    this.compoundCategoryRating.clear();
    this.textIndex.clear();
  }

  // Index a single product
  public indexProduct(product: Product): void {
    const id = product.id;

    // 1. Primary & Unique
    this.idIndex.set(id, product);
    if (product.slug) this.slugIndex.set(product.slug.toLowerCase(), id);
    if (product.sku) this.skuIndex.set(product.sku.toUpperCase(), id);

    // 2. Category index
    if (product.categoryId) {
      if (!this.categoryIndex.has(product.categoryId)) {
        this.categoryIndex.set(product.categoryId, new Set());
      }
      this.categoryIndex.get(product.categoryId)!.add(id);

      // Category + Price Compound
      if (!this.compoundCategoryPrice.has(product.categoryId)) {
        this.compoundCategoryPrice.set(product.categoryId, []);
      }
      const priceList = this.compoundCategoryPrice.get(product.categoryId)!;
      priceList.push({ price: product.price, id });
      priceList.sort((a, b) => a.price - b.price);

      // Category + Rating Compound
      if (!this.compoundCategoryRating.has(product.categoryId)) {
        this.compoundCategoryRating.set(product.categoryId, []);
      }
      const ratingList = this.compoundCategoryRating.get(product.categoryId)!;
      ratingList.push({ rating: product.rating, id });
      ratingList.sort((a, b) => b.rating - a.rating);
    }

    // 3. Brand index
    if (product.brand) {
      const brandKey = product.brand.toLowerCase();
      if (!this.brandIndex.has(brandKey)) {
        this.brandIndex.set(brandKey, new Set());
      }
      this.brandIndex.get(brandKey)!.add(id);
    }

    // 4. Stock Status index
    if (product.stockStatus) {
      if (!this.stockStatusIndex.has(product.stockStatus)) {
        this.stockStatusIndex.set(product.stockStatus, new Set());
      }
      this.stockStatusIndex.get(product.stockStatus)!.add(id);
    }

    // 5. Tags index
    if (Array.isArray(product.tags)) {
      product.tags.forEach((tag) => {
        const tagKey = tag.toLowerCase();
        if (!this.tagsIndex.has(tagKey)) {
          this.tagsIndex.set(tagKey, new Set());
        }
        this.tagsIndex.get(tagKey)!.add(id);
      });
    }

    // 6. Full-Text Inverted Index
    this.indexFullText(product);
  }

  // Remove a product from all indexes
  public unindexProduct(productId: string): void {
    const product = this.idIndex.get(productId);
    if (!product) return;

    this.idIndex.delete(productId);
    if (product.slug) this.slugIndex.delete(product.slug.toLowerCase());
    if (product.sku) this.skuIndex.delete(product.sku.toUpperCase());

    if (product.categoryId) {
      this.categoryIndex.get(product.categoryId)?.delete(productId);
      const cp = this.compoundCategoryPrice.get(product.categoryId);
      if (cp) {
        this.compoundCategoryPrice.set(
          product.categoryId,
          cp.filter((item) => item.id !== productId)
        );
      }
      const cr = this.compoundCategoryRating.get(product.categoryId);
      if (cr) {
        this.compoundCategoryRating.set(
          product.categoryId,
          cr.filter((item) => item.id !== productId)
        );
      }
    }

    if (product.brand) {
      this.brandIndex.get(product.brand.toLowerCase())?.delete(productId);
    }

    if (product.stockStatus) {
      this.stockStatusIndex.get(product.stockStatus)?.delete(productId);
    }

    if (Array.isArray(product.tags)) {
      product.tags.forEach((tag) => {
        this.tagsIndex.get(tag.toLowerCase())?.delete(productId);
      });
    }

    // Remove from full text index
    this.textIndex.forEach((productMap) => {
      productMap.delete(productId);
    });
  }

  // Inverted Full-Text Indexing
  private indexFullText(product: Product): void {
    const id = product.id;

    // Helper to add tokens with weights
    const addTokens = (text: string, weight: number) => {
      const tokens = this.tokenize(text);
      tokens.forEach((token) => {
        if (!this.textIndex.has(token)) {
          this.textIndex.set(token, new Map());
        }
        const tokenMap = this.textIndex.get(token)!;
        const currentScore = tokenMap.get(id) || 0;
        tokenMap.set(id, currentScore + weight);
      });
    };

    // Weighted field scoring
    addTokens(product.title, 35);
    addTokens(product.brand, 25);
    if (product.tags) addTokens(product.tags.join(' '), 20);
    if (product.description) addTokens(product.description, 5);

    if (product.specs) {
      const specText = Object.entries(product.specs)
        .map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(' ') : v}`)
        .join(' ');
      addTokens(specText, 15);
    }
  }

  // Rebuild all indexes from scratch
  public rebuild(products: Product[]): void {
    this.clear();
    for (const p of products) {
      this.indexProduct(p);
    }
  }

  // Quick lookup by ID
  public getById(id: string): Product | undefined {
    return this.idIndex.get(id);
  }

  // Quick lookup by Slug
  public getBySlug(slug: string): Product | undefined {
    const id = this.slugIndex.get(slug.toLowerCase());
    return id ? this.idIndex.get(id) : undefined;
  }

  // Quick lookup by SKU
  public getBySku(sku: string): Product | undefined {
    const id = this.skuIndex.get(sku.toUpperCase());
    return id ? this.idIndex.get(id) : undefined;
  }

  // Get index registry metrics
  public getIndexStats(): IndexStats[] {
    let compoundPriceEntries = 0;
    this.compoundCategoryPrice.forEach((arr) => (compoundPriceEntries += arr.length));

    let textTokensCount = 0;
    this.textIndex.forEach((map) => (textTokensCount += map.size));

    return [
      {
        name: 'PRIMARY_KEY_HASH',
        type: 'HASH',
        fields: ['id'],
        entriesCount: this.idIndex.size,
        description: 'Direct O(1) hash table for fast primary key resolution.',
      },
      {
        name: 'UNIQUE_SLUG_HASH',
        type: 'HASH',
        fields: ['slug'],
        entriesCount: this.slugIndex.size,
        description: 'Unique constraint & SEO URL routing hash index.',
      },
      {
        name: 'UNIQUE_SKU_HASH',
        type: 'HASH',
        fields: ['sku'],
        entriesCount: this.skuIndex.size,
        description: 'Warehouse & inventory unique identifier index.',
      },
      {
        name: 'IDX_CATEGORY_TREE',
        type: 'BTREE_SORTED',
        fields: ['categoryId'],
        entriesCount: this.categoryIndex.size,
        description: 'Hierarchical category grouping index.',
      },
      {
        name: 'IDX_COMPOUND_CAT_PRICE',
        type: 'COMPOUND',
        fields: ['categoryId', 'price'],
        entriesCount: compoundPriceEntries,
        description: 'Optimized compound index for category + price range filtering & sorting.',
      },
      {
        name: 'IDX_BRAND_LOOKUP',
        type: 'HASH',
        fields: ['brand'],
        entriesCount: this.brandIndex.size,
        description: 'Secondary hash index for brand multi-filtering.',
      },
      {
        name: 'IDX_FULLTEXT_SEARCH',
        type: 'INVERTED_FULLTEXT',
        fields: ['title', 'brand', 'tags', 'specs', 'description'],
        entriesCount: this.textIndex.size,
        description: `Inverted index containing ${this.textIndex.size} unique keyword tokens and ${textTokensCount} inverted postings.`,
      },
    ];
  }

  // Query Execution Planner & Engine
  public executeQuery(
    params: ProductQueryParams,
    categoryIdsToInclude?: string[]
  ): {
    matchedProducts: Product[];
    scores?: Map<string, number>;
    plan: QueryExecutionPlan;
  } {
    const startTime = performance.now();
    let indexLookupStart = startTime;
    let indexLookupEnd = startTime;

    let indexUsed: string | null = null;
    let scanType: ScanType = 'COLLSCAN';
    let candidateIds: Set<string> | null = null;
    const scores = new Map<string, number>();

    const totalCatalog = this.idIndex.size;

    // STEP 1: INDEX SELECTION & CANDIDATE GENERATION
    indexLookupStart = performance.now();

    // Strategy A: Full Text Search Query
    if (params.search && params.search.trim().length > 0) {
      scanType = 'FULLTEXT_INDEX';
      indexUsed = 'IDX_FULLTEXT_SEARCH';
      const searchTokens = this.tokenize(params.search);
      candidateIds = new Set<string>();

      searchTokens.forEach((token) => {
        // Direct token match
        if (this.textIndex.has(token)) {
          const postingMap = this.textIndex.get(token)!;
          postingMap.forEach((score, id) => {
            candidateIds!.add(id);
            scores.set(id, (scores.get(id) || 0) + score);
          });
        }

        // Substring / Prefix match
        this.textIndex.forEach((postingMap, indexedToken) => {
          if (indexedToken !== token && (indexedToken.startsWith(token) || indexedToken.includes(token))) {
            postingMap.forEach((score, id) => {
              candidateIds!.add(id);
              scores.set(id, (scores.get(id) || 0) + score * 0.4);
            });
          }
        });
      });
    }
    // Strategy B: Compound Category + Price Range
    else if (
      categoryIdsToInclude &&
      categoryIdsToInclude.length === 1 &&
      (params.minPrice !== undefined || params.maxPrice !== undefined)
    ) {
      const catId = categoryIdsToInclude[0];
      if (this.compoundCategoryPrice.has(catId)) {
        scanType = 'INDEX_SEEK';
        indexUsed = 'IDX_COMPOUND_CAT_PRICE';
        candidateIds = new Set<string>();

        const sortedItems = this.compoundCategoryPrice.get(catId)!;
        const minP = params.minPrice ?? 0;
        const maxP = params.maxPrice ?? Number.MAX_SAFE_INTEGER;

        for (const item of sortedItems) {
          if (item.price >= minP && item.price <= maxP) {
            candidateIds.add(item.id);
          } else if (item.price > maxP) {
            // Early termination because list is sorted by price
            break;
          }
        }
      }
    }
    // Strategy C: Category Index with Subcategory set
    else if (categoryIdsToInclude && categoryIdsToInclude.length > 0) {
      scanType = 'INDEX_SEEK';
      indexUsed = 'IDX_CATEGORY_TREE';
      candidateIds = new Set<string>();

      for (const catId of categoryIdsToInclude) {
        const ids = this.categoryIndex.get(catId);
        if (ids) {
          ids.forEach((id) => candidateIds!.add(id));
        }
      }
    }
    // Strategy D: Brand Index (if single brand or selective)
    else if (params.brands && params.brands.length === 1) {
      const brandKey = params.brands[0].toLowerCase();
      if (this.brandIndex.has(brandKey)) {
        scanType = 'INDEX_SEEK';
        indexUsed = 'IDX_BRAND_LOOKUP';
        candidateIds = new Set(this.brandIndex.get(brandKey)!);
      }
    }

    indexLookupEnd = performance.now();
    const indexLookupTimeMs = parseFloat((indexLookupEnd - indexLookupStart).toFixed(3));

    // STEP 2: DOCUMENT FILTERING (SCAN CANDIDATES OR FULL CATALOG)
    const filterStart = performance.now();
    let documentsExamined = 0;
    const matched: Product[] = [];

    const sourceProducts: Product[] = candidateIds
      ? Array.from(candidateIds)
          .map((id) => this.idIndex.get(id))
          .filter((p): p is Product => p !== undefined)
      : Array.from(this.idIndex.values());

    documentsExamined = sourceProducts.length;

    for (const product of sourceProducts) {
      // Category constraint (if not already handled by candidate index)
      if (categoryIdsToInclude && categoryIdsToInclude.length > 0 && !candidateIds) {
        if (!categoryIdsToInclude.includes(product.categoryId)) {
          continue;
        }
      }

      // Brand filter
      if (params.brands && params.brands.length > 0) {
        const brandMatch = params.brands.some(
          (b) => b.toLowerCase() === product.brand.toLowerCase()
        );
        if (!brandMatch) continue;
      }

      // Price filter
      if (params.minPrice !== undefined && product.price < params.minPrice) {
        continue;
      }
      if (params.maxPrice !== undefined && product.price > params.maxPrice) {
        continue;
      }

      // Rating filter
      if (params.minRating !== undefined && product.rating < params.minRating) {
        continue;
      }

      // Stock status filter
      if (params.inStockOnly && product.stock <= 0) {
        continue;
      }
      if (params.stockStatuses && params.stockStatuses.length > 0) {
        if (!params.stockStatuses.includes(product.stockStatus)) {
          continue;
        }
      }

      // Tags filter
      if (params.tags && params.tags.length > 0) {
        const hasTag = params.tags.some((tag) =>
          product.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
        );
        if (!hasTag) continue;
      }

      // Dynamic Category Specs filter (e.g. specs.storage=512GB, specs.ram=16GB)
      if (params.specs && Object.keys(params.specs).length > 0) {
        let specsMatch = true;
        for (const [specKey, specVal] of Object.entries(params.specs)) {
          const productVal = product.specs?.[specKey];
          if (productVal === undefined) {
            specsMatch = false;
            break;
          }

          if (Array.isArray(specVal)) {
            const matchesAny = specVal.some(
              (v) => String(productVal).toLowerCase() === String(v).toLowerCase()
            );
            if (!matchesAny) {
              specsMatch = false;
              break;
            }
          } else {
            if (String(productVal).toLowerCase() !== String(specVal).toLowerCase()) {
              specsMatch = false;
              break;
            }
          }
        }
        if (!specsMatch) continue;
      }

      matched.push(product);
    }

    const filterEnd = performance.now();
    const filterTimeMs = parseFloat((filterEnd - filterStart).toFixed(3));

    // STEP 3: SORTING
    const sortStart = performance.now();
    const sort = params.sort || 'relevance';

    if (sort === 'relevance' && params.search) {
      matched.sort((a, b) => {
        const scoreA = scores.get(a.id) || 0;
        const scoreB = scores.get(b.id) || 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return b.rating - a.rating;
      });
    } else if (sort === 'price_asc') {
      matched.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      matched.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating_desc') {
      matched.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else if (sort === 'newest') {
      matched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'popularity_desc') {
      matched.sort((a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating);
    }

    const sortEnd = performance.now();
    const sortTimeMs = parseFloat((sortEnd - sortStart).toFixed(3));

    const totalTimeMs = parseFloat((performance.now() - startTime).toFixed(3));
    const efficiency =
      documentsExamined > 0
        ? parseFloat(((matched.length / documentsExamined) * 100).toFixed(1))
        : 100;

    const plan: QueryExecutionPlan = {
      indexUsed,
      scanType,
      totalDocumentsInCatalog: totalCatalog,
      documentsExamined,
      documentsMatched: matched.length,
      documentsReturned: matched.length,
      executionTimeMs: totalTimeMs,
      indexLookupTimeMs,
      filterTimeMs,
      sortTimeMs,
      efficiencyPercentage: efficiency,
      optimized: scanType !== 'COLLSCAN',
      querySummary: `Scan: ${scanType} (${indexUsed || 'none'}) -> Examined ${documentsExamined}/${totalCatalog} docs -> Matched ${matched.length} in ${totalTimeMs}ms`,
    };

    return {
      matchedProducts: matched,
      scores,
      plan,
    };
  }
}

export const productIndexer = new ProductIndexer();
