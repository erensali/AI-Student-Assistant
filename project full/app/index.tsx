import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Image, Dimensions, StatusBar } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';

const API_KEY = "AIzaSyC8QozhdnTG0xKrJ8OfiaKlRaTpFUk_raE";
const genAI = new GoogleGenerativeAI(API_KEY);
const { width, height } = Dimensions.get('window');

export default function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const scrollViewRef = useRef();

  useEffect(() => {
    if (Platform.OS === 'web') {
      document.title = "🎓 Ерен Сали - AI Учебен Асистент";
    }
    if (scrollViewRef.current) {
      setTimeout(() => scrollViewRef.current.scrollToEnd({ animated: true }), 150);
    }
  }, [messages, loading]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
      base64: true,
    });
    if (!result.canceled) setSelectedImage(result.assets[0]);
  };

  const sendMessage = async () => {
    if (!input.trim() && !selectedImage) return;
    const userMsg = input;
    const userImg = selectedImage;
    setInput('');
    setSelectedImage(null);
    setMessages(prev => [...prev, { text: userMsg, image: userImg?.uri, sender: 'user' }]);
    setLoading(true);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      let promptParts = [userMsg || "Анализирай това изображение и отговори професионално на български."];
      if (userImg?.base64) {
        promptParts.push({ inlineData: { data: userImg.base64, mimeType: "image/jpeg" } });
      }
      const result = await model.generateContent(promptParts);
      const text = (await result.response).text();
      setMessages(prev => [...prev, { text: text, sender: 'ai' }]);
    } catch (error) {
      setMessages(prev => [...prev, { text: "❌ Възникна грешка при свързването със сървъра: " + error.message, sender: 'ai' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainWrapper}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      
      <LinearGradient 
        colors={['#1E1B4B', '#312E81', '#1D4ED8', '#06B6D4']} 
        locations={[0, 0.3, 0.7, 1]} 
        style={StyleSheet.absoluteFillObject} 
      />

      <View style={[styles.bgCircle, styles.blob1, { top: height * 0.1, right: -width * 0.2, backgroundColor: '#4338CA', opacity: 0.3 }]} />
      <View style={[styles.bgCircle, styles.blob2, { bottom: height * 0.2, left: -width * 0.3, backgroundColor: '#312E81', width: 400, height: 400, opacity: 0.4 }]} />
      <View style={[styles.bgCircle, styles.blob3, { top: height * 0.6, right: width * 0.1, backgroundColor: '#0EA5E9', width: 150, height: 150, opacity: 0.2 }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        
        <View style={styles.headerWrapper}>
          <LinearGradient colors={['rgba(255,255,255,0.92)', 'rgba(255,255,255,0.85)']} style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.avatarGlow}>
                <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.headerAvatar}>
                  <Text style={{fontSize: 22}}>✨</Text>
                </LinearGradient>
              </View>
              <View>
                <Text style={styles.headerTitle}>AI Асистент</Text>
                <View style={styles.statusRow}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Gemini 2.5 Flash Online</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        <ScrollView style={styles.chatArea} ref={scrollViewRef} contentContainerStyle={{paddingBottom: 40, alignSelf: 'center', width: '100%', maxWidth: 1000}}>
          {messages.length === 0 ? (
            <View style={styles.welcomeBox}>
              <LinearGradient colors={['rgba(255,255,255,0.95)', 'rgba(248,250,252,0.9)']} style={styles.welcomeCard}>
                <Text style={styles.welcomeEmoji}>🎓</Text>
                <Text style={styles.welcomeTitle}>Започни обучението!</Text>
                <Text style={styles.welcomeText}>Задай въпрос, качи снимка на задача или документ. Аз съм тук, за да ти помогна с решението.</Text>
              </LinearGradient>
            </View>
          ) : (
            messages.map((m, i) => (
              <View key={i} style={[styles.messageRow, m.sender === 'user' ? styles.userRow : styles.aiRow]}>
                
                {m.sender === 'ai' && (
                  <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.miniAvatar}>
                    <Text style={{fontSize: 12}}>✨</Text>
                  </LinearGradient>
                )}

                <View style={[styles.bubbleWrapper, m.sender === 'user' ? styles.userBubbleWrapper : styles.aiBubbleWrapper]}>
                  {m.sender === 'user' ? (
                    <LinearGradient colors={['#4F46E5', '#6366F1']} style={styles.userBubble}>
                      {m.image && <Image source={{ uri: m.image }} style={styles.chatImage} />}
                      {m.text ? <Text style={styles.userMsgText}>{m.text}</Text> : null}
                    </LinearGradient>
                  ) : (
                    <View style={styles.aiBubble}>
                      <Text style={styles.aiMsgText}>{m.text}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}

          {loading && (
            <View style={styles.messageRow}>
              <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.miniAvatar}>
                <Text style={{fontSize: 12}}>✨</Text>
              </LinearGradient>
              <View style={styles.loadingBubble}>
                <ActivityIndicator color="#4F46E5" size="small" />
                <Text style={styles.loadingTxt}>Обработвам...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomSection}>
          {selectedImage && (
            <View style={styles.imgPreviewBox}>
              <Image source={{ uri: selectedImage.uri }} style={styles.miniImg} />
              <Text style={styles.previewTxt}>Снимката е прикачена</Text>
              <TouchableOpacity onPress={() => setSelectedImage(null)} style={styles.closeBtn}>
                <Text style={{color: '#fff', fontSize: 12, fontWeight: 'bold'}}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputContainerWrapper}>
            <LinearGradient colors={['rgba(255,255,255,1)', 'rgba(250,251,254,0.95)']} style={styles.inputContainer}>
              <TouchableOpacity onPress={pickImage} style={styles.camBtn}>
                <Text style={{fontSize: 22}}>📷</Text>
              </TouchableOpacity>
              
              <TextInput 
                style={styles.input} 
                placeholder="Попитай ме нещо..." 
                value={input} 
                onChangeText={setInput} 
                multiline 
                placeholderTextColor="#94A3B8"
              />
              
              <TouchableOpacity onPress={sendMessage} disabled={!input.trim() && !selectedImage}>
                <LinearGradient 
                  colors={(input.trim() || selectedImage) ? ['#4F46E5', '#7C3AED'] : ['#CBD5E1', '#94A3B8']} 
                  style={styles.sendBtn}
                >
                  <Text style={{color: '#fff', fontWeight: 'bold', fontSize: 16}}>➤</Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>

      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainWrapper: { flex: 1 },
  bgCircle: { position: 'absolute', width: 280, height: 280, borderRadius: 140, zIndex: 0 },
  blob1: { shadowColor: '#1E1B4B', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 30, elevation: 10 },
  blob2: { shadowColor: '#1E1B4B', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.2, shadowRadius: 30, elevation: 10 },
  blob3: { shadowColor: '#0ea5e9', shadowOffset: { width: 10, height: 0 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 },
  container: { flex: 1, zIndex: 1 },
  
  headerWrapper: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 15, zIndex: 10 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 18, 
    paddingHorizontal: 22, 
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.4)',
    elevation: 10,
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatarGlow: { shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 12 },
  headerAvatar: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: 0.6 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#10B981', marginRight: 8 },
  statusText: { fontSize: 13, color: '#64748B', fontWeight: '600' },

  chatArea: { flex: 1, padding: 15 },
  welcomeBox: { alignItems: 'center', marginTop: '20%' },
  welcomeCard: { 
    width: '90%', 
    padding: 35, 
    borderRadius: 30, 
    alignItems: 'center', 
    elevation: 12,
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    borderWidth: 1,
    borderColor: '#fff',
  },
  welcomeEmoji: { fontSize: 55, marginBottom: 18 },
  welcomeTitle: { fontSize: 28, fontWeight: '800', color: '#1E293B', marginBottom: 14 },
  welcomeText: { textAlign: 'center', color: '#64748B', lineHeight: 26, fontSize: 16 },

  messageRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 20 },
  userRow: { justifyContent: 'flex-end' },
  aiRow: { justifyContent: 'flex-start' },
  
  miniAvatar: { width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 12, marginBottom: 6, elevation: 4, shadowColor: '#4F46E5', shadowOpacity: 0.2 },
  
  bubbleWrapper: { maxWidth: width * 0.78 },
  userBubbleWrapper: { 
    elevation: 6,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  aiBubbleWrapper: { 
    elevation: 4,
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  
  userBubble: { padding: 18, borderRadius: 26, borderBottomRightRadius: 6 },
  aiBubble: { 
    padding: 18, 
    borderRadius: 26, 
    borderBottomLeftRadius: 6, 
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)'
  },
  
  userMsgText: { color: '#FFFFFF', fontSize: 16, lineHeight: 24 },
  aiMsgText: { color: '#1E293B', fontSize: 16, lineHeight: 24 },
  chatImage: { width: 200, height: 200, borderRadius: 18, marginBottom: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  
  loadingBubble: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    padding: 14, 
    borderRadius: 22, 
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.05
  },
  loadingTxt: { color: '#4F46E5', marginLeft: 10, fontSize: 14, fontWeight: '600' },

  bottomSection: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 25, paddingTop: 10, zIndex: 10 },
  imgPreviewBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    padding: 12, 
    borderRadius: 18, 
    marginBottom: 12, 
    elevation: 8,
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  miniImg: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#f0f0f0' },
  previewTxt: { flex: 1, marginLeft: 15, fontSize: 14, color: '#475569', fontWeight: '500' },
  closeBtn: { backgroundColor: '#EF4444', width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  
  inputContainerWrapper: {
    borderRadius: 32,
    elevation: 15,
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.3)'
  },
  inputContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 32 },
  camBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  input: { flex: 1, fontSize: 16, color: '#0F172A', maxHeight: 120, paddingTop: 10, paddingBottom: 10 },
  sendBtn: { 
    width: 48, height: 48, 
    borderRadius: 24, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginLeft: 8,
    elevation: 6,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3
  }
});