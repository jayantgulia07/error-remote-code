import { URL } from './constants';

export interface ChatMessage {
  role: 'user' | 'assistant';
  message: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

// Get all saved chats from localStorage
export const getAllChats = (): ChatSession[] => {
  return JSON.parse(localStorage.getItem('chat_sessions') || '[]');
};

// Update a chat session
export const saveChat = (sessionId: string, messages: ChatMessage[]) => {
  const allChats = getAllChats();
  const firstUserMsg = messages.find(msg => msg.role === 'user')?.message || 'New Chat';
  const existingIndex = allChats.findIndex(chat => chat.id === sessionId);

  if (existingIndex !== -1) {
    allChats[existingIndex].messages = messages;
    if (!allChats[existingIndex].title) {
      allChats[existingIndex].title = firstUserMsg;
    }
  } else {
    allChats.push({ id: sessionId, title: firstUserMsg, messages });
  }

  localStorage.setItem('chat_sessions', JSON.stringify(allChats));
};

// Load a specific chat session by ID
export const loadChat = (chatId: string): ChatSession | null => {
  return getAllChats().find(chat => chat.id === chatId) || null;
};

// Call API and handle bot/user conversation logic
export const askQuestionAPI = async (
  query: string,
  messages: ChatMessage[],
  sessionId: string
): Promise<ChatMessage[]> => {
  const userMessage: ChatMessage = { role: 'user', message: query };
  const updatedMessages = [...messages, userMessage];

  const payload = {
    contents: [{ parts: [{ text: query }] }],
  };

  try {
    const response = await fetch(URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    const answerText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No response received from the server.';

    const botMessage: ChatMessage = { role: 'assistant', message: answerText };
    const finalMessages = [...updatedMessages, botMessage];
    saveChat(sessionId, finalMessages);
    return finalMessages;
  } catch (error) {
    console.error('Error fetching response:', error);
    const errorMessage: ChatMessage = {
      role: 'assistant',
      message: 'Error connecting to server.',
    };
    const finalMessages = [...updatedMessages, errorMessage];
    saveChat(sessionId, finalMessages);
    return finalMessages;
  }
};
