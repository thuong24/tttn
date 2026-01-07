package com.example.springsocial.service;

import com.example.springsocial.payload.product.ProductSearchResponse;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.elasticsearch.action.search.SearchRequest;
import org.elasticsearch.action.search.SearchResponse;
import org.elasticsearch.client.RequestOptions;
import org.elasticsearch.client.RestHighLevelClient;
import org.elasticsearch.index.query.BoolQueryBuilder;
import org.elasticsearch.index.query.QueryBuilders;
import org.elasticsearch.search.SearchHit;
import org.elasticsearch.search.builder.SearchSourceBuilder;
import org.elasticsearch.search.sort.FieldSortBuilder;
import org.elasticsearch.search.sort.SortOrder;
import org.elasticsearch.search.suggest.SuggestBuilder;
import org.elasticsearch.search.suggest.completion.CompletionSuggestion;
import org.elasticsearch.search.suggest.completion.CompletionSuggestionBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductSearchService {

    private static final String INDEX_NAME = "products";

    @Autowired
    private RestHighLevelClient client;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public ProductSearchService() {
        // Cấu hình ObjectMapper để bỏ qua các trường không xác định
        objectMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    // API gợi ý tìm kiếm
    public List<String> suggest(String query) throws IOException {
        if (query == null || query.trim().isEmpty()) {
            return Collections.emptyList();
        }

        // Tạo SuggestBuilder cho completion suggestion
        CompletionSuggestionBuilder suggestionBuilder = new CompletionSuggestionBuilder("titleSuggest")
            .prefix(query)
            .skipDuplicates(true)
            .size(5);

        SuggestBuilder suggestBuilder = new SuggestBuilder()
            .addSuggestion("title-suggestion", suggestionBuilder);

        // Tạo SearchRequest
        SearchRequest searchRequest = new SearchRequest(INDEX_NAME);
        SearchSourceBuilder searchSourceBuilder = new SearchSourceBuilder();
        searchSourceBuilder.suggest(suggestBuilder);
        searchRequest.source(searchSourceBuilder);

        // Thực hiện tìm kiếm
        SearchResponse response = client.search(searchRequest, RequestOptions.DEFAULT);

        // Lấy kết quả gợi ý
        CompletionSuggestion suggestion = response.getSuggest().getSuggestion("title-suggestion");
        return suggestion.getEntries().stream()
            .flatMap(entry -> entry.getOptions().stream())
            .map(option -> option.getText().string())
            .collect(Collectors.toList());
    }

    // API tìm kiếm sản phẩm
    public List<ProductSearchResponse> search(String query, Double minPrice, Double maxPrice, String sort) throws IOException {
        // Tạo SearchRequest
        SearchRequest searchRequest = new SearchRequest(INDEX_NAME);
        SearchSourceBuilder searchSourceBuilder = new SearchSourceBuilder();

        // Tạo BoolQueryBuilder
        BoolQueryBuilder boolQuery = QueryBuilders.boolQuery();

        // Tìm kiếm full-text trên nhiều trường
        if (query != null && !query.trim().isEmpty()) {
            BoolQueryBuilder fullTextQuery = QueryBuilders.boolQuery();
            fullTextQuery.should(QueryBuilders.matchQuery("title", query).boost(2.0f));
            fullTextQuery.should(QueryBuilders.matchQuery("description", query));
            boolQuery.must(fullTextQuery);
        }

        // Lọc theo price
        if (minPrice != null || maxPrice != null) {
            BoolQueryBuilder rangeQuery = QueryBuilders.boolQuery();
            if (minPrice != null) {
                rangeQuery.must(QueryBuilders.rangeQuery("price").gte(minPrice));
            }
            if (maxPrice != null) {
                rangeQuery.must(QueryBuilders.rangeQuery("price").lte(maxPrice));
            }
            boolQuery.filter(rangeQuery);
        }

        // Gán query vào SearchSourceBuilder
        searchSourceBuilder.query(boolQuery);

        // Sắp xếp
        if (sort != null) {
            switch (sort.toLowerCase()) {
                case "price_asc":
                    searchSourceBuilder.sort(new FieldSortBuilder("price").order(SortOrder.ASC));
                    break;
                case "price_desc":
                    searchSourceBuilder.sort(new FieldSortBuilder("price").order(SortOrder.DESC));
                    break;
                default:
                    searchSourceBuilder.sort("_score", SortOrder.DESC);
            }
        }

        // Gán SearchSourceBuilder vào SearchRequest
        searchRequest.source(searchSourceBuilder);

        // Thực hiện tìm kiếm
        SearchResponse response = client.search(searchRequest, RequestOptions.DEFAULT);

        // Chuyển đổi kết quả thành List<ProductSearchResponse>
        List<ProductSearchResponse> products = new ArrayList<>();
        for (SearchHit hit : response.getHits().getHits()) {
            ProductSearchResponse productResponse = objectMapper.convertValue(hit.getSourceAsMap(), ProductSearchResponse.class);
            products.add(productResponse);
        }

        return products;
    }

    public List<ProductSearchResponse> filter(
            Double minPrice,
            Double maxPrice,
            Double minRating,
            String sort
    ) throws IOException {

        SearchRequest searchRequest = new SearchRequest(INDEX_NAME);
        SearchSourceBuilder sourceBuilder = new SearchSourceBuilder();

        BoolQueryBuilder boolQuery = QueryBuilders.boolQuery();

        // ===== Lọc theo giá =====
        if (minPrice != null || maxPrice != null) {
            if (minPrice != null) {
                boolQuery.filter(QueryBuilders.rangeQuery("price").gte(minPrice));
            }
            if (maxPrice != null) {
                boolQuery.filter(QueryBuilders.rangeQuery("price").lte(maxPrice));
            }
        }

        // ===== Lọc theo rating =====
        if (minRating != null) {
            boolQuery.filter(QueryBuilders.rangeQuery("rating").gte(minRating));
        }

        sourceBuilder.query(boolQuery);

        // ===== SORT =====
        switch (sort) {
            case "price_asc":
                sourceBuilder.sort("price", SortOrder.ASC);
                break;

            case "price_desc":
                sourceBuilder.sort("price", SortOrder.DESC);
                break;

            case "rating":
                sourceBuilder.sort("rating", SortOrder.DESC);
                break;

            case "discount":
                sourceBuilder.sort("discountPercentage", SortOrder.DESC);
                break;

            case "best_seller":
                // importStock - stock → bán càng nhiều càng tốt
                sourceBuilder.sort(
                    new FieldSortBuilder("importStock")
                        .order(SortOrder.DESC)
                );
                sourceBuilder.sort(
                    new FieldSortBuilder("stock")
                        .order(SortOrder.ASC)
                );
                break;

            default:
                sourceBuilder.sort("_score", SortOrder.DESC);
        }

        searchRequest.source(sourceBuilder);

        SearchResponse response = client.search(searchRequest, RequestOptions.DEFAULT);

        List<ProductSearchResponse> result = new ArrayList<>();
        for (SearchHit hit : response.getHits()) {
            result.add(objectMapper.convertValue(hit.getSourceAsMap(), ProductSearchResponse.class));
        }

        return result;
    }

}