package com.example.springsocial.config;

import org.elasticsearch.action.admin.indices.delete.DeleteIndexRequest;
import org.elasticsearch.client.RequestOptions;
import org.elasticsearch.client.RestHighLevelClient;
import org.elasticsearch.client.indices.CreateIndexRequest;
import org.elasticsearch.client.indices.GetIndexRequest;
import org.elasticsearch.common.xcontent.XContentBuilder;
import org.elasticsearch.common.xcontent.XContentFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.IOException;

@Configuration
public class ElasticsearchIndexConfig {

    @Autowired
    private RestHighLevelClient client;

    @PostConstruct
    public void initializeIndex() throws IOException {
        String indexName = "products";

        GetIndexRequest getIndexRequest = new GetIndexRequest(indexName);
        boolean indexExists = client.indices().exists(getIndexRequest, RequestOptions.DEFAULT);

        if (indexExists) {
            DeleteIndexRequest deleteIndexRequest = new DeleteIndexRequest(indexName);
            client.indices().delete(deleteIndexRequest, RequestOptions.DEFAULT);
        }

        CreateIndexRequest createIndexRequest = new CreateIndexRequest(indexName);

        XContentBuilder mappingBuilder = XContentFactory.jsonBuilder()
            .startObject()
                .startObject("properties")
                    .startObject("id")
                        .field("type", "long")
                    .endObject()
                    .startObject("title")
                        .field("type", "text")
                        .field("analyzer", "vietnamese_analyzer")
                    .endObject()
                    .startObject("description")
                        .field("type", "text")
                        .field("analyzer", "vietnamese_analyzer")
                    .endObject()
                    .startObject("price")
                        .field("type", "double")
                    .endObject()
                    .startObject("discountPercentage")
                        .field("type", "double")
                    .endObject()
                    .startObject("rating")
                        .field("type", "double")
                    .endObject()
                    .startObject("stock")
                        .field("type", "integer")
                    .endObject()
                    .startObject("importStock")
                        .field("type", "integer")
                    .endObject()
                    .startObject("thumbnail")
                        .field("type", "keyword")
                    .endObject()
                    .startObject("images")
                        .field("type", "keyword")
                    .endObject()
                    .startObject("categoryId")
                        .field("type", "long")
                    .endObject()
                    .startObject("brandId")
                        .field("type", "long")
                    .endObject()
                    .startObject("titleSuggest")
                        .field("type", "completion")
                    .endObject()
                .endObject()
            .endObject();
        createIndexRequest.mapping(mappingBuilder);

        XContentBuilder settingsBuilder = XContentFactory.jsonBuilder()
            .startObject()
                .startObject("analysis")
                    .startObject("analyzer")
                        .startObject("vietnamese_analyzer")
                            .field("type", "custom")
                            .field("tokenizer", "standard")
                            .array("filter", "lowercase", "stop")
                        .endObject()
                    .endObject()
                .endObject()
            .endObject();
        createIndexRequest.settings(settingsBuilder);

        // Tạo index
        client.indices().create(createIndexRequest, RequestOptions.DEFAULT);
    }
}