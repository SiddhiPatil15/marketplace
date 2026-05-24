import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { createAndEmitNotification } from "../services/notificationService.js";


// GET USER CHATS
export const getChats = async (req, res) => {

  try {

    const chats = await Chat.find({
      members: req.user.id,
    }).populate("members", "name email");

    res.status(200).json({
      success: true,
      chats,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};


// SEND MESSAGE
export const sendMessage = async (req, res) => {

  try {

    const { chatId, text } = req.body;

    const message = await Message.create({
      chat: chatId,
      sender: req.user.id,
      text,
    });

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "name email");

    // Get chat to find other members
    const chat = await Chat.findById(chatId).populate("members", "name email _id");
    
    if (chat) {
      const senderName = chat.members.find(m => m._id.toString() === req.user.id)?.name || "Someone";
      
      // Send notifications to all other members
      for (const member of chat.members) {
        if (member._id.toString() !== req.user.id) {
          await createAndEmitNotification({
            userId: member._id,
            type: "new_message",
            title: `New Message from ${senderName}`,
            message: text.substring(0, 100),
            priority: "medium",
            data: { chatId, senderId: req.user.id },
          });
        }
      }
    }

    res.status(201).json({
      success: true,
      message: populatedMessage,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};


// GET CHAT MESSAGES
export const getMessages = async (req, res) => {

  try {

    const messages = await Message.find({
      chat: req.params.chatId,
    }).populate("sender", "name email");

    res.status(200).json({
      success: true,
      messages,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};