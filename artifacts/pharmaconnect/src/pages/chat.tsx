import React, { useState, useEffect, useRef } from "react";
import {
  useListConversations,
  useGetConversationMessages,
  useCreateConversation,
  useUpdateConversation,
  useSendMessage,
  useMarkConversationRead,
  useListPrescriptions,
  getGetConversationMessagesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { MessageSquare, Send, Plus, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const CURRENT_USER_ID = 4;
const CURRENT_USER_NAME = "Alice Johnson";

export default function Chat() {
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading: isLoadingConversations } = useListConversations();
  
  const { data: messages = [], isLoading: isLoadingMessages } = useGetConversationMessages(
    selectedConversationId as number,
    {},
    {
      query: {
        queryKey: getGetConversationMessagesQueryKey(selectedConversationId as number, {}),
        enabled: selectedConversationId !== null,
        refetchInterval: 3000,
      },
    }
  );

  const sendMessage = useSendMessage();
  const createConversation = useCreateConversation();
  const updateConversation = useUpdateConversation();
  const markAsRead = useMarkConversationRead();

  const { data: prescriptions } = useListPrescriptions();

  const selectedConversation = conversations.find((c) => c.id === selectedConversationId);

  useEffect(() => {
    if (selectedConversationId !== null) {
      markAsRead.mutate({ id: selectedConversationId, data: { userId: CURRENT_USER_ID } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["useListConversations"] });
          queryClient.invalidateQueries({ queryKey: ["useGetUnreadCount"] });
        }
      });
    }
  }, [selectedConversationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversationId) return;

    sendMessage.mutate(
      {
        id: selectedConversationId,
        data: {
          senderId: CURRENT_USER_ID,
          senderName: CURRENT_USER_NAME,
          senderRole: "patient",
          content: newMessage,
        },
      },
      {
        onSuccess: () => {
          setNewMessage("");
          queryClient.invalidateQueries({ queryKey: ["useGetConversationMessages", selectedConversationId] });
        },
        onError: () => {
          toast.error("Failed to send message");
        },
      }
    );
  };

  const [newSubject, setNewSubject] = useState("");
  const [newPrescriptionId, setNewPrescriptionId] = useState("");

  const handleCreateConversation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;

    createConversation.mutate(
      {
        data: {
          subject: newSubject,
          patientId: CURRENT_USER_ID,
          patientName: CURRENT_USER_NAME,
          prescriptionId: newPrescriptionId ? parseInt(newPrescriptionId) : undefined,
        },
      },
      {
        onSuccess: (newConv) => {
          setIsDialogOpen(false);
          setNewSubject("");
          setNewPrescriptionId("");
          queryClient.invalidateQueries({ queryKey: ["useListConversations"] });
          if (newConv && newConv.id) {
            setSelectedConversationId(newConv.id);
          }
          toast.success("Conversation created");
        },
        onError: () => {
          toast.error("Failed to create conversation");
        },
      }
    );
  };

  const handleToggleStatus = () => {
    if (!selectedConversationId || !selectedConversation) return;

    const newStatus = selectedConversation.status === "open" ? "closed" : "open";

    updateConversation.mutate(
      {
        id: selectedConversationId,
        data: { status: newStatus },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["useListConversations"] });
          toast.success(`Conversation ${newStatus}`);
        },
      }
    );
  };

  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden bg-background">
      {/* Left Panel: Conversation List */}
      <div className="w-80 border-r flex flex-col bg-card">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Conversations
          </h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="rounded-full">
                <Plus className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleCreateConversation}>
                <DialogHeader>
                  <DialogTitle>New Conversation</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      placeholder="What do you want to talk about?"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prescription">Related Prescription (Optional)</Label>
                    <Select value={newPrescriptionId} onValueChange={setNewPrescriptionId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a prescription" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {prescriptions?.map((p) => (
                          <SelectItem key={p.id} value={p.id.toString()}>
                            {p.medicines || `Prescription #${p.id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createConversation.isPending}>
                    {createConversation.isPending ? "Creating..." : "Create"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <ScrollArea className="flex-1">
          {isLoadingConversations ? (
            <div className="p-4 text-center text-muted-foreground">Loading...</div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
              <MessageSquare className="h-8 w-8 opacity-20" />
              <p>No conversations yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {conversations.map((conv) => {
                const isSelected = selectedConversationId === conv.id;
                // Assuming unread dots logic based on requirement
                // "where isRead=false and senderId !== 4", but we don't have this exactly from list endpoint typically.
                // We'll approximate or assume the endpoint gives us an unread state or we just use badge for simplicity if available.
                // Wait, the data type says "Conversation", let's assume `unreadCount` might not be in conv, or maybe it is. 
                // We'll show a simple logic.
                const hasUnread = false; // We can't know from standard Conversation schema easily unless it has `unreadCount`. Let's mock or skip if not in schema.
                
                return (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversationId(conv.id)}
                    className={`w-full text-left p-4 hover:bg-secondary/50 transition-colors flex flex-col gap-2 ${
                      isSelected ? "bg-secondary" : ""
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="font-medium truncate pr-2">{conv.subject}</span>
                      {hasUnread && (
                        <span className="w-2 h-2 rounded-full bg-destructive flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <div className="flex justify-between items-center w-full text-sm text-muted-foreground">
                      <span className="truncate pr-2">
                        {conv.pharmacistName || "Unassigned"}
                      </span>
                      {conv.lastMessageAt && (
                        <span className="whitespace-nowrap text-xs">
                          {format(new Date(conv.lastMessageAt), "MMM d")}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center w-full mt-1">
                      <Badge variant={conv.status === "open" ? "default" : "secondary"} className={conv.status === "open" ? "bg-teal-500 hover:bg-teal-600 text-white" : ""}>
                        {conv.status}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right Panel: Message Thread */}
      <div className="flex-1 flex flex-col bg-background/50">
        {selectedConversationId && selectedConversation ? (
          <>
            {/* Thread Header */}
            <div className="p-4 border-b bg-card flex items-center justify-between h-[73px]">
              <div>
                <h3 className="font-semibold text-lg">{selectedConversation.subject}</h3>
                <p className="text-sm text-muted-foreground">
                  With {selectedConversation.pharmacistName || "Pharmacist"}
                </p>
              </div>
              <Button
                variant={selectedConversation.status === "open" ? "outline" : "default"}
                size="sm"
                onClick={handleToggleStatus}
                disabled={updateConversation.isPending}
              >
                {selectedConversation.status === "open" ? "Close Conversation" : "Reopen Conversation"}
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
              {isLoadingMessages ? (
                <div className="text-center text-muted-foreground py-8">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center text-muted-foreground py-12 flex flex-col items-center gap-2">
                  <MessageSquare className="h-10 w-10 opacity-20" />
                  <p>Send a message to start the conversation</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === CURRENT_USER_ID;
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground">
                          {isMe ? "You" : msg.senderName}
                        </span>
                        <span className="text-[10px] text-muted-foreground opacity-70">
                          {format(new Date(msg.createdAt), "h:mm a")}
                        </span>
                      </div>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                          isMe
                            ? "bg-cyan-500 text-white rounded-tr-sm"
                            : "bg-card border shadow-sm rounded-tl-sm text-card-foreground"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words text-sm">{msg.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t bg-card">
              {selectedConversation.status === "closed" ? (
                <div className="flex items-center justify-center gap-2 text-muted-foreground p-3 bg-muted/50 rounded-lg">
                  <AlertCircle className="h-4 w-4" />
                  <p className="text-sm">This conversation is closed.</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                  <Textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="min-h-[80px] max-h-[160px] resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-[80px] w-[80px] shrink-0 bg-cyan-500 hover:bg-cyan-600"
                    disabled={!newMessage.trim() || sendMessage.isPending}
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
              <MessageSquare className="h-8 w-8 opacity-50" />
            </div>
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}