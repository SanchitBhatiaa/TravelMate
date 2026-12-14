import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Send, Bot, User, X, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const ChatSidebar = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('chatMessages');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(() => {
    const saved = localStorage.getItem('chatSidebarOpen');
    return saved === 'true';
  });
  const [conversationId, setConversationId] = useState<string | null>(() => {
    return localStorage.getItem('chatConversationId');
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    localStorage.setItem('chatMessages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('chatSidebarOpen', JSON.stringify(isOpen));
  }, [isOpen]);

  useEffect(() => {
    if (conversationId) {
      localStorage.setItem('chatConversationId', conversationId);
    }
  }, [conversationId]);

  useEffect(() => {
    // Only create conversation if we don't have one
    const initConversation = async () => {
      if (conversationId) return;
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("chat_conversations")
        .insert({ user_id: user.id, title: "Travel Planning" })
        .select()
        .single();

      if (error) {
        console.error("Error creating conversation:", error);
        return;
      }

      setConversationId(data.id);
      
      // Only set welcome message if no messages exist
      if (messages.length === 0) {
        setMessages([
          {
            role: "assistant",
            content:
              "👋 Hi! I'm TravelMate Assistant, your personal AI travel companion. I'm here to help you plan the perfect trip across India!\n\nI can help you:\n✈️ Find flights, hotels, and cabs\n📝 Create personalized itineraries\n🌍 Discover amazing destinations\n💬 Answer travel questions\n\nWhat would you like to explore today?",
          },
        ]);
      }
    };

    initConversation();
  }, [conversationId, messages.length]);

  const saveMessage = async (role: "user" | "assistant", content: string) => {
    if (!conversationId) return;

    const { error } = await supabase.from("chat_messages").insert({
      conversation_id: conversationId,
      role,
      content,
    });

    if (error) console.error("Error saving message:", error);
  };

  const simulateLocalResponse = (userInput: string) => {
    let responseText = "";
    const lower = userInput.toLowerCase();
    
    if (lower.includes("flight") || lower.includes("fly") || lower.includes("ticket")) {
      responseText = "✈️ I can help you search for flights! You can click the **Book Flights** button on the home page or navigate to the Flights page. \n\nSome popular routes from Delhi or Mumbai to Bangalore or Goa are available under 5,000 INR. Would you like me to guide you there?";
    } else if (lower.includes("hotel") || lower.includes("stay") || lower.includes("room")) {
      responseText = "🏨 Looking for a place to stay? We have premium selections like the **Taj Palace** in Mumbai or **Taj Lake Palace** in Udaipur.\n\nYou can head over to our Hotels tab to filter by budget, location, and amenities!";
    } else if (lower.includes("cab") || lower.includes("taxi") || lower.includes("car") || lower.includes("drive")) {
      responseText = "🚗 Need a ride? We offer Mini, Sedan, SUV, and Prime Sedan cab bookings with standard pricing.\n\nVisit our Cab Booking section to book yours now!";
    } else if (lower.includes("jaipur") || lower.includes("goa") || lower.includes("manali") || lower.includes("udaipur")) {
      responseText = `🌍 Ah, excellent choice! That is one of our most popular featured destinations. \n\nYou can find detailed information, popular activities, and save it to your trips from the dashboard. Would you like to check out hotels or flights for your trip?`;
    } else {
      responseText = "🌍 I'm here to help you plan your travel across India! You can ask me to find flights, hotels, cabs, or suggest itineraries for cities like Delhi, Mumbai, Goa, Jaipur, and Manali. What are your travel dates?";
    }

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx >= responseText.length) {
        clearInterval(interval);
        setLoading(false);
        saveMessage("assistant", responseText);
        return;
      }
      
      currentIdx += Math.floor(Math.random() * 4) + 2;
      const textChunk = responseText.slice(0, currentIdx);
      
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: textChunk } : m
          );
        }
        return [...prev, { role: "assistant", content: textChunk }];
      });
    }, 25);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    saveMessage("user", input);
    const textToSend = input;
    setInput("");
    setLoading(true);

    let assistantMessage = "";

    try {
      const response = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantMessage += content;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  return prev.map((m, i) =>
                    i === prev.length - 1 ? { ...m, content: assistantMessage } : m
                  );
                }
                return [...prev, { role: "assistant", content: assistantMessage }];
              });
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      saveMessage("assistant", assistantMessage);
      setLoading(false);
    } catch (error) {
      console.warn("Chat error, using offline fallback response:", error);
      simulateLocalResponse(textToSend);
    }
  };

  if (!isOpen) {
    return (
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[100] bg-gradient-to-r from-primary to-secondary hover:shadow-glow text-white p-4 rounded-full shadow-large transition-all duration-300"
        title="Open TravelMate Assistant"
      >
        <MessageCircle className="h-6 w-6" />
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      className="fixed right-0 top-0 h-screen w-full md:w-[400px] bg-card border-l border-border shadow-large z-[90] flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-border bg-gradient-to-r from-primary to-secondary">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bot className="h-6 w-6 text-white" />
            <div>
              <h3 className="font-semibold text-white">TravelMate Assistant</h3>
              <p className="text-xs text-white/80">Your AI Travel Companion</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
              >
                {message.role === "assistant" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === "user"
                      ? "bg-primary text-white"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                </div>
                {message.role === "user" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask about flights, hotels, destinations..."
            className="resize-none min-h-[60px]"
            disabled={loading}
          />
          <Button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="self-end"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
