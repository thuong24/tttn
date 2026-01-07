import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Animated,
  StyleSheet,
  TextInput,
  View,
  FlatList,
  Text,
  ActivityIndicator,
  Image,
} from 'react-native';
import { AppColors } from '@app/utils';
import { SearchIcon } from '@assets/svg';
import { Spacer } from '@app/components';
import debounce from 'lodash.debounce';
import { ProductType } from '@app/types';
import { API_URL } from '@app/api/apiService';

const searchPlaceholders = [
  "Tìm kiếm sản phẩm",
  "Tìm kiếm cửa hàng",
  "Tìm kiếm mã giảm giá",
  "Tìm kiếm khuyến mãi hot",
  "Tìm kiếm thương hiệu nổi bật",
];

interface SearchBarProps {
  scrollY: Animated.Value;
  onSelectProduct: (product: ProductType) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ scrollY, onSelectProduct }) => {
  const [searchText, setSearchText] = useState("");
  const [searchPlaceholder, setSearchPlaceholder] = useState(searchPlaceholders[0]);
  const [searchResults, setSearchResults] = useState<ProductType[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const searchOpacity = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const fetchSearchResults = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}:8080/api/products/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }
      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(`${API_URL}:8080/api/products/suggest?q=${encodeURIComponent(query)}`);
      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }
      const data = await res.json();
      setSuggestions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Suggest error:', error);
      setSuggestions([]);
    }
  }, []);

  const debouncedSearch = useRef(
    debounce((query: string) => {
      fetchSearchResults(query);
      fetchSuggestions(query);
    }, 500)
  ).current;

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (searchText) return;

      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -5, duration: 300, useNativeDriver: true }),
      ]).start(() => {
        index = (index + 1) % searchPlaceholders.length;
        setSearchPlaceholder(searchPlaceholders[index]);
        translateY.setValue(5);
        Animated.parallel([
          Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [searchText]);

  useEffect(() => {
    debouncedSearch(searchText);
  }, [searchText]);

  // Render item cho gợi ý tìm kiếm
  const renderSuggestionItem = ({ item }: { item: string }) => (
    <View style={styles.suggestionItem}>
      <Text
        style={styles.suggestionText}
        onPress={() => {
          setSearchText(item);
        }}
      >
        {item}
      </Text>
    </View>
  );

  // Render item cho kết quả tìm kiếm
  const renderResultItem = ({ item }: { item: ProductType }) => (
    <View style={styles.resultItem}>
      <Text
        style={styles.resultText}
        onPress={() => {
          onSelectProduct(item);
        }}
      >
        {item.title}
      </Text>
      <Image source={{ uri: item.thumbnail }} style={styles.resultImage} />
    </View>
  );

  return (
    <Animated.View style={[styles.container, { opacity: searchOpacity }]}>
      <View style={styles.searchInput}>
        <SearchIcon height={20} width={20} />
        <Spacer space={20} between />
        {!searchText && (
          <Animated.Text
            style={[
              styles.animatedPlaceholder,
              { opacity: fadeAnim, transform: [{ translateY }] },
            ]}
          >
            {searchPlaceholder}
          </Animated.Text>
        )}
        <TextInput
          style={styles.textInput}
          value={searchText}
          onChangeText={setSearchText}
          onBlur={() => setSearchText("")}
          placeholder=""
          placeholderTextColor={AppColors.GreyLightest}
        />
      </View>

      {searchText && (
  <View style={styles.resultsContainer}>
    {isLoading ? (
      <ActivityIndicator size="small" color={AppColors.PrimaryBlue} style={styles.loading} />
    ) : (
      <>
        {/* Danh sách gợi ý tìm kiếm */}
        {suggestions.length > 0 && (
          <FlatList
            data={suggestions}
            renderItem={renderSuggestionItem}
            keyExtractor={(item, index) => `suggestion-${index}`}
            ListHeaderComponent={<Text style={styles.suggestionHeader}>Gợi ý tìm kiếm</Text>}
            style={styles.suggestionsList}
            keyboardShouldPersistTaps="handled"
          />
        )}

        {/* Yếu tố phân cách giữa hai FlatList */}
        {suggestions.length > 0 && (
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
          </View>
        )}

        {/* Danh sách kết quả tìm kiếm */}
        <FlatList
          data={searchResults}
          renderItem={renderResultItem}
          keyExtractor={item => item.id.toString()}
          ListEmptyComponent={
            suggestions.length === 0 ? (
              <Text style={styles.noResults}>Không tìm thấy</Text>
            ) : null
          }
          style={styles.resultsList}
          keyboardShouldPersistTaps="handled"
        />
      </>
    )}
  </View>
)}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 5,
    position: 'relative',
  },
  searchInput: {
    borderRadius: 100,
    backgroundColor: AppColors.GreyLight,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
  },
  animatedPlaceholder: {
    position: 'absolute',
    left: 65,
    color: AppColors.GreyDark,
    fontSize: 16,
  },
  textInput: {
    height: 40,
    flex: 1,
    color: AppColors.GreyDark,
  },
  resultsContainer: {
    position: 'absolute',
    top: 45,
    left: 0,
    right: 0,
    backgroundColor: AppColors.LightFill,
    borderRadius: 8,
    maxHeight: 385,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  suggestionsList: {
    maxHeight: 150,
  },
  suggestionHeader: {
    padding: 10,
    fontWeight: 'bold',
    color: AppColors.GreyDark,
  },
  suggestionItem: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.GreyLight,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: AppColors.LightFill,
  },
  suggestionText: {
    fontSize: 14,
    color: AppColors.GreyDark,
  },
  resultsList: {
    paddingVertical: 5,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.GreyLight,
  },
  resultText: {
    fontSize: 16,
    color: AppColors.GreyDark,
    flexShrink: 1,
  },
  noResults: {
    padding: 10,
    textAlign: 'center',
    color: AppColors.GreyDark,
  },
  loading: {
    padding: 10,
  },
  resultImage: {
    width: 30,
    height: 30,
    borderRadius: 3,
  },
  dividerContainer: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.DarkBlue,
  },
});

export default SearchBar;