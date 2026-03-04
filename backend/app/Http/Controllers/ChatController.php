<?php

namespace App\Http\Controllers;

use App\Models\Chat;
use App\Models\Message;
use Illuminate\Http\Request;
use OpenAI\Laravel\Facades\OpenAI;
use Pusher\Pusher;

class ChatController extends Controller
{
    public function getChats(Request $request)
    {
        $chats = Chat::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($chats);
    }

    public function createChat(Request $request)
    {
        $chat = Chat::create([
            'user_id' => $request->user()->id,
            'title' => 'New Chat'
        ]);
        return response()->json($chat);
    }

    public function getMessages(Request $request, $chatId)
    {
        $chat = Chat::where('id', $chatId)
            ->where('user_id', $request->user()->id)
            ->first();
            
        if (!$chat) {
            return response()->json(['message' => 'Chat not found'], 404);
        }

        $messages = Message::where('chat_id', $chatId)
            ->orderBy('created_at', 'asc')
            ->get();
            
        return response()->json($messages);
    }

    public function sendMessage(Request $request, $chatId)
    {
        $request->validate([
            'message' => 'required|string'
        ]);

        $chat = Chat::where('id', $chatId)
            ->where('user_id', $request->user()->id)
            ->first();
            
        if (!$chat) {
            return response()->json(['message' => 'Chat not found'], 404);
        }

        // Save user message
        $userMessage = Message::create([
            'chat_id' => $chatId,
            'role' => 'user',
            'content' => $request->message
        ]);

        // Update chat title if it's the first message
        if ($chat->title === 'New Chat') {
            $chat->update(['title' => substr($request->message, 0, 50)]);
        }

        // Get chat history for context
        $messages = Message::where('chat_id', $chatId)
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(function ($msg) {
                return [
                    'role' => $msg->role,
                    'content' => $msg->content
                ];
            })
            ->toArray();

        try {
            // Call OpenAI API
            $result = OpenAI::chat()->create([
                'model' => 'gpt-3.5-turbo',
                'messages' => $messages,
                'temperature' => 0.7,
            ]);

            $assistantResponse = $result->choices[0]->message->content;

            // Save assistant message
            $assistantMessage = Message::create([
                'chat_id' => $chatId,
                'role' => 'assistant',
                'content' => $assistantResponse
            ]);

            // Trigger Pusher event for real-time update
            $this->triggerPusher($chatId, [
                'user_message' => $userMessage,
                'assistant_message' => $assistantMessage
            ]);

            return response()->json([
                'user_message' => $userMessage,
                'assistant_message' => $assistantMessage
            ]);

        } catch (\Exception $e) {
            // If OpenAI fails, return error
            return response()->json([
                'message' => 'Error communicating with AI: ' . $e->getMessage()
            ], 500);
        }
    }

    public function deleteChat(Request $request, $chatId)
    {
        $chat = Chat::where('id', $chatId)
            ->where('user_id', $request->user()->id)
            ->first();
            
        if (!$chat) {
            return response()->json(['message' => 'Chat not found'], 404);
        }

        // Delete all messages in the chat
        Message::where('chat_id', $chatId)->delete();
        
        // Delete the chat
        $chat->delete();

        return response()->json(['message' => 'Chat deleted successfully']);
    }

    private function triggerPusher($chatId, $data)
    {
        try {
            $pusher = new Pusher(
                config('broadcasting.connections.pusher.key'),
                config('broadcasting.connections.pusher.secret'),
                config('broadcasting.connections.pusher.app_id'),
                [
                    'cluster' => config('broadcasting.connections.pusher.options.cluster'),
                    'useTLS' => true
                ]
            );

            $pusher->trigger('chat.' . $chatId, 'new-message', $data);
        } catch (\Exception $e) {
            // Silently fail if Pusher is not configured
            \Log::error('Pusher error: ' . $e->getMessage());
        }
    }
}
