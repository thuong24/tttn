import React, { useState, useCallback, useEffect, useRef, JSX } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  NativeSyntheticEvent,
  TextInputContentSizeChangeEventData,
} from 'react-native';
import axios, { AxiosResponse } from 'axios';
import Constants from 'expo-constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import LoadingSpinner from '../components/LoadingSpinner';
import { useUserStore } from '@app/store/userStore';
import { AppText, QuickActionButton } from '@app/components';
import { ArrowIcon } from '@assets/svg';
import { AppColors } from '@app/utils';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { AppScreensParamsList } from '@app/types';
import { API_URL } from '@app/api/apiService';

const GEMINI_API_KEY = Constants.expoConfig?.extra?.geminiApiKey as string;

interface ChatMessage {
  id: string;
  text: string;
  createdAt: Date;
  isUser: boolean;
}

interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

type ChatBoxScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'ChatBoxScreen'
>;

export default ({ navigation }: ChatBoxScreenProps): JSX.Element => {
  const { user } = useUserStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [inputHeight, setInputHeight] = useState<number>(40);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    setMessages([
      {
        id: '1',
        text: 'Chào bạn! Tôi là bot hỗ trợ của Shop. Hôm nay tôi có thể giúp gì cho bạn?',
        createdAt: new Date(),
        isUser: false,
      },
    ]);
  }, []);

  const onSend = useCallback(async () => {
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(),
      text: inputText,
      createdAt: new Date(),
      isUser: true,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setInputHeight(40);
    setIsLoading(true);

    try {
      const response: AxiosResponse<GeminiResponse> = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [
            {
              parts: [
                {
                  text: userMessage.text,
                },
              ],
            },
          ],
          systemInstruction: {
            parts: [
              {
                text:
                  'Bạn là một nhân viên hỗ trợ khách hàng thân thiện và chuyên nghiệp của shop. ' +
                  'Hiện tại shop của chúng ta đang bán các sản phẩm như: điện thoại, máy tính bảng, laptop, phụ kiện công nghệ. ' +
                  'Hãy trả lời bằng tiếng Việt, ngắn gọn, lịch sự, và đúng trọng tâm. ' +
                  'Nếu không biết câu trả lời, hãy nói "Tôi sẽ chuyển câu hỏi này đến nhân viên hỗ trợ. Vui lòng chờ nhé!" và gửi cho họ số điện thoại 0702775390 để họ liên hệ cho nhân viên',
              },
            ],
          },
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      const botReply = response.data.candidates[0].content.parts[0].text;

      const botMessage: ChatMessage = {
        id: Math.random().toString(),
        text: botReply,
        createdAt: new Date(),
        isUser: false,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error: unknown) {
      let errorText = 'Lỗi hệ thống, vui lòng thử lại!';
      if (axios.isAxiosError(error)) {
        console.error('Lỗi gọi Gemini API:', error.response?.data || error.message);
        if (error.response?.status === 403) {
          errorText = 'Lỗi xác thực API, vui lòng kiểm tra API key!';
        } else if (error.response?.status === 429) {
          errorText = 'Quá giới hạn yêu cầu, vui lòng thử lại sau!';
        } else if (error.code === 'ECONNABORTED') {
          errorText = 'Kết nối bị gián đoạn, vui lòng kiểm tra mạng!';
        }
      } else {
        console.error('Lỗi không xác định:', error);
      }

      const errorMessage: ChatMessage = {
        id: Math.random().toString(),
        text: errorText,
        createdAt: new Date(),
        isUser: false,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [inputText]);

  const handleContentSizeChange = (
    event: NativeSyntheticEvent<TextInputContentSizeChangeEventData>
  ) => {
    const { height } = event.nativeEvent.contentSize;
    setInputHeight(Math.min(Math.max(height, 40), 120));
  };

  const renderProfileImage = () => {
      if (user.imageUrl) {
        if (user.imageUrl.includes('https')) {
          return (
            <Image source={{uri: user.imageUrl}} style={styles.avatar} />
          );
        }
        return (
          <Image
            source={{uri: `${API_URL}/images/${user.imageUrl}`}}
            style={styles.avatar}
          />
        );
      }
      return (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.name ? user.name.charAt(0) : '?'}
          </Text>
        </View>
      );
    };
  

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    return (
      <View
        style={[
          styles.messageRow,
          item.isUser ? styles.userMessageRow : styles.botMessageRow,
        ]}
      >
        {item.isUser ? (
          <>
            <View
              style={[
                styles.messageContainer,
                item.isUser ? styles.userMessage : styles.botMessage,
              ]}
            >
              <Text style={styles.messageText}>{item.text}</Text>
            </View>
            <View style={styles.avatarContainer}>
              {renderProfileImage()}
            </View>
          </>
        ) : (
          <>
            <View style={styles.iconContainer}>
              <Icon name="robot" size={24} color="#00a859" />
            </View>
            <View
              style={[
                styles.messageContainer,
                item.isUser ? styles.userMessage : styles.botMessage,
              ]}
            >
              <Text style={styles.messageText}>{item.text}</Text>
            </View>
          </>
        )}
      </View>
    );
  };

  return (
    <MainContainer style={{ paddingHorizontal: 0 }} fillHeight>
      <PaddingContainer>
        <FlexContainer direction="row" position="start">
          <QuickActionButton onPress={navigation.goBack}>
            <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
          </QuickActionButton>
          <AppText
            fontSize="large"
            fontFamily="ManropeBold"
            style={{ marginLeft: 15 }}
          >
            Hỗ trợ khách hàng
          </AppText>
        </FlexContainer>
      </PaddingContainer>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : -50}
      >
        {isLoading && (
          <View style={styles.loadingContainer}>
            <LoadingSpinner size={80} />
          </View>
        )}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.chatList}
          contentContainerStyle={{ paddingBottom: inputHeight + 20 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, { height: inputHeight }]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Nhập tin nhắn..."
            placeholderTextColor="#999"
            multiline
            onContentSizeChange={handleContentSizeChange}
          />
          <TouchableOpacity style={styles.sendButton} onPress={onSend}>
            <Text style={styles.sendButtonText}>Gửi</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatList: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 5,
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  botMessageRow: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginLeft: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  iconContainer: {
    marginRight: 10,
  },
  messageContainer: {
    maxWidth: '75%',
    padding: 10,
    borderRadius: 10,
  },
  userMessage: {
    backgroundColor: '#004aad',
  },
  botMessage: {
    backgroundColor: '#00a859',
  },
  messageText: {
    color: '#fff',
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 40,
    maxHeight: 120,
  },
  sendButton: {
    backgroundColor: '#004aad',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginLeft: 10,
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -40 }, { translateY: -40 }],
    zIndex: 10,
  },
});